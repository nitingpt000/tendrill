"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MOCK } from "@/lib/mock";
import { fmt } from "@/lib/format";
import { BackIcon, ExternalIcon } from "@/components/icons";
import { useToast } from "@/components/toast";

export default function EpochsPage(): React.JSX.Element {
  const { push: toast } = useToast();
  const [query, setQuery] = useState("");
  const [verifyingId, setVerifyingId] = useState<number | null>(null);

  const rows = useMemo(() => {
    if (!query) return MOCK.epochRecords;
    const q = query.toLowerCase();
    return MOCK.epochRecords.filter(
      (r) =>
        r.merkleRoot.toLowerCase().includes(q) ||
        String(r.number).includes(q),
    );
  }, [query]);

  const verify = (n: number): void => {
    setVerifyingId(n);
    setTimeout(() => {
      setVerifyingId(null);
      toast(`Epoch #${n} solver output matches on-chain commitment`, "success");
    }, 1200);
  };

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

      <div style={{ marginBottom: 28 }}>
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
          Epoch history
        </h1>
        <p
          style={{
            margin: "8px 0 0",
            color: "var(--ink-3)",
            fontSize: 14,
            maxWidth: 620,
          }}
        >
          Every closed epoch with on-chain commitments and IPFS-pinned solver
          inputs. Anyone can verify Tendril routed votes optimally.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div
          style={{
            padding: "12px 18px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid var(--line)",
          }}
        >
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search epoch # or merkle root…"
            className="mono"
            style={{
              flex: 1,
              maxWidth: 360,
              padding: "8px 12px",
              background: "var(--bg-2)",
              border: "1px solid var(--line)",
              borderRadius: "var(--r-sm)",
              fontSize: 12,
            }}
          />
          <span style={{ fontSize: 11, color: "var(--ink-3)" }}>
            {rows.length} epochs
          </span>
        </div>
        <table>
          <thead>
            <tr>
              <th style={{ paddingLeft: 18 }}>Epoch</th>
              <th>Window</th>
              <th className="num">Votes</th>
              <th className="num">Emissions</th>
              <th className="num">Bribes</th>
              <th className="num">Fees</th>
              <th>Merkle root</th>
              <th>Status</th>
              <th style={{ paddingRight: 18 }} className="num">
                Verify
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.number}>
                <td
                  className="mono"
                  style={{ paddingLeft: 18, color: "var(--ink)" }}
                >
                  #{r.number}
                </td>
                <td style={{ fontSize: 12, color: "var(--ink-3)" }}>
                  {r.start} → {r.end}
                </td>
                <td className="num">{(r.totalVotes / 1000).toFixed(0)}K</td>
                <td className="num">{fmt.usd(r.emissionsCaptured)}</td>
                <td className="num">{fmt.usd(r.bribesReceived)}</td>
                <td className="num">{fmt.usd(r.feesCollected)}</td>
                <td>
                  <span
                    className="mono"
                    style={{ fontSize: 11, color: "var(--ink-2)" }}
                  >
                    {r.merkleRoot}
                  </span>{" "}
                  <a href="#" style={{ color: "var(--ink-3)" }}>
                    <ExternalIcon />
                  </a>
                </td>
                <td>
                  <StatusPill status={r.status} />
                </td>
                <td style={{ paddingRight: 18, textAlign: "right" }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={
                      r.status !== "Distributed" || verifyingId === r.number
                    }
                    onClick={() => verify(r.number)}
                  >
                    {verifyingId === r.number ? "Verifying…" : "Verify"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ fontSize: 12, color: "var(--ink-4)" }}>
        Verification re-runs the published solver locally with IPFS-pinned
        inputs and compares against the on-chain commitment.
      </div>
    </div>
  );
}

function StatusPill({
  status,
}: {
  status: "Distributed" | "Settling" | "Pending";
}): React.JSX.Element {
  const palette = {
    Distributed: { bg: "var(--green-soft)", fg: "var(--green)" },
    Settling: { bg: "var(--blue-soft)", fg: "var(--blue)" },
    Pending: { bg: "var(--orange-soft)", fg: "var(--orange)" },
  } as const;
  const p = palette[status];
  return (
    <span
      style={{
        padding: "2px 8px",
        borderRadius: 999,
        background: p.bg,
        color: p.fg,
        fontSize: 11,
      }}
    >
      {status}
    </span>
  );
}
