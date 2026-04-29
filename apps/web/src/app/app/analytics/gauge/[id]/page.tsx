import Link from "next/link";
import { MOCK } from "@/lib/mock";
import { fmt } from "@/lib/format";
import { PoolGlyph } from "@/components/pool-glyph";
import { BackIcon, ExternalIcon } from "@/components/icons";
import { YieldChart } from "@/components/yield-chart";
import { VoteRateChart } from "@/components/vote-rate-chart";

export default async function AnalyticsGaugeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<React.JSX.Element> {
  const { id } = await params;
  const row =
    MOCK.bribeMarket.find((r) => r.gauge === id || r.pool === id) ??
    MOCK.bribeMarket[0];
  if (!row) throw new Error("No gauge data");

  const truncated = row.gauge.slice(0, 10) + "…" + row.gauge.slice(-6);

  return (
    <div
      className="page-enter"
      style={{ maxWidth: 1180, margin: "0 auto", padding: "24px 24px 80px" }}
    >
      <Link
        className="btn btn-ghost btn-sm"
        href="/app/analytics"
        style={{ marginBottom: 24, paddingLeft: 0 }}
      >
        <BackIcon /> Analytics
      </Link>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          marginBottom: 28,
        }}
      >
        <PoolGlyph pool={row.pool} size={36} />
        <div>
          <div className="uppercase-eyebrow" style={{ marginBottom: 4 }}>
            Gauge analytics
          </div>
          <h1
            style={{
              margin: 0,
              fontSize: 26,
              fontWeight: 500,
              letterSpacing: "-0.02em",
            }}
          >
            {row.pool}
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
            {truncated}
            <a href="#" style={{ color: "var(--ink-3)" }}>
              <ExternalIcon />
            </a>
            <span style={{ marginLeft: 12 }}>
              Deployed Jan 14 2026 · Underlying tokens: {row.pool.split("/").join(" + ")}
            </span>
          </div>
        </div>
      </div>

      {/* stat strip */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)" }}>
          <Stat label="TVL" value={fmt.usdShort(row.tvl)} sub="on Mezo" />
          <Stat
            label="Emissions"
            value={`${fmt.pct(row.vote)}`}
            sub="Tendril vote share"
          />
          <Stat
            label="Bribe pool"
            value={
              row.bribePool === 0 ? "—" : fmt.usdShort(row.bribePool)
            }
            sub="this epoch"
          />
          <Stat
            label="Total APR"
            value={fmt.pct(row.apr)}
            sub="for stakers"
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
            <h3>APR breakdown over time</h3>
            <div
              style={{
                display: "flex",
                gap: 12,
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
            <h3>Vote share over time</h3>
            <span style={{ fontSize: 11, color: "var(--ink-3)" }}>
              12 epochs
            </span>
          </div>
          <div style={{ padding: 20 }}>
            <VoteRateChart data={MOCK.voteRateHistory} />
          </div>
        </div>

        <div className="card" style={{ gridColumn: "1 / 3" }}>
          <div className="card-head">
            <h3>Bribe history</h3>
            <span style={{ fontSize: 11, color: "var(--ink-3)" }}>
              Recent epochs
            </span>
          </div>
          <table>
            <thead>
              <tr>
                <th style={{ paddingLeft: 18 }}>Epoch</th>
                <th>Briber</th>
                <th>Token</th>
                <th className="num">Amount</th>
                <th className="num" style={{ paddingRight: 18 }}>
                  Vote rate
                </th>
              </tr>
            </thead>
            <tbody>
              {MOCK.activeBribesForGauge.map((b, i) => (
                <tr key={b.briber}>
                  <td className="mono" style={{ paddingLeft: 18 }}>
                    #{MOCK.epoch.number - i}
                  </td>
                  <td className="mono">{b.briber}</td>
                  <td>{b.token}</td>
                  <td className="num">{fmt.usd(b.amount)}</td>
                  <td className="num" style={{ paddingRight: 18 }}>
                    {b.voteRate.toFixed(4)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card" style={{ gridColumn: "1 / 3" }}>
          <div className="card-head">
            <h3>Composability</h3>
            <span style={{ fontSize: 11, color: "var(--ink-3)" }}>
              Linked vaults / strategies on Mezo
            </span>
          </div>
          <div style={{ padding: 20, color: "var(--ink-3)", fontSize: 13 }}>
            <p style={{ margin: 0, lineHeight: 1.55 }}>
              No third-party strategies have integrated this gauge yet. Once
              Mezo vaults wrap{" "}
              <span className="mono" style={{ color: "var(--ink-2)" }}>
                {row.pool}
              </span>{" "}
              LPs, they&apos;ll be listed here automatically via the Mezo
              composability registry.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({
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
      <div className="uppercase-eyebrow" style={{ marginBottom: 8 }}>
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
