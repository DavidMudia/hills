import { Eyebrow, Reveal } from "./Reveal";
import { enquiryChecklist, images, services } from "../data";

/** Light technical panel — keeps specification information highly legible. */
export function Support() {
  return (
    <section id="support" className="bg-cool py-24 text-charcoal lg:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Reveal>
              <Eyebrow light>Industrial Supply &amp; Project Support</Eyebrow>
              <h2 className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight text-navy sm:text-5xl">
                A procurement partner, not just a price list.
              </h2>
              <p className="mt-6 max-w-xl leading-relaxed text-charcoal/80">
                From the first enquiry to delivery coordination, our team handles the sourcing work
                so your engineers and buyers can focus on the project. This includes heavy-equipment
                spare parts, transformers and other specification-led supply needs.
              </p>
            </Reveal>

            <ul className="mt-10 divide-y divide-navy/10 border-y border-navy/10">
              {services.map((s, i) => (
                <Reveal key={s.title} delay={i * 70}>
                  <li className="flex gap-5 py-5">
                    <span className="mt-0.5 text-sm font-extrabold text-brand-orange">
                      0{i + 1}
                    </span>
                    <div>
                      <h3 className="font-bold text-navy">{s.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-charcoal/75">{s.text}</p>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <Reveal delay={120}>
              <div className="relative overflow-hidden">
                <img
                  src={images.support}
                  alt="Steel fabrication in an industrial facility"
                  width={1200}
                  height={800}
                  loading="lazy"
                  decoding="async"
                  className="h-56 w-full object-cover sm:h-72"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/80 to-transparent" />
                <div className="absolute bottom-0 h-1 w-24 bg-brand-orange" />
              </div>
              <div className="border border-navy/10 bg-white p-7 shadow-sm sm:p-9">
                <h3 className="text-xl font-extrabold text-navy">What to include in your enquiry</h3>
                <p className="mt-2 text-sm text-charcoal/70">
                  The more detail you provide, the faster we can respond with an accurate quotation.
                </p>
                <dl className="mt-6 divide-y divide-navy/10">
                  {enquiryChecklist.map(([t, d]) => (
                    <div key={t} className="grid gap-1 py-3.5 sm:grid-cols-5 sm:gap-4">
                      <dt className="text-sm font-bold text-navy sm:col-span-2">{t}</dt>
                      <dd className="text-sm text-charcoal/75 sm:col-span-3">{d}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
