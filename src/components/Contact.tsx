import { useRef, useState, type FormEvent } from "react";
import { Eyebrow, Reveal } from "./Reveal";
import { company } from "../config/company";

const field =
  "mt-2 w-full rounded-sm border border-navy/20 bg-white px-4 py-3 text-[15px] text-charcoal placeholder:text-charcoal/40 outline-none transition focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/25";
const label = "block text-xs font-bold uppercase tracking-wider text-navy";

export function Contact({ interest, setInterest }: { interest: string; setInterest: (v: string) => void }) {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const submissionKey = useRef<string | null>(null);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "submitting") return;
    const form = e.currentTarget;
    setStatus("submitting");
    setErrorMessage("");
    submissionKey.current ??= crypto.randomUUID();

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": submissionKey.current,
        },
        body: JSON.stringify(Object.fromEntries(new FormData(form).entries())),
      });
      let result: { message?: string; error?: string };
      try {
        result = (await response.json()) as { message?: string; error?: string };
      } catch {
        throw new Error("We could not submit your enquiry. Please try again.");
      }
      if (!response.ok) {
        throw new Error(result.error || "We could not submit your enquiry. Please try again.");
      }
      setStatus("success");
      setInterest("Pipes");
      form.reset();
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "We could not submit your enquiry. Please check your connection and try again.",
      );
    }
  };

  const contactDetails = [
    ...(company.email ? [{ label: "Email", value: company.email, href: `mailto:${company.email}` }] : []),
    ...(company.phone ? [{ label: "Phone", value: company.phone, href: `tel:${company.phoneLink}` }] : []),
    ...(company.whatsapp
      ? [{ label: "WhatsApp", value: company.whatsapp, href: `https://wa.me/${company.whatsapp}` }]
      : []),
    ...(company.address ? [{ label: "Office", value: company.address }] : []),
    ...(company.hours ? [{ label: "Hours", value: company.hours }] : []),
  ];

  return (
    <section id="contact" className="bg-cool py-24 text-charcoal lg:py-32">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <Eyebrow light>Request a Quote</Eyebrow>
          <h2 className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight text-navy sm:text-5xl">
            Tell us what you need supplied.
          </h2>
          <p className="mt-6 leading-relaxed text-charcoal/80">
            Send your product specifications, quantities and delivery requirements. We will review
            them and respond with a quotation based on the confirmed requirements.
          </p>

          <div className="mt-10 space-y-6 border-l-4 border-brand-orange bg-white p-7 shadow-sm">
            {contactDetails.length ? (
              contactDetails.map(({ label: title, value, href }) => (
                <div key={title}>
                  <div className="text-xs font-bold uppercase tracking-wider text-charcoal/55">{title}</div>
                  {href ? (
                    <a href={href} className="mt-1 inline-block font-semibold text-navy underline-offset-4 hover:underline">
                      {value}
                    </a>
                  ) : (
                    <div className="mt-1 font-semibold text-navy">{value}</div>
                  )}
                </div>
              ))
            ) : (
              <p className="font-semibold text-navy">Direct contact details are being configured.</p>
            )}
          </div>
        </Reveal>

        <Reveal delay={120} className="lg:col-span-7">
          <div className="border border-navy/10 bg-white p-6 shadow-lg shadow-navy/5 sm:p-10">
            {status === "success" ? (
              <div className="py-14 text-center" role="status" aria-live="polite">
                <div className="mx-auto flex h-14 w-14 items-center justify-center bg-brand-orange text-2xl font-extrabold text-navy-950">
                  ✓
                </div>
                <h3 className="mt-6 text-2xl font-extrabold text-navy">Enquiry submitted</h3>
                <p className="mx-auto mt-3 max-w-sm text-charcoal/75">
                  Your enquiry was accepted for processing. Our team will review it and follow up.
                </p>
                <button
                  onClick={() => {
                    submissionKey.current = null;
                    setInterest("Pipes");
                    setStatus("idle");
                  }}
                  className="mt-8 text-sm font-bold uppercase tracking-wider text-navy underline decoration-brand-orange decoration-2 underline-offset-4"
                >
                  Send another enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={submit} onChange={() => { submissionKey.current = null; }} className="grid gap-5 sm:grid-cols-2" aria-busy={status === "submitting"}>
                <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
                  <label htmlFor="website">Leave this field empty</label>
                  <input id="website" name="website" tabIndex={-1} autoComplete="off" />
                </div>
                <div>
                  <label className={label} htmlFor="name">Full name</label>
                  <input id="name" name="name" required className={field} placeholder="Your name" />
                </div>
                <div>
                  <label className={label} htmlFor="company">Company</label>
                  <input id="company" name="company" required className={field} placeholder="Company name" />
                </div>
                <div>
                  <label className={label} htmlFor="email">Email</label>
                  <input id="email" name="email" type="email" required className={field} placeholder="name@company.com" />
                </div>
                <div>
                  <label className={label} htmlFor="phone">Phone</label>
                  <input id="phone" name="phone" className={field} placeholder="Optional" />
                </div>
                <div>
                  <label className={label} htmlFor="interest">Product category</label>
                  <select
                    id="interest"
                    name="category"
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                    className={field}
                  >
                    <option>Pipes</option>
                    <option>Fittings</option>
                    <option>Valves</option>
                    <option>Lubricants</option>
                    <option>Heavy equipment spare parts</option>
                    <option>Transformers</option>
                    <option>Other / multiple items</option>
                  </select>
                </div>
                <div>
                  <label className={label} htmlFor="delivery">Delivery location &amp; date</label>
                  <input id="delivery" name="delivery" className={field} placeholder="e.g. Site / port, by 30 June" />
                </div>
                <div className="sm:col-span-2">
                  <label className={label} htmlFor="spec">Specification &amp; quantities</label>
                  <textarea
                    id="spec"
                    name="spec"
                    required
                    rows={5}
                    className={field}
                    placeholder="Product, size / grade / rating, standard, quantity, documents required…"
                  />
                </div>
                <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs text-charcoal/60">Your details will be used to respond to this quotation enquiry.</p>
                    {status === "error" && (
                      <p className="mt-2 text-sm font-semibold text-red-700" role="alert">
                        {errorMessage}
                      </p>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    className="rounded-sm bg-navy px-8 py-4 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-brand-orange hover:text-navy-950 disabled:cursor-wait disabled:opacity-60"
                  >
                    {status === "submitting" ? "Submitting…" : "Submit Enquiry"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
