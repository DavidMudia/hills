import { Eyebrow, Reveal } from "./Reveal";
import { products } from "../data";

export function Products({ onEnquire }: { onEnquire: (key: string) => void }) {
  return (
    <section id="products" className="relative bg-navy-950 py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <Eyebrow>Products &amp; Procurement</Eyebrow>
            <h2 className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl">
              Materials sourced <br className="hidden sm:block" />
              to your specification.
            </h2>
          </Reveal>
          <Reveal delay={120} className="lg:col-span-5">
            <p className="leading-relaxed text-white/65">
              Our sourcing extends beyond these core categories to heavy-equipment spare parts,
              transformers and other industrial, construction, energy and infrastructure
              requirements. Share your specifications and we’ll review the request.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p, i) => (
            <Reveal key={p.key} delay={i * 100}>
              <article className="group flex h-full flex-col overflow-hidden border border-white/10 bg-navy-900/70 transition-all duration-500 hover:-translate-y-1.5 hover:border-brand-orange/80 hover:shadow-[0_20px_50px_-20px_rgba(242,140,0,0.35)]">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={p.image}
                    alt={p.title}
                    width={900}
                    height={675}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/20 to-transparent" />
                  <span className="absolute left-4 top-4 bg-navy-950/85 px-3 py-1 text-[11px] font-extrabold tracking-[0.22em] text-brand-orange">
                    {p.label}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-lg font-bold leading-snug text-white">{p.title}</h3>
                  <p className="mt-2 text-sm text-white/65">{p.text}</p>
                  <ul className="mt-5 space-y-2 border-t border-white/10 pt-5 text-sm text-white/80">
                    {p.items.map((it) => (
                      <li key={it} className="flex gap-3">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-brand-orange" />
                        {it}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => onEnquire(p.key)}
                    className="mt-7 inline-flex items-center gap-2 pt-1 text-left text-sm font-bold uppercase tracking-wider text-white transition-colors group-hover:text-brand-orange"
                  >
                    Enquire now
                    <span className="transition-transform group-hover:translate-x-1.5">→</span>
                  </button>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
