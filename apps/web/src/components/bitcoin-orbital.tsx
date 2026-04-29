export function BitcoinOrbital({
  size = 560,
}: {
  size?: number;
}): React.JSX.Element {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 600 600"
      style={{ display: "block" }}
      aria-hidden
    >
      <defs>
        <radialGradient id="bo-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="oklch(74% 0.17 52 / 0.55)" />
          <stop offset="40%" stopColor="oklch(74% 0.17 52 / 0.18)" />
          <stop offset="100%" stopColor="oklch(74% 0.17 52 / 0)" />
        </radialGradient>
        <radialGradient id="bo-coin" cx="35%" cy="32%" r="80%">
          <stop offset="0%" stopColor="oklch(96% 0.06 80)" />
          <stop offset="25%" stopColor="oklch(82% 0.16 60)" />
          <stop offset="65%" stopColor="oklch(60% 0.18 40)" />
          <stop offset="100%" stopColor="oklch(28% 0.08 40)" />
        </radialGradient>
        <radialGradient id="bo-coin-rim" cx="50%" cy="50%" r="50%">
          <stop offset="92%" stopColor="oklch(74% 0.17 52 / 0)" />
          <stop offset="100%" stopColor="oklch(86% 0.12 60 / 0.6)" />
        </radialGradient>
        <linearGradient id="bo-orbit" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="oklch(74% 0.17 52 / 0)" />
          <stop offset="35%" stopColor="oklch(74% 0.17 52 / 0.7)" />
          <stop offset="65%" stopColor="oklch(78% 0.16 55 / 0.85)" />
          <stop offset="100%" stopColor="oklch(74% 0.17 52 / 0)" />
        </linearGradient>
      </defs>

      {/* ambient glow behind everything */}
      <circle cx="300" cy="300" r="290" fill="url(#bo-glow)" />

      {/* orbits — three rotated ellipses */}
      <g
        transform="rotate(-22 300 300)"
        fill="none"
        stroke="url(#bo-orbit)"
        strokeWidth="1.5"
      >
        <ellipse cx="300" cy="300" rx="240" ry="92" opacity="0.85" />
      </g>
      <g
        transform="rotate(18 300 300)"
        fill="none"
        stroke="url(#bo-orbit)"
        strokeWidth="1.5"
      >
        <ellipse cx="300" cy="300" rx="260" ry="120" opacity="0.7" />
      </g>
      <g
        transform="rotate(-50 300 300)"
        fill="none"
        stroke="url(#bo-orbit)"
        strokeWidth="1.5"
      >
        <ellipse cx="300" cy="300" rx="225" ry="65" opacity="0.55" />
      </g>

      {/* planet dots floating along orbits */}
      <circle cx="120" cy="295" r="6" fill="oklch(82% 0.16 60)" opacity="0.85" />
      <circle cx="495" cy="270" r="5" fill="oklch(78% 0.16 55)" opacity="0.9" />
      <circle cx="385" cy="170" r="4" fill="oklch(86% 0.12 60)" opacity="0.7" />
      <circle cx="200" cy="425" r="5" fill="oklch(74% 0.17 52)" opacity="0.65" />
      <circle cx="540" cy="370" r="3" fill="oklch(82% 0.16 60)" opacity="0.6" />
      <circle cx="80" cy="380" r="3" fill="oklch(78% 0.16 55)" opacity="0.6" />

      {/* central coin — outer rim glow */}
      <circle cx="300" cy="300" r="115" fill="url(#bo-coin-rim)" />

      {/* coin body */}
      <circle cx="300" cy="300" r="100" fill="url(#bo-coin)" />

      {/* inset highlight */}
      <ellipse
        cx="280"
        cy="270"
        rx="46"
        ry="24"
        fill="oklch(96% 0.06 80 / 0.35)"
      />

      {/* ₿ glyph */}
      <text
        x="300"
        y="338"
        fontSize="120"
        textAnchor="middle"
        fill="oklch(98% 0.01 80)"
        fontFamily="ui-serif, Georgia, serif"
        fontWeight="700"
        style={{
          filter: "drop-shadow(0 2px 6px oklch(20% 0.05 40 / 0.8))",
        }}
      >
        ₿
      </text>
    </svg>
  );
}
