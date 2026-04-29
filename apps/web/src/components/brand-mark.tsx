type BrandMarkProps = {
  size?: number;
};

export function BrandMark({ size = 22 }: BrandMarkProps): React.JSX.Element {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className="brand-mark"
    >
      <path
        d="M4 18 C 4 12, 8 10, 12 12"
        stroke="var(--orange)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M9 18 C 9 13, 13 11, 17 13"
        stroke="var(--orange)"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M14 18 C 14 14, 18 12, 21 14"
        stroke="var(--orange)"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.4"
      />
      <circle cx="12" cy="12" r="1.5" fill="var(--orange)" />
    </svg>
  );
}
