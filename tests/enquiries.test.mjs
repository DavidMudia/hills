import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { randomUUID } from "node:crypto";
import { createServer } from "vite";

let vite;
let handler;
let originalFetch;
const originalEnv = {};
const providerEnv = {
  RESEND_API_KEY: "test-key-not-a-real-credential",
  ENQUIRY_TO_EMAIL: "quotes@example.test",
  RESEND_FROM_EMAIL: "HILLS Test <quotes@example.test>",
};

before(async () => {
  for (const key of Object.keys(providerEnv)) originalEnv[key] = process.env[key];
  originalFetch = globalThis.fetch;
  vite = await createServer({
    configFile: false,
    server: { middlewareMode: true },
    appType: "custom",
    optimizeDeps: { noDiscovery: true, entries: [] },
    logLevel: "error",
  });
  handler = (await vite.ssrLoadModule("/api/enquiries.ts")).default;
});

after(async () => {
  globalThis.fetch = originalFetch;
  for (const key of Object.keys(providerEnv)) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
  await vite.close();
});

function setProviderConfigured(configured = true) {
  for (const [key, value] of Object.entries(providerEnv)) {
    if (configured) process.env[key] = value;
    else delete process.env[key];
  }
}

function validPayload(overrides = {}) {
  return {
    name: "Morgan Buyer",
    company: "Example Engineering",
    email: "morgan@example.test",
    phone: "",
    category: "Pipes",
    delivery: "",
    spec: "DN100 carbon steel pipe, quantity 25",
    website: "",
    ...overrides,
  };
}

function makeRequest({ body = validPayload(), ip = "192.0.2.1", key = randomUUID(), origin } = {}) {
  const headers = {
    "content-type": "application/json",
    host: "hills.example.test",
    "idempotency-key": key,
  };
  if (origin !== null) headers.origin = origin ?? "https://hills.example.test";
  return {
    method: "POST",
    headers,
    body,
    socket: { remoteAddress: ip },
  };
}

function makeResponse() {
  return {
    statusCode: 200,
    headers: {},
    body: undefined,
    setHeader(name, value) {
      this.headers[name] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

async function submit(options) {
  const response = makeResponse();
  await handler(makeRequest(options), response);
  return response;
}

test("does not process a valid enquiry until the email service is configured", async () => {
  setProviderConfigured(false);
  const response = await submit({
    body: validPayload({ name: "Morgan\r\nBcc: attacker@example.test" }),
  });
  assert.equal(response.statusCode, 503);
});

test("rejects invalid fields, oversized values, and the spam honeypot", async () => {
  setProviderConfigured(false);
  const invalid = await submit({ body: validPayload({ email: "not-an-email" }) });
  const tooLarge = await submit({ body: validPayload({ spec: "x".repeat(5001) }) });
  const spam = await submit({ body: validPayload({ website: "spam" }) });
  assert.equal(invalid.statusCode, 400);
  assert.equal(tooLarge.statusCode, 400);
  assert.equal(spam.statusCode, 400);
});

test("accepts heavy-equipment spare parts and transformer enquiries", async () => {
  setProviderConfigured(false);
  const partsResponse = await submit({
    ip: "192.0.2.21",
    body: validPayload({ category: "Heavy equipment spare parts" }),
  });
  const transformerResponse = await submit({
    ip: "192.0.2.22",
    body: validPayload({ category: "Transformers" }),
  });
  assert.equal(partsResponse.statusCode, 503);
  assert.equal(transformerResponse.statusCode, 503);
});

test("rejects cross-origin submissions", async () => {
  setProviderConfigured(false);
  const response = await submit({ origin: "https://attacker.example.test" });
  assert.equal(response.statusCode, 403);
});

test("rejects unsupported methods, content types, and oversized payloads", async () => {
  const methodResponse = makeResponse();
  await handler({ ...makeRequest(), method: "GET" }, methodResponse);
  const typeResponse = makeResponse();
  await handler(
    { ...makeRequest(), headers: { ...makeRequest().headers, "content-type": "text/plain" } },
    typeResponse,
  );
  const sizeResponse = makeResponse();
  await handler(
    { ...makeRequest(), body: { ...validPayload(), extra: "x".repeat(17_000) } },
    sizeResponse,
  );
  assert.equal(methodResponse.statusCode, 405);
  assert.equal(typeResponse.statusCode, 415);
  assert.equal(sizeResponse.statusCode, 413);
});

test("does not claim success when email configuration is missing", async () => {
  setProviderConfigured(false);
  const response = await submit({ ip: "192.0.2.2" });
  assert.equal(response.statusCode, 503);
  assert.match(response.body.error, /not configured/i);
});

test("sends a sanitized plain-text enquiry with provider idempotency", async () => {
  setProviderConfigured(true);
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    return new Response(JSON.stringify({ id: "email-test-id" }), { status: 200 });
  };
  const key = randomUUID();
  const response = await submit({
    ip: "192.0.2.3",
    key,
    body: validPayload({ name: "Morgan\r\nBcc: bad@example.test" }),
  });
  assert.equal(response.statusCode, 200);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.resend.com/emails");
  assert.equal(calls[0].options.headers.Authorization, "Bearer test-key-not-a-real-credential");
  assert.equal(calls[0].options.headers["Idempotency-Key"], key);
  const sent = JSON.parse(calls[0].options.body);
  assert.deepEqual(sent.to, ["quotes@example.test"]);
  assert.equal(sent.reply_to, "morgan@example.test");
  assert.equal(sent.text.includes("\r\n"), false);
  assert.match(sent.text, /Morgan Bcc: bad@example\.test/);
});

test("deduplicates retries using the same idempotency key and payload", async () => {
  setProviderConfigured(true);
  let calls = 0;
  globalThis.fetch = async () => {
    calls += 1;
    return new Response(JSON.stringify({ id: "email-test-id" }), { status: 200 });
  };
  const key = randomUUID();
  const first = await submit({ ip: "192.0.2.4", key });
  const retry = await submit({ ip: "192.0.2.4", key });
  assert.equal(first.statusCode, 200);
  assert.equal(retry.statusCode, 200);
  assert.equal(calls, 1);
});

test("rejects reuse of an idempotency key with changed enquiry data", async () => {
  setProviderConfigured(true);
  let calls = 0;
  globalThis.fetch = async () => {
    calls += 1;
    return new Response(JSON.stringify({ id: "email-test-id" }), { status: 200 });
  };
  const key = randomUUID();
  assert.equal((await submit({ ip: "192.0.2.6", key })).statusCode, 200);
  const changed = await submit({
    ip: "192.0.2.6",
    key,
    body: validPayload({ spec: "Different order requirements" }),
  });
  assert.equal(changed.statusCode, 409);
  assert.equal(calls, 1);
});

test("does not return success when the email provider rejects a request", async () => {
  setProviderConfigured(true);
  globalThis.fetch = async () => new Response("{}", { status: 503 });
  const response = await submit({ ip: "192.0.2.7" });
  assert.equal(response.statusCode, 502);
  assert.equal(response.body.message, undefined);
  assert.match(response.body.error, /could not submit/i);
});

test("requires a provider message id before confirming submission", async () => {
  setProviderConfigured(true);
  globalThis.fetch = async () => new Response("{}", { status: 200 });
  const response = await submit({ ip: "192.0.2.8" });
  assert.equal(response.statusCode, 502);
  assert.equal(response.body.message, undefined);
});

test("rate limits repeated submissions from the same IP", async () => {
  setProviderConfigured(true);
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ id: "email-test-id" }), { status: 200 });
  const ip = "192.0.2.5";
  for (let attempt = 0; attempt < 5; attempt += 1) {
    assert.equal((await submit({ ip })).statusCode, 200);
  }
  const limited = await submit({ ip });
  assert.equal(limited.statusCode, 429);
  assert.equal(limited.headers["Retry-After"], "600");
});
