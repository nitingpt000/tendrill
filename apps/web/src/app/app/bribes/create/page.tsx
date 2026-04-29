"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MOCK } from "@/lib/mock";
import { fmt } from "@/lib/format";
import { BackIcon, CaretIcon, CloseIcon } from "@/components/icons";
import { useToast } from "@/components/toast";

type Token = "MUSD" | "MEZO" | "BTC";
type Duration = 1 | 2 | 4 | "custom";
type Phase = "form" | "approving" | "approved" | "posting" | "done";

const PROTOCOL_FEE = 0.12;

const TOKEN_BALANCES: Record<Token, number> = {
  MUSD: 24_500,
  MEZO: 8_300,
  BTC: 0.18,
};

export default function CreateBribePage(): React.JSX.Element {
  const router = useRouter();
  const { push: toast } = useToast();
  const [pool, setPool] = useState<string>("BTC/MUSD");
  const [poolOpen, setPoolOpen] = useState(false);
  const [token, setToken] = useState<Token>("MUSD");
  const [amount, setAmount] = useState<string>("5000");
  const [duration, setDuration] = useState<Duration>(1);
  const [customEpochs, setCustomEpochs] = useState<number>(6);
  const [phase, setPhase] = useState<Phase>("form");
  const [showConfirm, setShowConfirm] = useState(false);

  const epochs = duration === "custom" ? customEpochs : duration;
  const amountNum = parseFloat(amount) || 0;
  const perEpoch = epochs > 0 ? amountNum / epochs : 0;
  const protocolCut = perEpoch * PROTOCOL_FEE;
  const netToVoters = perEpoch - protocolCut;

  const market = MOCK.bribeMarket.find((r) => r.pool === pool);
  const expectedRate = market?.voteRate ?? 0.0042;

  const handleApprove = (): void => {
    setPhase("approving");
    setTimeout(() => {
      setPhase("approved");
      toast(`${token} approved`, "success");
    }, 1200);
  };

  const handlePost = (): void => {
    setShowConfirm(false);
    setPhase("posting");
    setTimeout(() => {
      setPhase("done");
      toast(
        `Posted ${fmt.usd(amountNum)} bribe on ${pool} for ${epochs} epoch${epochs === 1 ? "" : "s"}`,
        "success",
      );
      setTimeout(() => router.push("/app/bribes/mine"), 1400);
    }, 1500);
  };

  return (
    <div
      className="page-enter"
      style={{ maxWidth: 880, margin: "0 auto", padding: "24px 24px 80px" }}
    >
      <Link
        className="btn btn-ghost btn-sm"
        href="/app/bribes"
        style={{ marginBottom: 24, paddingLeft: 0 }}
      >
        <BackIcon /> Bribes
      </Link>

      <div style={{ marginBottom: 32 }}>
        <div className="uppercase-eyebrow" style={{ marginBottom: 6 }}>
          Bribes
        </div>
        <h1
          style={{
            margin: 0,
            fontSize: 28,
            fontWeight: 500,
            letterSpacing: "-0.02em",
          }}
        >
          Create new bribe
        </h1>
        <p
          style={{
            margin: "8px 0 0",
            color: "var(--ink-3)",
            fontSize: 14,
            maxWidth: 540,
          }}
        >
          Direct Tendril&apos;s vote weight to a gauge. Unmatched portions
          auto-refund to your wallet at epoch close.
        </p>
      </div>

      {/* Step 1 — gauge */}
      <Step n={1} label="Choose gauge">
        <div style={{ position: "relative" }}>
          <button
            type="button"
            onClick={() => setPoolOpen(!poolOpen)}
            style={{
              width: "100%",
              textAlign: "left",
              padding: "14px",
              background: "var(--bg-2)",
              border: "1px solid var(--line)",
              borderRadius: "var(--r-sm)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ color: "var(--ink)", fontWeight: 500 }}>{pool}</span>
            <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 12, color: "var(--ink-3)" }}>
                {MOCK.bribeMarket.length} gauges available
              </span>
              <CaretIcon style={{ color: "var(--ink-3)" }} />
            </span>
          </button>
          {poolOpen && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 4px)",
                left: 0,
                right: 0,
                background: "var(--bg-2)",
                border: "1px solid var(--line)",
                borderRadius: "var(--r-sm)",
                zIndex: 10,
                overflow: "hidden",
                maxHeight: 240,
                overflowY: "auto",
              }}
            >
              {MOCK.bribeMarket.map((m) => (
                <button
                  key={m.pool}
                  type="button"
                  onClick={() => {
                    setPool(m.pool);
                    setPoolOpen(false);
                  }}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "10px 14px",
                    background:
                      m.pool === pool ? "var(--bg-3)" : "transparent",
                    fontSize: 13,
                    borderBottom: "1px solid var(--line)",
                  }}
                >
                  <span style={{ color: "var(--ink)" }}>{m.pool}</span>
                  <span
                    style={{
                      color: "var(--ink-3)",
                      marginLeft: 10,
                      fontSize: 12,
                    }}
                  >
                    {fmt.pct(m.vote)} vote · APR {fmt.pct(m.apr)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </Step>

      {/* Step 2 — token */}
      <Step n={2} label="Choose token">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 8,
          }}
        >
          {(["MUSD", "MEZO", "BTC"] as const).map((t) => (
            <button
              key={t}
              type="button"
              className={`radio ${token === t ? "active" : ""}`}
              style={{ textAlign: "left", padding: 14 }}
              onClick={() => setToken(t)}
            >
              <div style={{ fontWeight: 500 }}>{t}</div>
              <div
                className="mono"
                style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 2 }}
              >
                bal {TOKEN_BALANCES[t].toLocaleString()}
              </div>
            </button>
          ))}
        </div>
      </Step>

      {/* Step 3 — amount */}
      <Step n={3} label="Amount">
        <div
          style={{
            padding: "14px",
            background: "var(--bg-2)",
            border: "1px solid var(--line)",
            borderRadius: "var(--r-sm)",
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="mono"
            style={{
              flex: 1,
              fontSize: 22,
              fontWeight: 500,
              letterSpacing: "-0.02em",
            }}
            placeholder="0"
          />
          <span style={{ color: "var(--ink-3)", fontSize: 13 }}>{token}</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setAmount(TOKEN_BALANCES[token].toString())}
          >
            Max
          </button>
        </div>
        <div
          className="mono"
          style={{ fontSize: 12, color: "var(--ink-3)", marginTop: 6 }}
        >
          ≈ {fmt.usd(amountNum)}
        </div>
      </Step>

      {/* Step 4 — duration */}
      <Step n={4} label="Duration">
        <div className="radio-row">
          {([1, 2, 4] as const).map((d) => (
            <button
              key={d}
              type="button"
              className={`radio ${duration === d ? "active" : ""}`}
              onClick={() => setDuration(d)}
            >
              {d} epoch{d === 1 ? "" : "s"}
            </button>
          ))}
          <button
            type="button"
            className={`radio ${duration === "custom" ? "active" : ""}`}
            onClick={() => setDuration("custom")}
            style={{ display: "flex", alignItems: "center", gap: 8 }}
          >
            <span>Custom</span>
            <input
              type="number"
              value={customEpochs}
              min={1}
              onClick={(e) => e.stopPropagation()}
              onFocus={() => setDuration("custom")}
              onChange={(e) =>
                setCustomEpochs(Math.max(1, Number(e.target.value) || 1))
              }
              className="mono"
              style={{
                width: 50,
                background: "var(--bg-3)",
                padding: "4px 8px",
                fontSize: 12,
                borderRadius: 4,
              }}
            />
          </button>
        </div>
        <div
          style={{
            fontSize: 12,
            color: "var(--ink-3)",
            marginTop: 8,
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span>Spend per epoch</span>
          <span className="mono" style={{ color: "var(--ink-2)" }}>
            {fmt.usd(perEpoch)}
          </span>
        </div>
      </Step>

      {/* preview card */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>Preview</h3>
        </div>
        <div style={{ padding: 20 }}>
          <div className="kv">
            <span className="k">Gauge</span>
            <span className="v">{pool}</span>
          </div>
          <div className="kv">
            <span className="k">Token</span>
            <span className="v">{token}</span>
          </div>
          <div className="kv">
            <span className="k">Amount</span>
            <span className="v">
              {amountNum.toLocaleString()} {token}
            </span>
          </div>
          <div className="kv">
            <span className="k">Duration</span>
            <span className="v">
              {epochs} epoch{epochs === 1 ? "" : "s"}
            </span>
          </div>
          <div className="kv">
            <span className="k">Per epoch</span>
            <span className="v">{perEpoch.toFixed(2)} {token}</span>
          </div>
          <div className="divider" style={{ margin: "10px 0" }} />
          <div className="kv">
            <span className="k">Protocol fee</span>
            <span className="v">
              {fmt.pct(PROTOCOL_FEE * 100)} → {protocolCut.toFixed(2)} {token}/epoch
            </span>
          </div>
          <div className="kv">
            <span className="k">Net to voters</span>
            <span className="v">
              {netToVoters.toFixed(2)} {token}/epoch
            </span>
          </div>
          <div className="kv">
            <span className="k">Expected rate</span>
            <span className="v">~{expectedRate.toFixed(4)} per vote</span>
          </div>
          <div
            style={{
              marginTop: 12,
              padding: 12,
              background: "var(--bg-2)",
              borderRadius: 6,
              fontSize: 11,
              color: "var(--ink-3)",
              lineHeight: 1.55,
            }}
          >
            Refund policy: unmatched bribes auto-refund at epoch close.
            Settlement is non-cancellable once active.
          </div>
        </div>
      </div>

      {/* approve + post */}
      <div style={{ display: "flex", gap: 8 }}>
        <button
          type="button"
          className="btn btn-secondary"
          style={{ flex: 1 }}
          disabled={phase === "approving" || phase === "approved" || phase === "posting"}
          onClick={handleApprove}
        >
          {phase === "approving"
            ? `Approving ${token}…`
            : phase === "approved" || phase === "posting" || phase === "done"
              ? `${token} approved ✓`
              : `Approve ${token}`}
        </button>
        <button
          type="button"
          className="btn btn-primary"
          style={{ flex: 2 }}
          disabled={
            phase !== "approved" ||
            amountNum <= 0 ||
            amountNum > TOKEN_BALANCES[token]
          }
          onClick={() => setShowConfirm(true)}
        >
          {phase === "posting"
            ? "Confirming…"
            : phase === "done"
              ? "Posted ✓"
              : "Post bribe"}
        </button>
      </div>

      {showConfirm && (
        <div className="modal-overlay" onClick={() => setShowConfirm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>Confirm bribe</h3>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setShowConfirm(false)}
              >
                <CloseIcon />
              </button>
            </div>
            <div className="modal-body">
              <div className="kv">
                <span className="k">Pool</span>
                <span className="v">{pool}</span>
              </div>
              <div className="kv">
                <span className="k">Total</span>
                <span className="v">
                  {amountNum.toLocaleString()} {token}
                </span>
              </div>
              <div className="kv">
                <span className="k">Duration</span>
                <span className="v">
                  {epochs} epoch{epochs === 1 ? "" : "s"}
                </span>
              </div>
              <div className="kv">
                <span className="k">Net to voters</span>
                <span className="v">
                  {netToVoters.toFixed(2)} {token}/epoch
                </span>
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: "var(--ink-3)",
                  marginTop: 12,
                  lineHeight: 1.55,
                  padding: 12,
                  background: "var(--bg-2)",
                  borderRadius: 6,
                }}
              >
                Bribes are non-cancellable once active. Unmatched portions
                auto-refund at epoch close.
              </div>
            </div>
            <div className="modal-foot">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowConfirm(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handlePost}
              >
                Confirm in wallet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Step({
  n,
  label,
  children,
}: {
  n: number;
  label: string;
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <div style={{ marginBottom: 22 }}>
      <div
        className="uppercase-eyebrow"
        style={{
          marginBottom: 10,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span className="mono" style={{ color: "var(--orange)" }}>
          0{n}
        </span>
        <span>{label}</span>
      </div>
      {children}
    </div>
  );
}
