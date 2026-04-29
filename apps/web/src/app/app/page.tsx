"use client";

import { useState } from "react";
import Link from "next/link";
import { MOCK, type VoteAlloc } from "@/lib/mock";
import { fmt } from "@/lib/format";
import { APRBreakdown } from "@/components/apr-breakdown";
import { PoolGlyph } from "@/components/pool-glyph";
import { ArrowIcon, PlusIcon } from "@/components/icons";
import { useToast } from "@/components/toast";

type ClaimState = "idle" | "confirming" | "success";

const ALLOC_COLORS = [
  "var(--orange)",
  "oklch(78% 0.16 55)",
  "var(--blue)",
  "oklch(72% 0.13 235 / 0.6)",
  "var(--green)",
  "oklch(76% 0.15 150 / 0.5)",
  "var(--ink-4)",
] as const;

function EpochProgress(): React.JSX.Element {
  const ep = MOCK.epoch;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "8px 14px",
        background: "var(--bg-1)",
        border: "1px solid var(--line)",
        borderRadius: 999,
      }}
    >
      <span className="uppercase-eyebrow">Epoch</span>
      <span className="mono" style={{ color: "var(--ink)", fontSize: 14 }}>
        #{ep.number}
      </span>
      <span
        style={{
          width: 60,
          height: 4,
          borderRadius: 999,
          background: "var(--bg-3)",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <span
          style={{
            position: "absolute",
            inset: 0,
            width: `${ep.progress * 100}%`,
            background: "var(--orange)",
          }}
        />
      </span>
      <span style={{ fontSize: 12, color: "var(--ink-3)" }}>
        ends in{" "}
        <span className="mono" style={{ color: "var(--ink-2)" }}>
          {ep.endsIn.d}d {ep.endsIn.h}h
        </span>
      </span>
    </div>
  );
}

type PositionRowProps = {
  token: string;
  amount: number;
  unit: "BTC" | "MEZO";
  value: number;
  apr: number;
  em: number;
  br: number;
  fe: number;
  stakeHref: string;
  viewHref: string;
  last?: boolean;
};

function PositionRow({
  token,
  amount,
  unit,
  value,
  em,
  br,
  fe,
  stakeHref,
  viewHref,
  last = false,
}: PositionRowProps): React.JSX.Element {
  return (
    <div
      style={{
        padding: "20px 18px",
        display: "grid",
        gridTemplateColumns: "auto 1fr auto auto",
        alignItems: "center",
        gap: 20,
        borderBottom: last ? 0 : "1px solid var(--line)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          minWidth: 180,
        }}
      >
        <PoolGlyph pool={`${unit}/${token.replace(/-V$/, "")}`} size={28} />
        <div>
          <div style={{ fontSize: 14, fontWeight: 500 }}>{token}</div>
          <div className="mono" style={{ fontSize: 12, color: "var(--ink-3)" }}>
            {unit === "BTC" ? amount.toFixed(4) : amount.toLocaleString()} {unit}
          </div>
        </div>
      </div>

      <div style={{ minWidth: 140 }}>
        <APRBreakdown em={em} br={br} fe={fe} />
      </div>

      <div style={{ textAlign: "right", minWidth: 90 }}>
        <div className="mono" style={{ fontSize: 16, fontWeight: 500 }}>
          {fmt.usd(value)}
        </div>
        <div style={{ fontSize: 11, color: "var(--ink-3)" }}>position value</div>
      </div>

      <div style={{ display: "flex", gap: 6 }}>
        <Link className="btn btn-secondary btn-sm" href={viewHref}>
          Details
        </Link>
        <Link className="btn btn-secondary btn-sm" href={stakeHref}>
          <PlusIcon /> Stake
        </Link>
      </div>
    </div>
  );
}

function ClaimableRow({
  token,
  amount,
  usd,
}: {
  token: string;
  amount: string;
  usd: number;
}): React.JSX.Element {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
        <span
          className="mono"
          style={{
            fontSize: 22,
            fontWeight: 500,
            color: "var(--ink)",
            letterSpacing: "-0.02em",
          }}
        >
          {amount}
        </span>
        <span style={{ fontSize: 12, color: "var(--ink-3)" }}>{token}</span>
      </div>
      <span className="mono" style={{ fontSize: 12, color: "var(--ink-3)" }}>
        ≈ {fmt.usd(usd)}
      </span>
    </div>
  );
}

function AllocationRail({
  data,
}: {
  data: readonly VoteAlloc[];
}): React.JSX.Element {
  const total = data.reduce((s, d) => s + d.weight, 0);
  return (
    <div style={{ padding: "0 18px 18px" }}>
      <div style={{ padding: "16px 0 22px" }}>
        <div
          style={{
            display: "flex",
            height: 22,
            borderRadius: 4,
            overflow: "hidden",
            background: "var(--bg-3)",
          }}
        >
          {data.map((d, i) => (
            <div
              key={d.pool}
              style={{
                width: `${(d.weight / total) * 100}%`,
                background: ALLOC_COLORS[i] ?? "var(--ink-4)",
                position: "relative",
              }}
              title={`${d.pool} — ${fmt.pct(d.weight)} (${d.source})`}
            />
          ))}
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Pool</th>
            <th className="num">Vote weight</th>
            <th>Source</th>
          </tr>
        </thead>
        <tbody>
          {data.slice(0, 5).map((d, i) => (
            <tr key={d.pool}>
              <td>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 2,
                      background: ALLOC_COLORS[i] ?? "var(--ink-4)",
                    }}
                  />
                  <span style={{ color: "var(--ink)" }}>{d.pool}</span>
                </div>
              </td>
              <td className="num">{fmt.pct(d.weight)}</td>
              <td style={{ color: "var(--ink-3)", fontSize: 12 }}>{d.source}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function DashboardPage(): React.JSX.Element {
  const [claimState, setClaimState] = useState<ClaimState>("idle");
  const { push: toast } = useToast();
  const u = MOCK.user;

  const handleClaim = (): void => {
    setClaimState("confirming");
    setTimeout(() => {
      setClaimState("success");
      toast("Claimed 0.0023 BTC + 18.20 MUSD", "success");
      setTimeout(() => setClaimState("idle"), 2000);
    }, 1400);
  };

  return (
    <div
      className="page-enter"
      style={{ maxWidth: 1240, margin: "0 auto", padding: "32px 24px 80px" }}
    >
      {/* welcome row */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginBottom: 28,
        }}
      >
        <div>
          <div className="uppercase-eyebrow" style={{ marginBottom: 6 }}>
            Welcome back
          </div>
          <h1
            style={{
              margin: 0,
              fontSize: 28,
              fontWeight: 500,
              letterSpacing: "-0.02em",
            }}
          >
            <span className="mono" style={{ color: "var(--ink-2)" }}>
              {fmt.addr(u.address)}
            </span>
          </h1>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            color: "var(--ink-2)",
            fontSize: 13,
          }}
        >
          <EpochProgress />
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.6fr 1fr",
          gap: 16,
        }}
      >
        {/* MY POSITIONS */}
        <div className="card" style={{ gridColumn: "1 / 2" }}>
          <div className="card-head">
            <h3>My positions</h3>
            <span
              style={{ fontSize: 12, color: "var(--ink-3)" }}
              className="mono"
            >
              {fmt.usd(u.btcValue + u.mezoValue)}
            </span>
          </div>
          <PositionRow
            token="tBTC-V"
            amount={u.btcBalance}
            unit="BTC"
            value={u.btcValue}
            apr={u.btcAPR}
            em={8.1}
            br={4.4}
            fe={1.7}
            stakeHref="/app/stake/btc"
            viewHref="/app/position/14"
          />
          <PositionRow
            token="tMEZO-V"
            amount={u.mezoBalance}
            unit="MEZO"
            value={u.mezoValue}
            apr={u.mezoAPR}
            em={12.0}
            br={8.4}
            fe={2.4}
            stakeHref="/app/stake/mezo"
            viewHref="/app/position/22"
            last
          />
        </div>

        {/* CLAIMABLE */}
        <div className="card" style={{ gridColumn: "2 / 3" }}>
          <div className="card-head">
            <h3>Claimable</h3>
            <span style={{ fontSize: 11, color: "var(--ink-3)" }}>
              3 epochs unclaimed
            </span>
          </div>
          <div className="card-body">
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 10,
                marginBottom: 18,
              }}
            >
              <ClaimableRow
                token="BTC"
                amount={u.claimableBTC.toFixed(6)}
                usd={u.claimableBTC * 92500}
              />
              <ClaimableRow
                token="MUSD"
                amount={u.claimableMUSD.toFixed(2)}
                usd={u.claimableMUSD}
              />
            </div>
            <div className="divider" style={{ margin: "0 -18px 14px" }} />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 12,
                color: "var(--ink-3)",
                marginBottom: 14,
              }}
            >
              <span>Network fee</span>
              <span className="mono">~$0.40</span>
            </div>
            <button
              className="btn btn-primary"
              type="button"
              style={{ width: "100%" }}
              disabled={claimState !== "idle"}
              onClick={handleClaim}
            >
              {claimState === "confirming"
                ? "Confirming…"
                : claimState === "success"
                  ? "Claimed ✓"
                  : "Claim all"}
            </button>
            <Link
              className="btn btn-ghost btn-sm"
              style={{ width: "100%", marginTop: 6 }}
              href="/app/claim"
            >
              Choose epochs to claim
            </Link>
          </div>
        </div>

        {/* THIS EPOCH ALLOCATION */}
        <div className="card" style={{ gridColumn: "1 / 2" }}>
          <div className="card-head">
            <h3>This epoch&apos;s allocation</h3>
            <Link
              href="/app/analytics"
              style={{ fontSize: 12, color: "var(--ink-3)" }}
            >
              See all gauges{" "}
              <ArrowIcon style={{ verticalAlign: -2 }} />
            </Link>
          </div>
          <AllocationRail data={MOCK.voteAlloc} />
        </div>

        {/* HISTORY */}
        <div className="card" style={{ gridColumn: "2 / 3" }}>
          <div className="card-head">
            <h3>History</h3>
            <span style={{ fontSize: 11, color: "var(--ink-3)" }}>
              Last 6 epochs
            </span>
          </div>
          <table>
            <thead>
              <tr>
                <th style={{ paddingLeft: 18 }}>Epoch</th>
                <th className="num">APR</th>
                <th className="num" style={{ paddingRight: 18 }}>
                  BTC earned
                </th>
              </tr>
            </thead>
            <tbody>
              {MOCK.history.map((h) => (
                <tr key={h.epoch}>
                  <td style={{ paddingLeft: 18 }} className="mono">
                    #{h.epoch}
                  </td>
                  <td className="num">{fmt.pct(h.apr)}</td>
                  <td className="num" style={{ paddingRight: 18 }}>
                    {h.btc.toFixed(4)}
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
