"use client";

import Link from "next/link";
import { MOCK } from "@/lib/mock";
import { fmt } from "@/lib/format";
import { BackIcon, PlusIcon } from "@/components/icons";
import { useToast } from "@/components/toast";

export default function MyBribesPage(): React.JSX.Element {
  const { push: toast } = useToast();
  const t = MOCK.myBribeTotals;

  const exportCsv = (): void => {
    const rows = [
      "id,pool,token,amount,epochs_remaining,votes_captured,emissions_captured",
      ...MOCK.myActiveBribes.map(
        (b) =>
          `${b.id},${b.pool},${b.token},${b.amount},${b.epochsRemaining},${b.votesCaptured},${b.emissionsCaptured}`,
      ),
    ];
    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tendril-bribes.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast("CSV downloaded", "success");
  };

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
        <div>
          <div className="uppercase-eyebrow" style={{ marginBottom: 6 }}>
            My bribes
          </div>
          <h1
            style={{
              margin: 0,
              fontSize: 28,
              fontWeight: 500,
              letterSpacing: "-0.02em",
            }}
          >
            Track your incentive spend
          </h1>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={exportCsv}
          >
            Export CSV
          </button>
          <Link className="btn btn-primary" href="/app/bribes/create">
            <PlusIcon /> New bribe
          </Link>
        </div>
      </div>

      {/* totals card */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)" }}>
          <Total
            label="Lifetime spend"
            value={fmt.usd(t.spendLifetime)}
            sub="all bribes"
          />
          <Total
            label="Lifetime refunded"
            value={fmt.usd(t.refundedLifetime)}
            sub="auto-refunds"
          />
          <Total
            label="Net cost"
            value={fmt.usd(t.netCost)}
            sub="spend − refunds"
          />
          <Total
            label="Emissions delivered"
            value={fmt.usd(t.emissionsLifetime)}
            sub="USD-equivalent"
          />
          <Total
            label="Lifetime ROI"
            value={`${(t.roiLifetime * 100).toFixed(1)}%`}
            sub="emissions ÷ net cost"
            highlight
            last
          />
        </div>
      </div>

      {/* refunds card */}
      {t.refundsAvailable > 0 && (
        <div
          className="card"
          style={{
            marginBottom: 16,
            border: "1px solid var(--orange-line)",
            background: "var(--orange-soft)",
          }}
        >
          <div
            style={{
              padding: "16px 20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  color: "var(--ink)",
                  marginBottom: 2,
                }}
              >
                Refunds available
              </div>
              <div style={{ fontSize: 12, color: "var(--ink-2)" }}>
                Unmatched portions of your settled bribes — claim in one
                multicall.
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() =>
                toast(
                  `Claimed ${fmt.usd(t.refundsAvailable)} in refunds`,
                  "success",
                )
              }
            >
              Claim {fmt.usd(t.refundsAvailable)}
            </button>
          </div>
        </div>
      )}

      {/* active list */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>Active bribes</h3>
          <span style={{ fontSize: 11, color: "var(--ink-3)" }}>
            {MOCK.myActiveBribes.length} live
          </span>
        </div>
        <table>
          <thead>
            <tr>
              <th style={{ paddingLeft: 18 }}>Gauge</th>
              <th>Token</th>
              <th className="num">Total</th>
              <th className="num">Epochs left</th>
              <th className="num">Votes captured</th>
              <th className="num" style={{ paddingRight: 18 }}>
                Emissions
              </th>
            </tr>
          </thead>
          <tbody>
            {MOCK.myActiveBribes.map((b) => (
              <tr key={b.id}>
                <td style={{ paddingLeft: 18 }}>
                  <Link
                    href={`/app/bribes/${MOCK.bribeMarket.find((m) => m.pool === b.pool)?.gauge ?? ""}`}
                    style={{ color: "var(--ink)", fontWeight: 500 }}
                  >
                    {b.pool}
                  </Link>
                </td>
                <td>{b.token}</td>
                <td className="num">
                  {b.amount.toLocaleString()} {b.token}
                </td>
                <td className="num">{b.epochsRemaining}</td>
                <td className="num">{b.votesCaptured.toLocaleString()}</td>
                <td className="num" style={{ paddingRight: 18 }}>
                  {fmt.usd(b.emissionsCaptured)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* settled */}
      <div className="card">
        <div className="card-head">
          <h3>Settled bribes</h3>
          <span style={{ fontSize: 11, color: "var(--ink-3)" }}>
            Closed history
          </span>
        </div>
        <table>
          <thead>
            <tr>
              <th style={{ paddingLeft: 18 }}>Gauge</th>
              <th className="num">Spent</th>
              <th className="num">Votes</th>
              <th className="num">Emissions</th>
              <th className="num">TVL Δ</th>
              <th className="num">ROI</th>
              <th style={{ paddingRight: 18 }}>Settled</th>
            </tr>
          </thead>
          <tbody>
            {MOCK.mySettledBribes.map((s) => (
              <tr key={s.id}>
                <td style={{ paddingLeft: 18, color: "var(--ink)" }}>
                  {s.pool}
                </td>
                <td className="num">{fmt.usd(s.spent)}</td>
                <td className="num">{s.votesCaptured.toLocaleString()}</td>
                <td className="num">{fmt.usd(s.emissionsDelivered)}</td>
                <td
                  className="num"
                  style={{
                    color: s.tvlChange >= 0 ? "var(--green)" : "var(--red)",
                  }}
                >
                  {s.tvlChange >= 0 ? "+" : ""}
                  {fmt.usdShort(s.tvlChange)}
                </td>
                <td
                  className="num"
                  style={{
                    color: s.roi >= 0 ? "var(--green)" : "var(--red)",
                  }}
                >
                  {(s.roi * 100).toFixed(1)}%
                </td>
                <td
                  style={{
                    paddingRight: 18,
                    color: "var(--ink-3)",
                    fontSize: 12,
                  }}
                >
                  {s.settledAt}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Total({
  label,
  value,
  sub,
  highlight = false,
  last = false,
}: {
  label: string;
  value: string;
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
      <div className="uppercase-eyebrow" style={{ marginBottom: 8 }}>
        {label}
      </div>
      <div
        className="mono"
        style={{
          fontSize: 22,
          fontWeight: 500,
          color: highlight ? "var(--orange)" : "var(--ink)",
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
