"use client";

import { useState } from "react";
import Link from "next/link";
import { MOCK } from "@/lib/mock";
import { fmt } from "@/lib/format";
import { TvlHistoryChart } from "@/components/tvl-history-chart";
import { ArrowIcon } from "@/components/icons";

type Range = "1" | "4" | "12" | "all";

export default function AnalyticsOverviewPage(): React.JSX.Element {
  const [range, setRange] = useState<Range>("12");
  const k = MOCK.analyticsKpis;

  const tvlData =
    range === "1"
      ? MOCK.tvlHistory.slice(-1)
      : range === "4"
        ? MOCK.tvlHistory.slice(-4)
        : MOCK.tvlHistory;

  const sortedYields = [...MOCK.topGauges].sort((a, b) => b.apr - a.apr);
  const maxVote = Math.max(...MOCK.voteAlloc.map((v) => v.weight));
  const maxBribe = Math.max(...MOCK.bribeMarket.map((m) => m.bribePool));

  return (
    <div
      className="page-enter"
      style={{ maxWidth: 1240, margin: "0 auto", padding: "32px 24px 80px" }}
    >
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
        <div>
          <div className="uppercase-eyebrow" style={{ marginBottom: 6 }}>
            Analytics
          </div>
          <h1
            style={{
              margin: 0,
              fontSize: 28,
              fontWeight: 500,
              letterSpacing: "-0.02em",
            }}
          >
            Protocol overview
          </h1>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Link className="btn btn-secondary btn-sm" href="/app/analytics/epochs">
            Epoch history
          </Link>
        </div>
      </div>

      {/* KPI strip */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)" }}>
          <Kpi
            label="TVL"
            value={fmt.usdShort(k.tvl)}
            delta={`${k.tvlDelta >= 0 ? "↑" : "↓"} ${fmt.pct(Math.abs(k.tvlDelta) * 100)}`}
            deltaUp={k.tvlDelta >= 0}
            sub="vs last epoch"
          />
          <Kpi
            label="Bribes 7d"
            value={fmt.usd(k.bribes7d)}
            delta={`${k.bribes7dDelta >= 0 ? "↑" : "↓"} ${fmt.pct(Math.abs(k.bribes7dDelta) * 100)}`}
            deltaUp={k.bribes7dDelta >= 0}
            sub="vs prior 7d"
          />
          <Kpi
            label="Voters"
            value={k.voters.toLocaleString()}
            delta={`+${k.votersDelta} new`}
            deltaUp
            sub="distinct holders"
          />
          <Kpi
            label="Vote share"
            value={fmt.pct(k.voteShare * 100)}
            delta="of all veBTC + veMEZO"
            deltaUp
            sub="across both vaults"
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
        {/* TVL history */}
        <div className="card">
          <div className="card-head">
            <h3>TVL history</h3>
            <div style={{ display: "flex", gap: 6 }}>
              {(["1", "4", "12", "all"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  className={`btn btn-sm ${range === r ? "btn-secondary" : "btn-ghost"}`}
                  onClick={() => setRange(r)}
                >
                  {r === "all" ? "All" : `${r}e`}
                </button>
              ))}
            </div>
          </div>
          <div style={{ padding: 20 }}>
            <div
              style={{
                display: "flex",
                gap: 16,
                fontSize: 11,
                color: "var(--ink-3)",
                marginBottom: 10,
              }}
            >
              <span>
                <span className="legend-dot dot-em" />
                BTC vault
              </span>
              <span>
                <span className="legend-dot dot-fe" />
                MEZO vault
              </span>
            </div>
            <TvlHistoryChart data={tvlData} />
          </div>
        </div>

        {/* Vote allocation horizontal bars */}
        <div className="card">
          <div className="card-head">
            <h3>Vote allocation (this epoch)</h3>
            <span
              className="mono"
              style={{ fontSize: 11, color: "var(--ink-3)" }}
            >
              top 7
            </span>
          </div>
          <div
            style={{ padding: 20, display: "flex", flexDirection: "column", gap: 12 }}
          >
            {MOCK.voteAlloc.map((v) => (
              <div key={v.pool}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 12,
                    marginBottom: 4,
                  }}
                >
                  <span style={{ color: "var(--ink)" }}>{v.pool}</span>
                  <span className="mono" style={{ color: "var(--ink-2)" }}>
                    {fmt.pct(v.weight)}
                  </span>
                </div>
                <div
                  style={{
                    height: 6,
                    background: "var(--bg-3)",
                    borderRadius: 999,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${(v.weight / maxVote) * 100}%`,
                      height: "100%",
                      background: "var(--orange)",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bribe market depth */}
        <div className="card" style={{ gridColumn: "1 / 3" }}>
          <div className="card-head">
            <h3>Bribe market depth</h3>
            <span style={{ fontSize: 11, color: "var(--ink-3)" }}>
              this epoch, USD-valued
            </span>
          </div>
          <div
            style={{
              padding: 20,
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              gap: 12,
              alignItems: "end",
              minHeight: 200,
            }}
          >
            {MOCK.bribeMarket.map((m) => {
              const h = maxBribe > 0 ? (m.bribePool / maxBribe) * 160 : 0;
              return (
                <div
                  key={m.pool}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <div
                    className="mono"
                    style={{
                      fontSize: 11,
                      color: m.bribePool === 0 ? "var(--ink-4)" : "var(--ink-2)",
                    }}
                  >
                    {m.bribePool === 0 ? "—" : fmt.usdShort(m.bribePool)}
                  </div>
                  <div
                    style={{
                      width: "100%",
                      height: Math.max(h, 4),
                      background:
                        m.bribePool === 0
                          ? "var(--bg-3)"
                          : "var(--blue)",
                      borderRadius: "4px 4px 0 0",
                    }}
                  />
                  <div
                    style={{
                      fontSize: 11,
                      color: "var(--ink-3)",
                      textAlign: "center",
                    }}
                  >
                    {m.pool}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top yields */}
        <div className="card" style={{ gridColumn: "1 / 3" }}>
          <div className="card-head">
            <h3>Top yields this epoch</h3>
            <Link
              href="/app/bribes"
              style={{ fontSize: 12, color: "var(--ink-3)" }}
            >
              See bribes market{" "}
              <ArrowIcon style={{ verticalAlign: -2 }} />
            </Link>
          </div>
          <table>
            <thead>
              <tr>
                <th style={{ paddingLeft: 18 }}>Pool</th>
                <th className="num">Total APR</th>
                <th className="num">Emissions</th>
                <th className="num">Bribes</th>
                <th className="num" style={{ paddingRight: 18 }}>
                  Fees
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedYields.map((g) => (
                <tr key={g.pool}>
                  <td style={{ paddingLeft: 18, color: "var(--ink)" }}>
                    {g.pool}
                  </td>
                  <td className="num">{fmt.pct(g.apr)}</td>
                  <td className="num">{fmt.pct(g.emissions)}</td>
                  <td className="num">{fmt.pct(g.bribes)}</td>
                  <td className="num" style={{ paddingRight: 18 }}>
                    {fmt.pct(g.fees)}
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

function Kpi({
  label,
  value,
  delta,
  deltaUp,
  sub,
  last = false,
}: {
  label: string;
  value: string;
  delta: string;
  deltaUp: boolean;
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
          fontSize: 24,
          fontWeight: 500,
          color: "var(--ink)",
          letterSpacing: "-0.02em",
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontSize: 11,
          color: deltaUp ? "var(--green)" : "var(--red)",
          marginTop: 4,
        }}
      >
        {delta}
      </div>
      <div style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 2 }}>
        {sub}
      </div>
    </div>
  );
}
