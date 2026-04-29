"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MOCK } from "@/lib/mock";
import { BackIcon } from "@/components/icons";
import { useToast } from "@/components/toast";

type Destination = "wallet" | "restake";
type TxState = "idle" | "pending" | "success";

const NETWORK_FEE_BTC = 0.000005;

export default function ClaimPage(): React.JSX.Element {
  const router = useRouter();
  const { push: toast } = useToast();
  const [selected, setSelected] = useState<Set<number>>(
    new Set([41, 40, 39]),
  );
  const [destination, setDestination] = useState<Destination>("wallet");
  const [txState, setTxState] = useState<TxState>("idle");

  const toggleEpoch = (e: number): void => {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(e)) n.delete(e);
      else n.add(e);
      return n;
    });
  };
  const selectAll = (): void =>
    setSelected(new Set(MOCK.claimable.map((c) => c.epoch)));
  const clearAll = (): void => setSelected(new Set());

  const totalBtc = MOCK.claimable
    .filter((c) => selected.has(c.epoch))
    .reduce((s, c) => s + c.btc, 0);
  const totalMusd = MOCK.claimable
    .filter((c) => selected.has(c.epoch))
    .reduce((s, c) => s + c.musd, 0);

  const handleClaim = (): void => {
    setTxState("pending");
    setTimeout(() => {
      setTxState("success");
      toast(
        `Claimed ${totalBtc.toFixed(4)} BTC + ${totalMusd.toFixed(2)} MUSD`,
        "success",
      );
      setTimeout(() => router.push("/app"), 1400);
    }, 1500);
  };

  return (
    <div
      className="page-enter"
      style={{ maxWidth: 720, margin: "0 auto", padding: "24px 24px 80px" }}
    >
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        style={{ marginBottom: 24, paddingLeft: 0 }}
        onClick={() => router.push("/app")}
      >
        <BackIcon /> Dashboard
      </button>
      <div style={{ marginBottom: 28 }}>
        <h1
          style={{
            margin: 0,
            fontSize: 28,
            fontWeight: 500,
            letterSpacing: "-0.02em",
          }}
        >
          Claim rewards
        </h1>
        <p
          style={{
            margin: "8px 0 0",
            color: "var(--ink-3)",
            fontSize: 14,
          }}
        >
          Choose which unclaimed epochs to settle. Single transaction across all
          selected.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>Claimable by epoch</h3>
          <div style={{ display: "flex", gap: 12, fontSize: 12 }}>
            <button
              type="button"
              className="btn-ghost"
              style={{ color: "var(--ink-2)", fontSize: 12 }}
              onClick={selectAll}
            >
              Select all
            </button>
            <button
              type="button"
              className="btn-ghost"
              style={{ color: "var(--ink-3)", fontSize: 12 }}
              onClick={clearAll}
            >
              Clear
            </button>
          </div>
        </div>
        <div>
          {MOCK.claimable.map((c, i) => {
            const checked = selected.has(c.epoch);
            return (
              <div
                key={c.epoch}
                onClick={() => toggleEpoch(c.epoch)}
                style={{
                  display: "grid",
                  gridTemplateColumns: "auto 80px 1fr 1fr",
                  alignItems: "center",
                  gap: 16,
                  padding: "16px 20px",
                  borderBottom:
                    i < MOCK.claimable.length - 1
                      ? "1px solid var(--line)"
                      : 0,
                  cursor: "pointer",
                  transition: "background 0.1s",
                  background: checked
                    ? "oklch(74% 0.17 52 / 0.04)"
                    : "transparent",
                }}
              >
                <div className={`checkbox ${checked ? "checked" : ""}`} />
                <div className="mono" style={{ color: "var(--ink)" }}>
                  Epoch #{c.epoch}
                </div>
                <div
                  className="mono num"
                  style={{ textAlign: "right", color: "var(--ink)" }}
                >
                  {c.btc.toFixed(4)}{" "}
                  <span style={{ color: "var(--ink-3)", fontSize: 12 }}>
                    BTC
                  </span>
                </div>
                <div
                  className="mono num"
                  style={{ textAlign: "right", color: "var(--ink)" }}
                >
                  {c.musd.toFixed(2)}{" "}
                  <span style={{ color: "var(--ink-3)", fontSize: 12 }}>
                    MUSD
                  </span>
                </div>
              </div>
            );
          })}
          <div
            style={{
              padding: "14px 20px",
              background: "var(--bg-2)",
              display: "grid",
              gridTemplateColumns: "auto 80px 1fr 1fr",
              alignItems: "center",
              gap: 16,
            }}
          >
            <div />
            <div className="uppercase-eyebrow">Selected</div>
            <div
              className="mono num"
              style={{
                textAlign: "right",
                color: "var(--ink)",
                fontSize: 14,
                fontWeight: 500,
              }}
            >
              {totalBtc.toFixed(4)}{" "}
              <span
                style={{
                  color: "var(--ink-3)",
                  fontSize: 12,
                  fontWeight: 400,
                }}
              >
                BTC
              </span>
            </div>
            <div
              className="mono num"
              style={{
                textAlign: "right",
                color: "var(--ink)",
                fontSize: 14,
                fontWeight: 500,
              }}
            >
              {totalMusd.toFixed(2)}{" "}
              <span
                style={{
                  color: "var(--ink-3)",
                  fontSize: 12,
                  fontWeight: 400,
                }}
              >
                MUSD
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-body" style={{ padding: 20 }}>
          <div className="uppercase-eyebrow" style={{ marginBottom: 12 }}>
            Destination
          </div>
          <div className="radio-row" style={{ marginBottom: 16 }}>
            <button
              type="button"
              className={`radio ${destination === "wallet" ? "active" : ""}`}
              onClick={() => setDestination("wallet")}
              style={{ textAlign: "left", padding: 14 }}
            >
              <div style={{ fontWeight: 500, marginBottom: 2 }}>Wallet</div>
              <div style={{ fontSize: 11, color: "var(--ink-3)" }}>
                Send to your connected address
              </div>
            </button>
            <button
              type="button"
              className={`radio ${destination === "restake" ? "active" : ""}`}
              onClick={() => setDestination("restake")}
              style={{ textAlign: "left", padding: 14 }}
            >
              <div style={{ fontWeight: 500, marginBottom: 2 }}>Re-stake</div>
              <div style={{ fontSize: 11, color: "var(--ink-3)" }}>
                Auto-compound BTC into tBTC-V
              </div>
            </button>
          </div>

          <div className="kv">
            <span className="k">Network fee</span>
            <span className="v">~{NETWORK_FEE_BTC.toFixed(6)} BTC ($0.47)</span>
          </div>
          <div className="kv">
            <span className="k">
              Net to {destination === "wallet" ? "wallet" : "vault"}
            </span>
            <span className="v">
              {(totalBtc - NETWORK_FEE_BTC).toFixed(4)} BTC ·{" "}
              {totalMusd.toFixed(2)} MUSD
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <button
          type="button"
          className="btn btn-secondary"
          style={{ flex: 1 }}
          onClick={() => router.push("/app")}
        >
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-primary"
          style={{ flex: 2 }}
          disabled={selected.size === 0 || txState !== "idle"}
          onClick={handleClaim}
        >
          {txState === "pending"
            ? "Confirming…"
            : txState === "success"
              ? "Claimed ✓"
              : `Claim ${selected.size} epoch${selected.size === 1 ? "" : "s"} — sign 1 tx`}
        </button>
      </div>
    </div>
  );
}
