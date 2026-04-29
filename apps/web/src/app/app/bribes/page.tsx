"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MOCK } from "@/lib/mock";
import { fmt } from "@/lib/format";
import { PoolGlyph } from "@/components/pool-glyph";
import { ArrowIcon, PlusIcon } from "@/components/icons";

type Filter = "all" | "withBribes" | "voted";
type Sort = "voteRate" | "apr" | "tvl" | "alpha" | "bribePool";

export default function BribesMarketPage(): React.JSX.Element {
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("voteRate");

  const rows = useMemo(() => {
    const filtered = MOCK.bribeMarket.filter((r) => {
      if (filter === "withBribes") return r.bribePool > 0;
      if (filter === "voted") return r.vote > 0;
      return true;
    });
    const sorted = [...filtered].sort((a, b) => {
      switch (sort) {
        case "voteRate":
          return b.voteRate - a.voteRate;
        case "apr":
          return b.apr - a.apr;
        case "tvl":
          return b.tvl - a.tvl;
        case "alpha":
          return a.pool.localeCompare(b.pool);
        case "bribePool":
          return b.bribePool - a.bribePool;
      }
    });
    return sorted;
  }, [filter, sort]);

  const myCount = MOCK.myActiveBribes.length;
  const totalPosted = MOCK.bribeMarket.reduce((s, r) => s + r.bribePool, 0);

  return (
    <div
      className="page-enter"
      style={{ maxWidth: 1240, margin: "0 auto", padding: "32px 24px 80px" }}
    >
      {/* header */}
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
            Bribes market
          </div>
          <h1
            style={{
              margin: 0,
              fontSize: 28,
              fontWeight: 500,
              letterSpacing: "-0.02em",
            }}
          >
            Direct emissions where they matter most
          </h1>
          <p
            style={{
              margin: "6px 0 0",
              fontSize: 13,
              color: "var(--ink-3)",
            }}
          >
            Current epoch #{MOCK.epoch.number} — ends in{" "}
            <span className="mono" style={{ color: "var(--ink-2)" }}>
              {MOCK.epoch.endsIn.d}d {MOCK.epoch.endsIn.h}h
            </span>
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Link className="btn btn-secondary" href="/app/bribes/mine">
            My bribes
            <span
              style={{
                background: "var(--bg-3)",
                color: "var(--ink-2)",
                padding: "1px 8px",
                borderRadius: 999,
                fontSize: 11,
                marginLeft: 4,
              }}
            >
              {myCount}
            </span>
          </Link>
          <Link className="btn btn-primary" href="/app/bribes/create">
            <PlusIcon /> New bribe
          </Link>
        </div>
      </div>

      {/* filter row */}
      <div
        style={{
          display: "flex",
          gap: 16,
          marginBottom: 14,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <span className="uppercase-eyebrow">Filter</span>
          {(
            [
              { v: "all", l: "All gauges" },
              { v: "withBribes", l: "With bribes" },
              { v: "voted", l: "I voted on" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.v}
              type="button"
              className={`btn btn-sm ${filter === opt.v ? "btn-secondary" : "btn-ghost"}`}
              onClick={() => setFilter(opt.v)}
            >
              {opt.l}
            </button>
          ))}
        </div>
        <div
          style={{
            display: "flex",
            gap: 8,
            alignItems: "center",
            marginLeft: "auto",
          }}
        >
          <span className="uppercase-eyebrow">Sort</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="mono"
            style={{
              padding: "6px 10px",
              background: "var(--bg-2)",
              border: "1px solid var(--line)",
              borderRadius: "var(--r-sm)",
              fontSize: 12,
              color: "var(--ink)",
              cursor: "pointer",
            }}
          >
            <option value="voteRate">Vote rate</option>
            <option value="apr">Total APR</option>
            <option value="tvl">TVL</option>
            <option value="bribePool">Bribe size</option>
            <option value="alpha">Alphabetical</option>
          </select>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <table>
          <thead>
            <tr>
              <th style={{ paddingLeft: 18 }}>Pool</th>
              <th className="num">TVL</th>
              <th className="num">Tendril vote</th>
              <th className="num">Bribe pool</th>
              <th className="num">Vote rate</th>
              <th className="num" style={{ paddingRight: 18 }}>
                Total APR
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.pool}>
                <td style={{ paddingLeft: 18 }}>
                  <Link
                    href={`/app/bribes/${r.gauge}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      color: "var(--ink)",
                      fontWeight: 500,
                    }}
                  >
                    <PoolGlyph pool={r.pool} />
                    {r.pool}
                  </Link>
                </td>
                <td className="num">{fmt.usdShort(r.tvl)}</td>
                <td className="num">{fmt.pct(r.vote)}</td>
                <td
                  className="num"
                  style={{
                    color: r.bribePool === 0 ? "var(--ink-4)" : "var(--ink)",
                  }}
                >
                  {r.bribePool === 0 ? "—" : fmt.usdShort(r.bribePool)}
                </td>
                <td
                  className="num"
                  style={{
                    color: r.voteRate === 0 ? "var(--ink-4)" : "var(--ink)",
                  }}
                >
                  {r.voteRate === 0 ? "—" : r.voteRate.toFixed(4)}
                </td>
                <td className="num" style={{ paddingRight: 18 }}>
                  {fmt.pct(r.apr)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* aggregate */}
      <div className="card">
        <div className="card-head">
          <h3>Aggregate this epoch</h3>
          <span style={{ fontSize: 11, color: "var(--ink-3)" }}>
            #{MOCK.epoch.number}
          </span>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            padding: "20px 0",
          }}
        >
          <AggregateStat
            label="Bribes posted"
            value={fmt.usd(totalPosted)}
            sub="this epoch, USD-valued"
          />
          <AggregateStat
            label="Bribes paid (last)"
            value={fmt.usd(38_120)}
            sub={`#${MOCK.epoch.number - 1} settlement`}
          />
          <AggregateStat
            label="Vote weight available"
            value="1.42M veBTC"
            sub="+ 3.8M veMEZO"
            last
          />
        </div>
      </div>

      <div style={{ marginTop: 24, fontSize: 12, color: "var(--ink-4)" }}>
        Want to evaluate ROI for a specific gauge?{" "}
        <Link
          href="/app/analytics"
          style={{ color: "var(--ink-3)", borderBottom: "1px dotted" }}
        >
          See analytics overview <ArrowIcon style={{ verticalAlign: -2 }} />
        </Link>
      </div>
    </div>
  );
}

function AggregateStat({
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
        padding: "0 24px",
        borderRight: last ? 0 : "1px solid var(--line)",
      }}
    >
      <div className="uppercase-eyebrow" style={{ marginBottom: 8 }}>
        {label}
      </div>
      <div
        className="mono"
        style={{ fontSize: 22, fontWeight: 500, color: "var(--ink)" }}
      >
        {value}
      </div>
      <div style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 4 }}>
        {sub}
      </div>
    </div>
  );
}
