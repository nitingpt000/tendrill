"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MOCK } from "@/lib/mock";
import { fmt } from "@/lib/format";
import { APRBreakdown } from "@/components/apr-breakdown";
import { ArrowIcon, BackIcon, CaretIcon, CloseIcon } from "@/components/icons";
import { useToast } from "@/components/toast";

type StakeKind = "btc" | "mezo";
type TxState = "idle" | "pending" | "success";

const APR = { em: 8.1, br: 4.8, fe: 1.3 } as const;

function FaqCard({
  q,
  a,
}: {
  q: string;
  a: string;
}): React.JSX.Element {
  return (
    <div className="card" style={{ padding: 16 }}>
      <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 8 }}>{q}</div>
      <div style={{ fontSize: 12, color: "var(--ink-3)", lineHeight: 1.55 }}>
        {a}
      </div>
    </div>
  );
}

export function StakePage({ kind }: { kind: StakeKind }): React.JSX.Element {
  const router = useRouter();
  const { push: toast } = useToast();
  const [posIdx, setPosIdx] = useState(0);
  const [amount, setAmount] = useState("0.5");
  const [showConfirm, setShowConfirm] = useState(false);
  const [txState, setTxState] = useState<TxState>("idle");
  const [posDropOpen, setPosDropOpen] = useState(false);

  const isBtc = kind === "btc";
  const symbol = isBtc ? "BTC" : "MEZO";
  const receipt = isBtc ? "tBTC-V" : "tMEZO-V";
  const oraclePrice = isBtc ? 92500 : 8.0;

  const positions = MOCK.veBtcPositions;
  const pos = positions[posIdx] ?? positions[0];
  if (!pos) throw new Error("No positions available");

  const amountNum = parseFloat(amount) || 0;
  const usdValue = amountNum * oraclePrice;
  const totalApr = APR.em + APR.br + APR.fe;
  const annualized = amountNum * (totalApr / 100);
  const annualizedUsd = annualized * oraclePrice;

  const handleStake = (): void => {
    setShowConfirm(false);
    setTxState("pending");
    setTimeout(() => {
      setTxState("success");
      toast(`Staked ${amount} ${symbol}. ${receipt} in your wallet.`, "success");
      setTimeout(() => router.push("/app/position/14"), 1400);
    }, 1600);
  };

  return (
    <div
      className="page-enter"
      style={{ maxWidth: 920, margin: "0 auto", padding: "24px 24px 80px" }}
    >
      <button
        className="btn btn-ghost btn-sm"
        type="button"
        style={{ marginBottom: 24, paddingLeft: 0 }}
        onClick={() => router.push("/app")}
      >
        <BackIcon /> Dashboard
      </button>
      <div style={{ marginBottom: 32 }}>
        <div className="uppercase-eyebrow" style={{ marginBottom: 6 }}>
          Vault
        </div>
        <h1
          style={{
            margin: 0,
            fontSize: 32,
            fontWeight: 500,
            letterSpacing: "-0.02em",
          }}
        >
          Stake ve{symbol}
        </h1>
        <p
          style={{
            margin: "8px 0 0",
            color: "var(--ink-3)",
            fontSize: 14,
            maxWidth: 540,
          }}
        >
          Convert your ve{symbol} position into {receipt}, a tradable receipt
          token. Yield accrues every epoch.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.1fr 1fr",
          gap: 16,
        }}
      >
        {/* DEPOSIT */}
        <div className="card">
          <div className="card-head">
            <h3>Deposit</h3>
          </div>
          <div className="card-body" style={{ padding: 20 }}>
            <label
              style={{
                fontSize: 12,
                color: "var(--ink-3)",
                marginBottom: 8,
                display: "block",
              }}
            >
              From position
            </label>
            <div style={{ position: "relative", marginBottom: 22 }}>
              <button
                type="button"
                onClick={() => setPosDropOpen(!posDropOpen)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "12px 14px",
                  background: "var(--bg-2)",
                  border: "1px solid var(--line)",
                  borderRadius: "var(--r-sm)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span>
                  <span className="mono" style={{ color: "var(--ink)" }}>
                    Position #{pos.id}
                  </span>
                  <span
                    style={{
                      color: "var(--ink-3)",
                      marginLeft: 12,
                      fontSize: 12,
                    }}
                  >
                    {pos.amount} {symbol} · lock ends {pos.lockEnds}
                  </span>
                </span>
                <CaretIcon style={{ color: "var(--ink-3)" }} />
              </button>
              {posDropOpen && (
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
                  }}
                >
                  {positions.map((p, i) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setPosIdx(i);
                        setAmount(p.amount.toString());
                        setPosDropOpen(false);
                      }}
                      style={{
                        width: "100%",
                        textAlign: "left",
                        padding: "10px 14px",
                        background:
                          i === posIdx ? "var(--bg-3)" : "transparent",
                        borderBottom:
                          i < positions.length - 1
                            ? "1px solid var(--line)"
                            : 0,
                        fontSize: 13,
                      }}
                    >
                      <span className="mono">#{p.id}</span>
                      <span style={{ color: "var(--ink-3)", marginLeft: 10 }}>
                        {p.amount} {symbol} · {p.lockEnds}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <label
              style={{
                fontSize: 12,
                color: "var(--ink-3)",
                marginBottom: 8,
                display: "block",
              }}
            >
              Amount
            </label>
            <div
              style={{
                padding: "16px",
                background: "var(--bg-2)",
                border: "1px solid var(--line)",
                borderRadius: "var(--r-sm)",
                display: "flex",
                alignItems: "center",
                gap: 12,
                marginBottom: 6,
              }}
            >
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="mono"
                style={{
                  flex: 1,
                  fontSize: 26,
                  fontWeight: 500,
                  letterSpacing: "-0.02em",
                }}
                placeholder="0.0"
              />
              <span style={{ color: "var(--ink-3)", fontSize: 14 }}>
                {symbol}
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setAmount(pos.amount.toString())}
              >
                Max
              </button>
            </div>
            <div
              style={{
                fontSize: 12,
                color: "var(--ink-3)",
                marginBottom: 22,
              }}
              className="mono"
            >
              ≈ {fmt.usd(usdValue)}
            </div>

            <div className="divider" style={{ margin: "8px 0 18px" }} />

            <div className="kv">
              <span className="k">You receive</span>
              <span className="v">
                {amount || "0"} {receipt}
              </span>
            </div>
            <div className="kv">
              <span className="k">Performance fee</span>
              <span className="v">5% on yield only</span>
            </div>
            <div className="kv">
              <span className="k">Slippage</span>
              <span className="v">0.0%</span>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ width: "100%", marginTop: 18 }}
              disabled={
                !amountNum || amountNum > pos.amount || txState !== "idle"
              }
              onClick={() => setShowConfirm(true)}
            >
              {txState === "pending"
                ? "Confirming…"
                : txState === "success"
                  ? "Staked ✓"
                  : "Stake — sign 1 tx"}
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card">
            <div className="card-head">
              <h3>Expected yield</h3>
            </div>
            <div className="card-body" style={{ padding: 20 }}>
              <APRBreakdown em={APR.em} br={APR.br} fe={APR.fe} large />
              <div className="divider" style={{ margin: "20px 0" }} />
              <div className="kv">
                <span className="k">Position value</span>
                <span className="v">{fmt.usd(usdValue)}</span>
              </div>
              <div className="kv">
                <span className="k">Annualized yield</span>
                <span className="v">
                  ~{annualized.toFixed(4)} {symbol}
                </span>
              </div>
              <div className="kv">
                <span className="k">Annualized USD</span>
                <span className="v">~{fmt.usd(annualizedUsd)}</span>
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: "var(--ink-4)",
                  marginTop: 8,
                  lineHeight: 1.5,
                }}
              >
                Trailing 4-epoch time-weighted. Past performance is not a
                guarantee.
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <h3>Transaction</h3>
            </div>
            <div className="card-body" style={{ padding: 20 }}>
              <div className="kv">
                <span className="k">Gas estimate</span>
                <span className="v">~$0.32 (BTC)</span>
              </div>
              <div className="kv">
                <span className="k">Steps</span>
                <span className="v">1 (single tx)</span>
              </div>
              <div className="kv">
                <span className="k">Approval needed</span>
                <span className="v">No</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FAQ */}
      <div style={{ marginTop: 32 }}>
        <div className="uppercase-eyebrow" style={{ marginBottom: 16 }}>
          Frequently asked
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 12,
          }}
        >
          <FaqCard
            q="What happens to my underlying lock?"
            a={`Your ve${symbol} lock stays escrowed in the vault for the duration of its term. Tendril votes with the underlying weight every epoch.`}
          />
          <FaqCard
            q="Can I exit early?"
            a={`Yes. Sell your ${receipt} on a Mezo DEX at any time. The receipt is fully tradable as an ERC-20.`}
          />
          <FaqCard
            q="Where does yield come from?"
            a="Three sources: MEZO emissions to the gauges we vote on, bribes paid by other protocols, and a share of pool trading fees."
          />
        </div>
      </div>

      {/* Confirm modal */}
      {showConfirm && (
        <div className="modal-overlay" onClick={() => setShowConfirm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>Confirm stake</h3>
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
                <span className="k">Staking</span>
                <span className="v">
                  {amount} {symbol} · Position #{pos.id}
                </span>
              </div>
              <div className="kv">
                <span className="k">Receiving</span>
                <span className="v">
                  {amount} {receipt}
                </span>
              </div>
              <div className="divider" style={{ margin: "12px 0" }} />
              <div className="kv">
                <span className="k">Network fee</span>
                <span className="v">~0.0000034 BTC ($0.32)</span>
              </div>
              <div className="kv">
                <span className="k">Performance fee</span>
                <span className="v">5% on yield only</span>
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: "var(--ink-3)",
                  marginTop: 12,
                  lineHeight: 1.5,
                  padding: 12,
                  background: "var(--bg-2)",
                  borderRadius: 6,
                }}
              >
                Your underlying ve{symbol} stays locked in the vault until
                close. The receipt token is fully tradable.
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
                onClick={handleStake}
              >
                Confirm in wallet <ArrowIcon />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
