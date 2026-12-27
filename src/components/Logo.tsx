type Props = {
  className?: string;
  /** colour of mountain + wordmark */
  tone?: string;
  size?: "sm" | "lg";
};

/** Recreation of the HILLS mark: mountain peaks, an orange arc, bold wordmark. */
export function Logo({ className = "", tone = "#ffffff", size = "sm" }: Props) {
  const lg = size === "lg";
  return (
    <div className={`flex items-center gap-3 ${className}`} aria-label="HILLS Trading and Co.">
      <svg
        viewBox="0 0 72 48"
        className={lg ? "h-16 w-24" : "h-9 w-14"}
        fill="none"
        aria-hidden="true"
      >
        <path d="M2 44 L24 12 L34 26 L42 16 L66 44 Z" fill={tone} />
        <path d="M24 12 L30 21 L26 24 L22 19 Z" fill="#F28C00" opacity="0" />
        <path
          d="M5 30 C 18 4, 46 -2, 68 24"
          stroke="#F28C00"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
      </svg>
      <div className="leading-none">
        <div
          className={`font-extrabold tracking-[0.06em] ${lg ? "text-5xl" : "text-2xl"}`}
          style={{ color: tone }}
        >
          HILLS
        </div>
        <div
          className={`mt-1 font-semibold uppercase ${
            lg ? "text-[11px] tracking-[0.32em]" : "text-[8.5px] tracking-[0.26em]"
          }`}
          style={{ color: tone, opacity: 0.75 }}
        >
          Trading and Co.
        </div>
      </div>
    </div>
  );
}
