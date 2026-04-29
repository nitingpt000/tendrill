type PoolGlyphProps = {
  pool: string;
  size?: number;
};

const COLORS: Record<string, string> = {
  BTC: "var(--orange)",
  MUSD: "oklch(72% 0.13 235)",
  MEZO: "oklch(76% 0.15 150)",
  tBTC: "oklch(78% 0.13 35)",
  USDC: "oklch(72% 0.13 235)",
  ETH: "oklch(70% 0.12 280)",
};

export function PoolGlyph({
  pool,
  size = 22,
}: PoolGlyphProps): React.JSX.Element {
  const [a, b] = pool.split("/");
  const colorA = (a && COLORS[a]) ?? "var(--ink-3)";
  const colorB = (b && COLORS[b]) ?? "var(--ink-3)";
  return (
    <span style={{ display: "inline-flex", flex: "none" }}>
      <span
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          background: colorA,
          border: "1.5px solid var(--bg-1)",
        }}
      />
      <span
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          background: colorB,
          border: "1.5px solid var(--bg-1)",
          marginLeft: -8,
        }}
      />
    </span>
  );
}
