type Props = {
  className?: string;
  size?: "sm" | "lg";
};

export function Logo({ className = "", size = "sm" }: Props) {
  return (
    <img
      src="/images/company-logo.svg"
      alt="HILLS Trading and Co."
      width={290}
      height={72}
      decoding="async"
      className={`h-auto shrink-0 ${size === "lg" ? "w-64" : "w-44"} ${className}`}
    />
  );
}
