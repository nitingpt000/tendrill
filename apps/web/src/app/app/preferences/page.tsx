"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { MOCK } from "@/lib/mock";
import { fmt } from "@/lib/format";
import { CloseIcon, PlusIcon } from "@/components/icons";
import { useToast } from "@/components/toast";

type Row = { pool: string; reason: string };

export default function PreferencesPage(): React.JSX.Element {
  const router = useRouter();
  const { push: toast } = useToast();
  const [excluded, setExcluded] = useState<Row[]>(
    MOCK.preferences.excluded.map((e) => ({ pool: e.pool, reason: e.reason })),
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const remove = (pool: string): void =>
    setExcluded((xs) => xs.filter((x) => x.pool !== pool));
  const updateReason = (pool: string, reason: string): void =>
    setExcluded((xs) => xs.map((x) => (x.pool === pool ? { ...x, reason } : x)));
  const addPool = (pool: string): void => {
    if (excluded.some((x) => x.pool === pool)) return;
    setExcluded((xs) => [...xs, { pool, reason: "" }]);
    setPickerOpen(false);
  };

  const baseAPR = MOCK.preferences.aprWith;
  const newAPR = baseAPR - 0.1 * excluded.length;
  const aprDelta = newAPR - baseAPR;

  const availablePools = useMemo(
    () =>
      MOCK.bribeMarket
        .filter((m) => !excluded.some((x) => x.pool === m.pool))
        .map((m) => m.pool),
    [excluded],
  );

  const save = (): void => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast(
        `Saved ${excluded.length} exclusion${excluded.length === 1 ? "" : "s"}`,
        "success",
      );
      setTimeout(() => router.push("/app"), 800);
    }, 1200);
  };

  return (
    <div
      className="page-enter"
      style={{ maxWidth: 760, margin: "0 auto", padding: "32px 24px 80px" }}
    >
      <div style={{ marginBottom: 28 }}>
        <div className="uppercase-eyebrow" style={{ marginBottom: 6 }}>
          Vote preferences
        </div>
        <h1
          style={{
            margin: 0,
            fontSize: 28,
            fontWeight: 500,
            letterSpacing: "-0.02em",
          }}
        >
          My vote preferences
        </h1>
        <p
          style={{
            margin: "8px 0 0",
            color: "var(--ink-3)",
            fontSize: 14,
            lineHeight: 1.6,
          }}
        >
          Default: Tendril votes optimally on your behalf. You may exclude
          specific gauges from receiving your share.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>Exclusion list</h3>
          <span style={{ fontSize: 11, color: "var(--ink-3)" }}>
            {excluded.length} excluded
          </span>
        </div>
        <div>
          {excluded.length === 0 ? (
            <div
              style={{
                padding: "32px 20px",
                textAlign: "center",
                color: "var(--ink-3)",
                fontSize: 13,
              }}
            >
              No exclusions. Tendril routes your full vote share optimally.
            </div>
          ) : (
            excluded.map((x, i) => (
              <div
                key={x.pool}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1.4fr auto",
                  gap: 12,
                  alignItems: "center",
                  padding: "14px 18px",
                  borderBottom:
                    i < excluded.length - 1 ? "1px solid var(--line)" : 0,
                }}
              >
                <div style={{ color: "var(--ink)", fontWeight: 500 }}>
                  {x.pool}
                </div>
                <input
                  value={x.reason}
                  onChange={(e) => updateReason(x.pool, e.target.value)}
                  placeholder="Reason (optional)"
                  style={{
                    padding: "6px 10px",
                    background: "var(--bg-2)",
                    border: "1px solid var(--line)",
                    borderRadius: "var(--r-sm)",
                    fontSize: 12,
                  }}
                />
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => remove(x.pool)}
                  aria-label={`Remove ${x.pool}`}
                >
                  <CloseIcon />
                </button>
              </div>
            ))
          )}
          <div
            style={{
              padding: "14px 18px",
              borderTop: excluded.length > 0 ? "1px solid var(--line)" : 0,
              position: "relative",
            }}
          >
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setPickerOpen(!pickerOpen)}
            >
              <PlusIcon /> Add gauge
            </button>
            {pickerOpen && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 4px)",
                  left: 18,
                  background: "var(--bg-2)",
                  border: "1px solid var(--line)",
                  borderRadius: "var(--r-sm)",
                  zIndex: 10,
                  overflow: "hidden",
                  minWidth: 220,
                  maxHeight: 260,
                  overflowY: "auto",
                }}
              >
                {availablePools.length === 0 ? (
                  <div
                    style={{
                      padding: 12,
                      fontSize: 12,
                      color: "var(--ink-3)",
                    }}
                  >
                    All gauges already excluded.
                  </div>
                ) : (
                  availablePools.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => addPool(p)}
                      style={{
                        width: "100%",
                        textAlign: "left",
                        padding: "10px 14px",
                        fontSize: 13,
                        borderBottom: "1px solid var(--line)",
                        color: "var(--ink-2)",
                      }}
                    >
                      {p}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-body" style={{ padding: 20 }}>
          <div className="kv">
            <span className="k">Estimated APR with no exclusions</span>
            <span className="v">{fmt.pct(baseAPR)}</span>
          </div>
          <div className="kv">
            <span className="k">Estimated APR with current exclusions</span>
            <span className="v">{fmt.pct(newAPR)}</span>
          </div>
          <div className="kv">
            <span className="k">Impact</span>
            <span
              className="v"
              style={{
                color: aprDelta >= 0 ? "var(--green)" : "var(--red)",
              }}
            >
              {aprDelta >= 0 ? "+" : ""}
              {aprDelta.toFixed(2)}%
            </span>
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
            Computed by running the solver with vs without your exclusions.
            Reasons are off-chain (signed metadata, never required).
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
          disabled={saving}
          onClick={save}
        >
          {saving ? "Saving…" : "Save (1 tx)"}
        </button>
      </div>
    </div>
  );
}
