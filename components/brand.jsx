export function BrandMark({ className = "h-10 w-10", strokeWidth = 1.15 }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g stroke="currentColor" strokeWidth={strokeWidth}>
        <ellipse cx="24" cy="14.5" rx="6.4" ry="9.2" />
        <ellipse cx="24" cy="33.5" rx="6.4" ry="9.2" />
        <ellipse cx="14.5" cy="24" rx="9.2" ry="6.4" />
        <ellipse cx="33.5" cy="24" rx="9.2" ry="6.4" />
      </g>
      <circle cx="24" cy="24" r="2" fill="currentColor" />
      <circle cx="24" cy="24" r="5.4" stroke="currentColor" strokeWidth="0.8" />
    </svg>
  );
}

export function Wordmark({ tone = "dark", compact = false }) {
  const titleColor = tone === "light" ? "text-ivory" : "text-burgundy";
  const subColor = tone === "light" ? "text-gold-light" : "text-gold";

  return (
    <span className="flex flex-col leading-none">
      <span
        className={`font-display ${titleColor} ${
          compact
            ? "text-[17px] tracking-[0.32em]"
            : "text-[20px] tracking-[0.36em] md:text-[23px]"
        }`}
      >
        PANGANARA
      </span>
      <span
        className={`mt-1 font-sans text-[7px] font-medium uppercase tracking-[0.42em] md:text-[7.5px] ${subColor}`}
      >
        Indonesian Heritage
      </span>
    </span>
  );
}

export function Seal({ className = "h-32 w-32" }) {
  return (
    <svg viewBox="0 0 140 140" className={className} aria-hidden="true">
      <defs>
        <path
          id="seal-circle"
          d="M70,70 m-52,0 a52,52 0 1,1 104,0 a52,52 0 1,1 -104,0"
        />
      </defs>
      <circle
        cx="70"
        cy="70"
        r="67"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.4"
        strokeWidth="0.8"
      />
      <circle
        cx="70"
        cy="70"
        r="47"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="0.8"
        strokeDasharray="1 4"
      />
      <g className="animate-spin-slow" style={{ transformOrigin: "70px 70px" }}>
        <text
          fill="currentColor"
          fontSize="7.2"
          letterSpacing="2.35"
          fontFamily="var(--font-sans)"
          fontWeight="500"
        >
          <textPath href="#seal-circle" startOffset="0%">
            HANDCRAFTED · SMALL BATCH · INDONESIA ·
          </textPath>
        </text>
      </g>
      <g
        stroke="currentColor"
        strokeWidth="1"
        fill="none"
        transform="translate(70 70) scale(0.72) translate(-24 -24)"
      >
        <ellipse cx="24" cy="14.5" rx="6.4" ry="9.2" />
        <ellipse cx="24" cy="33.5" rx="6.4" ry="9.2" />
        <ellipse cx="14.5" cy="24" rx="9.2" ry="6.4" />
        <ellipse cx="33.5" cy="24" rx="9.2" ry="6.4" />
        <circle cx="24" cy="24" r="1.8" fill="currentColor" />
      </g>
    </svg>
  );
}

export function OrnamentDivider({ className = "", tone = "gold" }) {
  const color = tone === "light" ? "text-gold-light" : "text-gold";
  return (
    <div
      className={`flex items-center justify-center gap-3 ${className}`}
      aria-hidden="true"
    >
      <span className="h-px w-16 bg-current opacity-40" />
      <BrandMark className={`h-4 w-4 ${color}`} strokeWidth={1.4} />
      <span className="h-px w-16 bg-current opacity-40" />
    </div>
  );
}

export function CornerOrnament({ className = "" }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M63 1H18C8.6 1 1 8.6 1 18v45"
        stroke="currentColor"
        strokeWidth="0.8"
      />
      <path
        d="M52 1H22c-8 0-14 6-14 14v30"
        stroke="currentColor"
        strokeWidth="0.5"
        strokeOpacity="0.5"
      />
      <g stroke="currentColor" strokeWidth="0.8">
        <ellipse cx="26" cy="13" rx="3.6" ry="5.2" />
        <ellipse cx="13" cy="26" rx="5.2" ry="3.6" />
        <circle cx="19" cy="19" r="1.1" fill="currentColor" />
      </g>
    </svg>
  );
}
