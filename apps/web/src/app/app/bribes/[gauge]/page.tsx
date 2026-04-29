import Link from "next/link";
import { MOCK } from "@/lib/mock";
import { fmt } from "@/lib/format";
import { PoolGlyph } from "@/components/pool-glyph";
import { BackIcon, ExternalIcon } from "@/components/icons";
import { ROICalculator } from "@/components/roi-calculator";
import { VoteRateChart } from "@/components/vote-rate-chart";

export default async function GaugeDetailPage({
  params,
}: {
  params: Promise<{ gauge: string }>;
}): Promise<React.JSX.Element> {
  const { gauge } = await params;
  const row =
    MOCK.bribeMarket.find((r) => r.gauge === gauge) ?? MOCK.bribeMarket[0];
  if (!row) throw new Error("No bribe market data");

  const truncatedGauge =
    row.gauge.slice(0, 6) + "…" + row.gauge.slice(-4);

  const totalBribes = MOCK.activeBribesForGauge.reduce(
    (s, b) => s + b.amount,
    0,
  );

  return (
    <div
      className="page-enter"
      style={{ maxWidth: 1180, margin: "0 auto", padding: "24px 24px 80px" }}
    >
      <Link
        className="btn btn-ghost btn-sm"
        href="/app/bribes"
        style={{ marginBottom: 24, paddingLeft: 0 }}
      >
        <BackIcon /> Bribes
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
          <PoolGlyph pool={row.pool} size={36} />
          <div>
            <div className="uppercase-eyebrow" style={{ marginBottom: 4 }}>
              Gauge detail
            </div>
            <h1
              style={{
                margin: 0,
                fontSize: 26,
                fontWeight: 500,
                letterSpacing: "-0.02em",
              }}
            >
              {row.pool} pool
            </h1>
            <div
              className="mono"
              style={{
                marginTop: 6,
                fontSize: 12,
                color: "var(--ink-3)",
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              {truncatedGauge}
              <a
                href="#"
                style={{ color: "var(--ink-3)" }}
                aria-label="View on explorer"
              >
                <ExternalIcon />
              </a>
            </div>
          </div>
        </div>
        <Link
          className="btn btn-primary"
          href={`/app/bribes/create?gauge=${row.gauge}`}
        >
          Bribe this gauge
        </Link>
      </div>

      {/* Pool stats strip */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)" }}>
          <PoolStat label="TVL" value={fmt.usdShort(row.tvl)} sub="on Mezo" />
          <PoolStat label="Volume 24h" value="$4.1M" sub="trailing 24h" />
          <PoolStat label="Fees 7d" value="$12,400" sub="trailing 7d" />
          <PoolStat label="Total APR" value={fmt.pct(row.apr)} sub="for stakers" last />
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.3fr 1fr",
          gap: 16,
        }}
      >
        {/* Active bribes table */}
        <div className="card">
          <div className="card-head">
            <h3>Active bribes (epoch #{MOCK.epoch.number})</h3>
            <span
              className="mono"
              style={{ fontSize: 12, color: "var(--ink-3)" }}
            >
              {fmt.usd(totalBribes)} total
            </span>
          </div>
          <table>
            <thead>
              <tr>
                <th style={{ paddingLeft: 18 }}>Briber</th>
                <th>Token</th>
                <th className="num">Amount</th>
                <th className="num">Vote rate</th>
                <th className="num" style={{ paddingRight: 18 }}>
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {MOCK.activeBribesForGauge.map((b) => (
                <tr key={b.briber}>
                  <td className="mono" style={{ paddingLeft: 18 }}>
                    {b.briber}
                  </td>
                  <td>{b.token}</td>
                  <td className="num">{fmt.usd(b.amount)}</td>
                  <td className="num">{b.voteRate.toFixed(4)}</td>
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
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Vote rate history */}
        <div className="card">
          <div className="card-head">
            <h3>Vote rate history</h3>
            <span style={{ fontSize: 11, color: "var(--ink-3)" }}>
              Last 12 epochs
            </span>
          </div>
          <div style={{ padding: 20 }}>
            <VoteRateChart data={MOCK.voteRateHistory} />
          </div>
        </div>

        {/* ROI calculator */}
        <div className="card" style={{ gridColumn: "1 / 3" }}>
          <div className="card-head">
            <h3>ROI calculator</h3>
            <span style={{ fontSize: 11, color: "var(--ink-3)" }}>
              Marginal estimate at current depth
            </span>
          </div>
          <div style={{ padding: 20 }}>
            <ROICalculator currentRate={row.voteRate || 0.0042} />
          </div>
        </div>
      </div>
    </div>
  );
}

function PoolStat({
  label,
  value,
  sub,
  last = false,
}: {
  label: string;
  value: string;
  sub: string;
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
      <div
        className="mono"
        style={{
          fontSize: 22,
          fontWeight: 500,
          color: "var(--ink)",
          letterSpacing: "-0.02em",
        }}
      >
        {value}
      </div>
      <div style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 4 }}>
        {sub}
      </div>
    </div>
  );
}
