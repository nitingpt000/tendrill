export const fmt = {
  usd: (n: number): string =>
    "$" +
    n.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }),
  usdShort: (n: number): string => {
    if (n >= 1_000_000) return "$" + (n / 1_000_000).toFixed(1) + "M";
    if (n >= 1_000) return "$" + (n / 1_000).toFixed(1) + "K";
    return "$" + n.toFixed(0);
  },
  btc: (n: number): string =>
    n.toFixed(6).replace(/0+$/, "").replace(/\.$/, ".0"),
  musd: (n: number): string =>
    n.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }),
  pct: (n: number): string => n.toFixed(1) + "%",
  pct2: (n: number): string => n.toFixed(2) + "%",
  addr: (a: string): string => a.slice(0, 6) + "…" + a.slice(-4),
} as const;
