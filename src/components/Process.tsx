import { Eyebrow, Reveal } from "./Reveal";
import { steps } from "../data";

export function Process() {
  return (
    <section id="process" className="relative overflow-hidden bg-navy-900 py-24 lg:py-32">
      <div className="grid-texture absolute inset-0 opacity-40" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <Eyebrow>Procurement Process</Eyebrow>
          <h2 className="mt-6 max-w-2xl text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl">
            From requirement to delivery in four steps.
          </h2>
        </Reveal>

        <div className="relative mt-16">
          {/* connecting line (desktop) */}
          <div className="absolute left-0 right-0 top-[34px] hidden h-px bg-gradient-to-r from-brand-orange via-white/20 to-white/5 lg:block" />
          <div className="grid gap-10 lg:grid-cols-4 lg:gap-8">
            {steps.map((s, i) => (
              <Reveal key={s.n} delay={i * 130}>
                <div className="relative">
                  <div className="relative z-10 flex h-[68px] w-[68px] items-center justify-center border border-brand-orange/70 bg-navy-950 text-2xl font-extrabold text-brand-orange">
                    {s.n}
                  </div>
                  <h3 className="mt-6 text-xl font-bold text-white">{s.title}</h3>
                  <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/65">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
