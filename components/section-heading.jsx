import { OrnamentDivider } from "@/components/brand";

export function SectionHeading({
  eyebrow,
  title,
  accent,
  description,
  align = "left",
  tone = "dark",
  className = "",
}) {
  const isCenter = align === "center";
  const titleColor = tone === "light" ? "text-ivory" : "text-cocoa";
  const accentColor = tone === "light" ? "text-gold-light" : "text-burgundy";
  const descColor = tone === "light" ? "text-ivory/60" : "text-cocoa/60";
  const eyebrowColor = tone === "light" ? "text-gold-light" : "text-burgundy";

  return (
    <div
      className={`${isCenter ? "mx-auto max-w-3xl text-center" : "max-w-2xl"} ${className}`}
    >
      {eyebrow && (
        <p className={`eyebrow flex items-center gap-3 ${isCenter ? "justify-center" : ""} ${eyebrowColor}`}>
          <span className="h-px w-8 bg-current opacity-50" aria-hidden="true" />
          {eyebrow}
          <span className="h-px w-8 bg-current opacity-50" aria-hidden="true" />
        </p>
      )}
      <h2 className={`mt-5 font-display text-[clamp(2.4rem,5vw,4.4rem)] font-light leading-[0.98] tracking-[-0.015em] ${titleColor}`}>
        {title}
        {accent && (
          <>
            {" "}
            <span className={`italic ${accentColor}`}>{accent}</span>
          </>
        )}
      </h2>
      {description && (
        <p className={`mt-6 text-sm leading-7 md:text-[15px] ${descColor} ${isCenter ? "mx-auto max-w-xl" : "max-w-lg"}`}>
          {description}
        </p>
      )}
      {isCenter && <OrnamentDivider className="mt-7" tone={tone === "light" ? "light" : "gold"} />}
    </div>
  );
}
