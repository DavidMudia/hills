import { Eyebrow, Reveal } from "./Reveal";
import { divisions, images } from "../data";

export function About() {
  return (
    <section id="about" className="relative overflow-hidden bg-navy-900 py-24 lg:py-32">
      <div className="grid-texture absolute inset-0 opacity-40" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Reveal>
            <Eyebrow>About HILLS</Eyebrow>
            <h2 className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Built Around
              <br />
              Reliability.
            </h2>
          </Reveal>
          <Reveal delay={120}>
            <p className="mt-8 text-lg leading-relaxed text-white/80">
              HILLS Trading and Co. is an engineering procurement and industrial supply company. We
              are not a manufacturer — we are a sourcing partner for piping materials, industrial
              lubricants, heavy-equipment spare parts, transformers and other project requirements.
            </p>
            <p className="mt-5 leading-relaxed text-white/65">
              Like the mountains in our mark, we are built for stability and for demanding
              conditions. Procurement managers, engineers, contractors and project owners rely on us
              to identify suitable products to specification, quote them clearly and coordinate
              supply to site across a broad range of industrial and infrastructure needs.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-px overflow-hidden rounded-sm border border-white/10 bg-white/10 sm:grid-cols-3">
            {divisions.map((d, i) => (
              <Reveal key={d.code} delay={200 + i * 100} className="bg-navy-950/80">
                <div className="h-full p-5">
                  <div className="text-sm font-extrabold text-brand-orange">{d.code}</div>
                  <h3 className="mt-3 text-sm font-bold leading-snug text-white">{d.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/60">{d.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal delay={150} className="lg:col-span-6">
          <div className="relative">
            <div className="absolute -bottom-5 -right-5 hidden h-full w-full border border-brand-orange/60 sm:block" />
            <img
              src={images.overview}
              alt="Steel pipes stored in an industrial warehouse"
              width={1400}
              height={1750}
              className="relative aspect-[4/5] w-full object-cover sm:aspect-[5/5]"
              loading="lazy"
              decoding="async"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-transparent to-transparent" />
            <div className="absolute bottom-0 left-0 max-w-xs border-l-4 border-brand-orange bg-navy-950/90 p-5 backdrop-blur">
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">
                Our position
              </div>
              <p className="mt-2 text-sm font-semibold leading-snug text-white">
                Sourcing and supply partner for engineering and industrial projects.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
