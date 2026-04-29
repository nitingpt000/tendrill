import Link from "next/link";
import { MOCK } from "@/lib/mock";
import { fmt } from "@/lib/format";
import { PoolGlyph } from "@/components/pool-glyph";
import { BackIcon, ExternalIcon, PlusIcon } from "@/components/icons";
import { YieldChart } from "@/components/yield-chart";

const TOP_GAUGES_BY_ROW = [
  "tBTC/MUSD",
  "BTC/MUSD",
  "MEZO/MUSD",
  "tBTC/MUSD",
  "BTC/MUSD",
  "MEZO/MUSD",
] as const;

const VOTE_WEIGHTS_BY_ROW = [28.4, 30.1, 32.0, 29.5, 31.2, 28.8] as const;

function BigStat({
  label,
  value,
  unit,
  sub,
  highlight = false,
  last = false,
}: {
  label: string;
  value: string;
  unit?: string;
  sub: string;
  highlight?: boolean;
  last?: boolean;
}): React.JSX.Element {
  return (
    <div
      style={{
        padding: "20px 22px",
        borderRight: last ? 0 : "1px solid var(--line)",
      }}
    >
      <div className="uppercase-eyebrow" style={{ marginBottom: 10 }}>
        {label}
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <span
          className="mono"
          style={{
            fontSize: 26,
            fontWeight: 500,
            letterSpacing: "-0.02em",
            color: highlight ? "var(--orange)" : "var(--ink)",
          }}
        >
          {value}
        </span>
        {unit && (
          <span style={{ fontSize: 12, color: "var(--ink-3)" }}>{unit}</span>
        )}
      </div>
      <div style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 4 }}>
        {sub}
      </div>
    </div>
  );
}

export default async function PositionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<React.JSX.Element> {
  await params; // route-bound, not used in mock view
  const pos = MOCK.positions[0];
  if (!pos) throw new Error("No positions");
  const u = MOCK.user;

  return (
    <div
      className="page-enter"
      style={{ maxWidth: 1180, margin: "0 auto", padding: "24px 24px 80px" }}
    >
      <Link
        className="btn btn-ghost btn-sm"
        style={{ marginBottom: 24, paddingLeft: 0 }}
        href="/app"
      >
        <BackIcon /> Dashboard
      </Link>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginBottom: 28,
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <PoolGlyph pool="BTC/MUSD" size={40} />
          <div>
            <div className="uppercase-eyebrow" style={{ marginBottom: 4 }}>
              Position #{pos.id}
            </div>
            <h1
              style={{
                margin: 0,
                fontSize: 28,
                fontWeight: 500,
                letterSpacing: "-0.02em",
              }}
            >
              {pos.token}
            </h1>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Link className="btn btn-secondary" href="/app/stake/btc">
            <PlusIcon /> Stake more
          </Link>
          <button type="button" className="btn btn-secondary">
            Sell on DEX <ExternalIcon />
          </button>
          <Link className="btn btn-primary" href="/app/claim">
            Claim {u.claimableBTC.toFixed(4)} BTC
          </Link>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)" }}>
          <BigStat
            label="Balance"
            value={pos.amount.toFixed(4)}
            unit="tBTC-V"
            sub={fmt.usd(pos.value)}
          />
          <BigStat
            label="Held"
            value="18"
            unit="days"
            sub={"acquired " + pos.acquired}
          />
          <BigStat
            label="Trailing APR"
            value={fmt.pct(pos.apr)}
            sub="user-specific"
            highlight
          />
          <BigStat
            label="Lifetime yield"
            value={"$" + pos.lifetimeYield}
            sub="+0.5% on principal"
            last
          />
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.4fr 1fr",
          gap: 16,
        }}
      >
        <div className="card">
          <div className="card-head">
            <h3>Yield history</h3>
            <div
              style={{
                display: "flex",
                gap: 16,
                fontSize: 11,
                color: "var(--ink-3)",
              }}
            >
              <span>
                <span className="legend-dot dot-em" />
                Emissions
              </span>
              <span>
                <span className="legend-dot dot-br" />
                Bribes
              </span>
              <span>
                <span className="legend-dot dot-fe" />
                Fees
              </span>
            </div>
          </div>
          <div style={{ padding: 20 }}>
            <YieldChart data={MOCK.yieldHistory} />
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <h3>Next epoch projection</h3>
            <span
              style={{ fontSize: 11, color: "var(--ink-3)" }}
              className="mono"
            >
              #43
            </span>
          </div>
          <div style={{ padding: 20 }}>
            <div style={{ marginBottom: 18 }}>
              <div className="uppercase-eyebrow" style={{ marginBottom: 6 }}>
                Expected APR
              </div>
              <div
                className="mono"
                style={{
                  fontSize: 36,
                  fontWeight: 500,
                  letterSpacing: "-0.025em",
                  color: "var(--orange)",
                }}
              >
                14.5%
              </div>
            </div>
            <div className="kv">
              <span className="k">Expected yield (BTC)</span>
              <span className="v">0.000196</span>
            </div>
            <div className="kv">
              <span className="k">Expected yield (USD)</span>
              <span className="v">$18.34</span>
            </div>
            <div className="kv">
              <span className="k">Confidence band</span>
              <span className="v">±18%</span>
            </div>
            <div
              style={{
                marginTop: 16,
                padding: 12,
                background: "var(--bg-2)",
                borderRadius: 6,
                fontSize: 11,
                color: "var(--ink-3)",
                lineHeight: 1.55,
              }}
            >
              Solver-derived from current bribe depth and historical bribe
              volatility. Updates each block.
            </div>
          </div>
        </div>

        <div className="card" style={{ gridColumn: "1 / 3" }}>
          <div className="card-head">
            <h3>Allocation history</h3>
            <span style={{ fontSize: 11, color: "var(--ink-3)" }}>
              Per-epoch top gauge
            </span>
          </div>
          <table>
            <thead>
              <tr>
                <th style={{ paddingLeft: 18 }}>Epoch</th>
                <th>Top gauge</th>
                <th className="num">Vote weight</th>
                <th className="num">Yield BTC</th>
                <th className="num">Yield MUSD</th>
                <th style={{ paddingRight: 18 }} className="num">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td
                  className="mono"
                  style={{ paddingLeft: 18, color: "var(--ink)" }}
                >
                  #42
                </td>
                <td>
                  <span style={{ color: "var(--ink)" }}>BTC/MUSD</span>
                </td>
                <td className="num">32.4%</td>
                <td className="num" style={{ color: "var(--ink-3)" }}>
                  pending
                </td>
                <td className="num" style={{ color: "var(--ink-3)" }}>
                  pending
                </td>
                <td className="num" style={{ paddingRight: 18 }}>
                  <span
                    style={{
                      padding: "2px 8px",
                      borderRadius: 999,
                      background: "var(--orange-soft)",
                      color: "var(--orange)",
                      fontSize: 11,
                    }}
                  >
                    Active
                  </span>
                </td>
              </tr>
              {MOCK.history.map((h, i) => (
                <tr key={h.epoch}>
                  <td
                    className="mono"
                    style={{ paddingLeft: 18, color: "var(--ink)" }}
                  >
                    #{h.epoch}
                  </td>
                  <td>{TOP_GAUGES_BY_ROW[i] ?? "BTC/MUSD"}</td>
                  <td className="num">
                    {(VOTE_WEIGHTS_BY_ROW[i] ?? 30).toFixed(1)}%
                  </td>
                  <td className="num">{h.btc.toFixed(4)}</td>
                  <td className="num">{h.musd.toFixed(2)}</td>
                  <td
                    className="num"
                    style={{
                      paddingRight: 18,
                      color: "var(--ink-3)",
                      fontSize: 11,
                    }}
                  >
                    Distributed
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
