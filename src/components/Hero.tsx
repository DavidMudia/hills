import { images } from "../data";

export function Hero() {
  return (
    <section id="top" className="relative flex min-h-screen items-center overflow-hidden bg-navy-950">
      <img
        src={images.hero}
        alt=""
        width={2000}
        height={1333}
        fetchPriority="high"
        decoding="async"
        className="kenburns absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/85 to-navy-900/40" />
      <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-navy-950/60" />
      <div className="grid-texture absolute inset-0 opacity-60" />

      {/* mountain-arc inspired diagonal graphics */}
      <svg
        className="pointer-events-none absolute -right-24 bottom-0 hidden h-[85%] md:block"
        viewBox="0 0 600 800"
        fill="none"
        aria-hidden="true"
      >
        <path d="M600 40 L110 800" stroke="#F28C00" strokeWidth="2" opacity="0.9" />
        <path d="M600 140 L230 800" stroke="#F28C00" strokeWidth="1" opacity="0.4" />
        <path d="M600 240 L350 800" stroke="#fff" strokeWidth="1" opacity="0.15" />
      </svg>

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-32 pt-36 sm:px-8">
        <div className="flex items-center gap-3">
          <span className="draw h-[2px] w-12 bg-brand-orange" />
          <span className="text-xs font-bold uppercase tracking-[0.28em] text-brand-orange">
            Engineering Procurement · Industrial Supply
          </span>
        </div>
        <h1 className="mt-8 max-w-4xl text-[2.6rem] font-extrabold uppercase leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-[5.5rem]">
          Powering industry through <span className="text-brand-orange">reliable supply.</span>
        </h1>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-white/80">
          Specification-led industrial supply, including piping materials, lubricants,
          heavy-equipment spare parts and transformers — with sourcing support for wider project
          requirements.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <a
            href="#about"
            className="group inline-flex items-center gap-2 rounded-sm bg-white px-7 py-4 text-sm font-bold uppercase tracking-wider text-navy-950 transition hover:bg-white/90"
          >
            Discover HILLS
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </a>
          <a
            href="#contact"
            className="rounded-sm border border-brand-orange bg-brand-orange px-7 py-4 text-sm font-bold uppercase tracking-wider text-navy-950 transition hover:bg-transparent hover:text-brand-orange"
          >
            Request a Quote
          </a>
        </div>
      </div>

      {/* category strip */}
      <div className="absolute inset-x-0 bottom-0 border-t border-white/10 bg-navy-950/70 backdrop-blur-sm">
        <div className="mx-auto grid max-w-7xl grid-cols-2 px-5 sm:px-8 md:grid-cols-4">
          {["Steel Pipes", "Fittings & Flanges", "Industrial Valves", "Lubricants & Oils"].map(
            (t, i) => (
              <div
                key={t}
                className={`flex items-center gap-3 py-4 text-xs font-bold uppercase tracking-[0.18em] text-white/75 sm:text-sm ${
                  i > 0 ? "md:border-l md:border-white/10 md:pl-6" : ""
                }`}
              >
                <span className="text-brand-orange">0{i + 1}</span>
                {t}
              </div>
            ),
          )}
        </div>
      </div>
    </section>
  );
}
