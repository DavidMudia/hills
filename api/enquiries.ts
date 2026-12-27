import { createHash } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";

type Request = IncomingMessage & { body?: unknown };
type JsonResponse = ServerResponse & {
  status: (code: number) => JsonResponse;
  json: (body: unknown) => void;
};

type Enquiry = {
  name: string;
  company: string;
  email: string;
  phone: string;
  category: string;
  delivery: string;
  spec: string;
};

const categories = new Set([
  "Pipes",
  "Fittings",
  "Valves",
  "Lubricants",
  "Heavy equipment spare parts",
  "Transformers",
  "Other / multiple items",
]);
const rateLimitWindowMs = 10 * 60 * 1000;
const rateLimitMax = 5;
const idempotencyTtlMs = 24 * 60 * 60 * 1000;
const rateLimits = new Map<string, { count: number; resetAt: number }>();
const idempotencyCache = new Map<
  string,
  { expiresAt: number; fingerprint: string; result: Promise<ApiResult> }
>();

type ApiResult = { status: number; body: { message?: string; error?: string } };

function cleanText(value: unknown, multiline = false) {
  if (typeof value !== "string") return "";
  const normalized = value.normalize("NFKC");
  const safe = multiline
    ? normalized
        .replace(/\r\n?/g, "\n")
        .split("\n")
        .map((line) => line.replace(/\p{Cc}/gu, " "))
        .join("\n")
    : normalized.replace(/\p{Cc}/gu, " ").replace(/\s+/g, " ");
  return safe.trim();
}

export function validateEnquiry(value: unknown):
  | { ok: true; enquiry: Enquiry }
  | { ok: false; error: string } {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, error: "Please check the enquiry details and try again." };
  }

  const body = value as Record<string, unknown>;
  const fieldLimits: Record<string, number> = {
    name: 120,
    company: 160,
    email: 254,
    phone: 50,
    category: 40,
    delivery: 200,
    spec: 5000,
    website: 200,
  };
  for (const [field, limit] of Object.entries(fieldLimits)) {
    const fieldValue = body[field];
    if (
      fieldValue !== undefined &&
      fieldValue !== null &&
      (typeof fieldValue !== "string" || fieldValue.length > limit)
    ) {
      return { ok: false, error: "Please check the enquiry details and try again." };
    }
  }
  if (cleanText(body.website)) {
    return { ok: false, error: "Please check the enquiry details and try again." };
  }

  const enquiry: Enquiry = {
    name: cleanText(body.name),
    company: cleanText(body.company),
    email: cleanText(body.email).toLowerCase(),
    phone: cleanText(body.phone),
    category: cleanText(body.category),
    delivery: cleanText(body.delivery),
    spec: cleanText(body.spec, true),
  };

  if (
    !enquiry.name ||
    !enquiry.company ||
    !enquiry.spec ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.email) ||
    !categories.has(enquiry.category)
  ) {
    return { ok: false, error: "Please check the required fields and try again." };
  }

  return { ok: true, enquiry };
}

function responseHeaders(response: JsonResponse) {
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
}

function requestOriginIsValid(request: Request) {
  const origin = request.headers.origin;
  if (typeof origin !== "string") return true;
  const hostHeader = request.headers["x-forwarded-host"] ?? request.headers.host;
  const host = Array.isArray(hostHeader) ? hostHeader[0] : hostHeader;
  if (!host) return false;
  try {
    return new URL(origin).host.toLowerCase() === host.split(",")[0].trim().toLowerCase();
  } catch {
    return false;
  }
}

function requestIp(request: Request) {
  const forwarded = request.headers["x-forwarded-for"];
  const value = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return value?.split(",").pop()?.trim() || request.socket.remoteAddress || "unknown";
}

function isRateLimited(ip: string, now = Date.now()) {
  for (const [key, record] of rateLimits) {
    if (record.resetAt <= now) rateLimits.delete(key);
  }
  if (rateLimits.size > 10_000) {
    const oldestKey = rateLimits.keys().next().value;
    if (oldestKey) rateLimits.delete(oldestKey);
  }

  const existing = rateLimits.get(ip);
  if (!existing || existing.resetAt <= now) {
    rateLimits.set(ip, { count: 1, resetAt: now + rateLimitWindowMs });
    return false;
  }
  if (existing.count >= rateLimitMax) return true;
  existing.count += 1;
  return false;
}

function validEmailAddress(value: string) {
  const address = value.match(/<([^<>]+)>/)?.[1] ?? value;
  return /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(address);
}

function submissionFingerprint(enquiry: Enquiry) {
  return createHash("sha256").update(JSON.stringify(enquiry)).digest("hex");
}

async function sendEnquiry(enquiry: Enquiry, idempotencyKey: string): Promise<ApiResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const destination = process.env.ENQUIRY_TO_EMAIL;
  const sender = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !destination || !sender) {
    return {
      status: 503,
      body: { error: "The enquiry service is not configured yet. Please try again later." },
    };
  }
  if (!validEmailAddress(destination) || !validEmailAddress(sender)) {
    return {
      status: 503,
      body: { error: "The enquiry service is not configured yet. Please try again later." },
    };
  }

  const text = [
    "New HILLS Trading and Co. quotation enquiry",
    "",
    `Name: ${enquiry.name}`,
    `Company: ${enquiry.company}`,
    `Email: ${enquiry.email}`,
    `Phone: ${enquiry.phone || "Not provided"}`,
    `Product category: ${enquiry.category}`,
    `Delivery location & date: ${enquiry.delivery || "Not provided"}`,
    "",
    "Specification & quantities:",
    enquiry.spec,
  ].join("\n");

  let providerResponse: Response;
  try {
    providerResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify({
        from: sender,
        to: [destination],
        reply_to: enquiry.email,
        subject: `Quotation enquiry - ${enquiry.category} - ${enquiry.company}`,
        text,
      }),
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    return {
      status: 502,
      body: { error: "We could not submit your enquiry right now. Please try again shortly." },
    };
  }

  if (!providerResponse.ok) {
    console.error("Email provider rejected enquiry", providerResponse.status);
    return {
      status: 502,
      body: { error: "We could not submit your enquiry right now. Please try again shortly." },
    };
  }
  let providerResult: unknown;
  try {
    providerResult = await providerResponse.json();
  } catch {
    return {
      status: 502,
      body: { error: "We could not submit your enquiry right now. Please try again shortly." },
    };
  }
  if (
    !providerResult ||
    typeof providerResult !== "object" ||
    typeof (providerResult as { id?: unknown }).id !== "string" ||
    !(providerResult as { id: string }).id.trim()
  ) {
    return {
      status: 502,
      body: { error: "We could not submit your enquiry right now. Please try again shortly." },
    };
  }

  return {
    status: 200,
    body: { message: "Your enquiry was accepted for processing." },
  };
}

export default async function handler(request: Request, response: JsonResponse) {
  responseHeaders(response);

  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Method not allowed." });
  }
  if (!requestOriginIsValid(request)) {
    return response.status(403).json({ error: "Request origin was not accepted." });
  }
  if (!request.headers["content-type"]?.toLowerCase().startsWith("application/json")) {
    return response.status(415).json({ error: "Send the enquiry as JSON." });
  }
  const contentLength = Number(request.headers["content-length"] ?? 0);
  if (contentLength > 16_384 || Buffer.byteLength(JSON.stringify(request.body ?? null)) > 16_384) {
    return response.status(413).json({ error: "The enquiry is too large." });
  }

  const validation = validateEnquiry(request.body);
  if (!validation.ok) {
    return response.status(400).json({ error: validation.error });
  }

  const idempotencyKeyHeader = request.headers["idempotency-key"];
  const idempotencyKey = Array.isArray(idempotencyKeyHeader)
    ? idempotencyKeyHeader[0]
    : idempotencyKeyHeader;
  if (!idempotencyKey || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(idempotencyKey)) {
    return response.status(400).json({ error: "Refresh the page and submit the enquiry again." });
  }

  const fingerprint = submissionFingerprint(validation.enquiry);
  const now = Date.now();
  for (const [key, record] of idempotencyCache) {
    if (record.expiresAt <= now) idempotencyCache.delete(key);
  }
  if (idempotencyCache.size > 10_000) {
    const oldestKey = idempotencyCache.keys().next().value;
    if (oldestKey) idempotencyCache.delete(oldestKey);
  }
  const existing = idempotencyCache.get(idempotencyKey);
  if (existing) {
    if (existing.fingerprint !== fingerprint) {
      return response.status(409).json({ error: "This enquiry has already been submitted." });
    }
    const result = await existing.result;
    return response.status(result.status).json(result.body);
  }

  const ip = requestIp(request);
  if (isRateLimited(ip)) {
    response.setHeader("Retry-After", String(rateLimitWindowMs / 1000));
    return response.status(429).json({ error: "Too many enquiries. Please try again later." });
  }

  const resultPromise = sendEnquiry(validation.enquiry, idempotencyKey);
  idempotencyCache.set(idempotencyKey, {
    expiresAt: now + idempotencyTtlMs,
    fingerprint,
    result: resultPromise,
  });
  const result = await resultPromise;
  if (result.status !== 200) idempotencyCache.delete(idempotencyKey);
  return response.status(result.status).json(result.body);
}
