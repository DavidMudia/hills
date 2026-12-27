import { Logo } from "./Logo";
import { company } from "../config/company";
import { navLinks } from "../data";

const contactLinks = [
  ...(company.email ? [{ label: company.email, href: `mailto:${company.email}` }] : []),
  ...(company.phone ? [{ label: company.phone, href: `tel:${company.phoneLink}` }] : []),
  ...(company.whatsapp
    ? [{ label: "WhatsApp", href: `https://wa.me/${company.whatsapp}` }]
    : []),
];

export function Footer() {
  return (
    <footer className="relative bg-ink pt-20 text-white/70">
      <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-orange via-brand-orange/30 to-transparent" />
      <div className="mx-auto grid max-w-7xl gap-12 px-5 pb-16 sm:px-8 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo size="lg" />
          <p className="mt-8 max-w-sm text-sm leading-relaxed">
            Engineering procurement and industrial supply, including piping materials, lubricants,
            heavy-equipment spare parts and transformers — with sourcing support for wider project
            requirements.
          </p>
        </div>

        <div className="md:col-span-2">
          <h2 className="text-xs font-bold uppercase tracking-[0.24em] text-white">Navigate</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {navLinks.map((l) => (
              <li key={l.id}>
                <a href={`#${l.id}`} className="transition-colors hover:text-brand-orange">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <h2 className="text-xs font-bold uppercase tracking-[0.24em] text-white">Supply</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {[
              { label: "Steel Pipes", href: "#products" },
              { label: "Fittings & Flanges", href: "#products" },
              { label: "Industrial Valves", href: "#products" },
              { label: "Lubricants & Oils", href: "#products" },
              { label: "Heavy-equipment spare parts", href: "#support" },
              { label: "Transformers", href: "#support" },
            ].map(({ label, href }) => (
              <li key={label}>
                <a href={href} className="transition-colors hover:text-brand-orange">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <h2 className="text-xs font-bold uppercase tracking-[0.24em] text-white">Contact</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {contactLinks.map((item) => (
              <li key={item.label}>
                <a href={item.href} className="transition-colors hover:text-brand-orange">
                  {item.label}
                </a>
              </li>
            ))}
            {company.address && <li>{company.address}</li>}
            {company.hours && <li>{company.hours}</li>}
            {!contactLinks.length && !company.address && !company.hours && (
              <li>Contact information is being configured.</li>
            )}
          </ul>
          {company.socialLinks.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-4 text-sm">
              {company.socialLinks.map((social) => (
                <li key={social.label}>
                  <a href={social.href} target="_blank" rel="noreferrer" className="hover:text-brand-orange">
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <a
            href="#contact"
            className="mt-6 inline-block border border-brand-orange px-5 py-2.5 text-sm font-bold text-brand-orange transition hover:bg-brand-orange hover:text-navy-950"
          >
            Request a Quote
          </a>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-white/45 sm:flex-row sm:justify-between sm:px-8">
          <span>© {new Date().getFullYear()} HILLS Trading and Co. All rights reserved.</span>
          <span>Procurement &amp; supply company — products sourced to customer specification.</span>
        </div>
      </div>
    </footer>
  );
}
