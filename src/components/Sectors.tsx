import { Eyebrow, Reveal } from "./Reveal";
import { images, sectors } from "../data";

export function Sectors() {
  return (
    <section id="sectors" className="relative overflow-hidden bg-navy-950 py-28 lg:py-44">
      <img
        src={images.sectors}
        alt=""
        width={2000}
        height={1333}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-navy-950/80" />
      <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/60 to-transparent" />
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-navy-900 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-navy-950 to-transparent" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <Eyebrow>Industries We Support</Eyebrow>
          <h2 className="mt-6 max-w-3xl text-4xl font-extrabold uppercase leading-[1.03] tracking-tight text-white sm:text-6xl">
            Where demanding work <span className="text-brand-orange">gets done.</span>
          </h2>
          <p className="mt-6 max-w-xl leading-relaxed text-white/75">
            HILLS aims to support the sectors that depend on dependable piping, flow control and
            lubrication — wherever uptime and project schedules matter.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
          {sectors.map((s, i) => (
            <Reveal key={s} delay={i * 70} className="bg-navy-950/85 backdrop-blur-sm">
              <div className="group flex items-center justify-between p-6 transition-colors hover:bg-navy-900/95 sm:p-8">
                <div className="flex items-center gap-5">
                  <span className="text-sm font-extrabold text-brand-orange">0{i + 1}</span>
                  <span className="text-lg font-bold text-white">{s}</span>
                </div>
                <span className="h-[2px] w-6 bg-brand-orange transition-all duration-300 group-hover:w-12" />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
