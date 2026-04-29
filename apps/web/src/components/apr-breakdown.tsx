import { fmt } from "@/lib/format";

type APRBreakdownProps = {
  em: number;
  br: number;
  fe: number;
  large?: boolean;
};

export function APRBreakdown({
  em,
  br,
  fe,
  large = false,
}: APRBreakdownProps): React.JSX.Element {
  const total = em + br + fe;
  const w = (n: number): string => `${(n / total) * 100}%`;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
        <span
          className="mono"
          style={{
            fontSize: large ? 28 : 16,
            fontWeight: 500,
            letterSpacing: "-0.02em",
          }}
        >
          {fmt.pct(total)}
        </span>
        {large && (
          <span style={{ fontSize: 12, color: "var(--ink-3)" }}>total APR</span>
        )}
      </div>
      <div className="apr-stack" style={{ height: large ? 8 : 4 }}>
        <span className="em" style={{ width: w(em) }} />
        <span className="br" style={{ width: w(br) }} />
        <span className="fe" style={{ width: w(fe) }} />
      </div>
      {large && (
        <div style={{ display: "flex", gap: 16, marginTop: 8, fontSize: 12 }}>
          <span style={{ color: "var(--ink-2)" }}>
            <span className="legend-dot dot-em" />
            Emissions{" "}
            <span className="mono" style={{ color: "var(--ink)" }}>
              {fmt.pct(em)}
            </span>
          </span>
          <span style={{ color: "var(--ink-2)" }}>
            <span className="legend-dot dot-br" />
            Bribes{" "}
            <span className="mono" style={{ color: "var(--ink)" }}>
              {fmt.pct(br)}
            </span>
          </span>
          <span style={{ color: "var(--ink-2)" }}>
            <span className="legend-dot dot-fe" />
            Fees{" "}
            <span className="mono" style={{ color: "var(--ink)" }}>
              {fmt.pct(fe)}
            </span>
          </span>
        </div>
      )}
    </div>
  );
}
