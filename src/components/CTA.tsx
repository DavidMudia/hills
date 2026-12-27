import { Reveal } from "./Reveal";

export function CTA() {
  return (
    <section className="relative overflow-hidden bg-brand-orange">
      {/* navy diagonal */}
      <div
        className="absolute inset-y-0 right-0 w-full bg-navy md:w-[48%]"
        style={{ clipPath: "polygon(22% 0, 100% 0, 100% 100%, 0 100%)" }}
      />
      <div
        className="absolute inset-y-0 right-0 hidden w-[48%] bg-navy-950/40 md:block"
        style={{ clipPath: "polygon(60% 0, 100% 0, 100% 100%, 38% 100%)" }}
      />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-20 sm:px-8 md:grid-cols-2 lg:py-28">
        <Reveal>
          <h2 className="text-4xl font-extrabold uppercase leading-[1.02] tracking-tight text-navy-950 sm:text-5xl lg:text-6xl">
            Let’s get your next project moving.
          </h2>
        </Reveal>
        <Reveal delay={150} className="md:pl-24">
          <p className="max-w-md text-lg leading-relaxed text-white/85">
            Share your specification and quantities. Our procurement team will review your
            requirement and come back with supply options.
          </p>
          <a
            href="#contact"
            className="group mt-8 inline-flex items-center gap-3 rounded-sm bg-brand-orange px-8 py-4 text-sm font-bold uppercase tracking-wider text-navy-950 transition hover:bg-white"
          >
            Talk to Our Team
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </a>
        </Reveal>
      </div>
    </section>
  );
}
