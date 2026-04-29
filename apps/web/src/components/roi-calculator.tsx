"use client";

import { useState } from "react";
import { fmt } from "@/lib/format";

export function ROICalculator({
  currentRate,
}: {
  currentRate: number;
}): React.JSX.Element {
  const [spend, setSpend] = useState(5000);
  const [token, setToken] = useState<"MUSD" | "MEZO" | "BTC">("MUSD");

  const extraVotes = Math.round(spend / currentRate);
  const extraEmissions = spend * 0.368;
  const tvlImpact = spend * 24;
  const breakEven = (spend / (extraEmissions * 0.7)).toFixed(1);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1.4fr",
        gap: 24,
        alignItems: "start",
      }}
    >
      <div>
        <div className="uppercase-eyebrow" style={{ marginBottom: 10 }}>
          I spend
        </div>
        <div
          style={{
            display: "flex",
            background: "var(--bg-2)",
            border: "1px solid var(--line)",
            borderRadius: "var(--r-sm)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "12px 14px",
              color: "var(--ink-3)",
              borderRight: "1px solid var(--line)",
            }}
          >
            $
          </div>
          <input
            type="number"
            value={spend}
            min={0}
            onChange={(e) => setSpend(Number(e.target.value) || 0)}
            className="mono"
            style={{
              flex: 1,
              padding: "12px 14px",
              fontSize: 18,
              fontWeight: 500,
            }}
          />
          <select
            value={token}
            onChange={(e) =>
              setToken(e.target.value as "MUSD" | "MEZO" | "BTC")
            }
            className="mono"
            style={{
              background: "var(--bg-2)",
              padding: "12px 14px",
              fontSize: 13,
              borderLeft: "1px solid var(--line)",
              cursor: "pointer",
              color: "var(--ink)",
            }}
          >
            <option value="MUSD">MUSD</option>
            <option value="MEZO">MEZO</option>
            <option value="BTC">BTC</option>
          </select>
        </div>
        <div
          style={{
            fontSize: 11,
            color: "var(--ink-4)",
            marginTop: 10,
            lineHeight: 1.55,
          }}
        >
          Marginal estimate. Real rate depends on competing bribes at epoch
          close.
        </div>
      </div>

      <div>
        <div className="kv">
          <span className="k">Estimated extra votes</span>
          <span className="v">+{extraVotes.toLocaleString()}</span>
        </div>
        <div className="kv">
          <span className="k">Estimated emissions / week</span>
          <span className="v">+{fmt.usd(extraEmissions)}</span>
        </div>
        <div className="kv">
          <span className="k">Estimated TVL impact</span>
          <span className="v">
            +{fmt.usdShort(tvlImpact)}{" "}
            <span style={{ fontSize: 10, color: "var(--ink-4)" }}>
              low confidence
            </span>
          </span>
        </div>
        <div className="kv">
          <span className="k">Break-even</span>
          <span className="v">~{breakEven} epochs</span>
        </div>
      </div>
    </div>
  );
}
