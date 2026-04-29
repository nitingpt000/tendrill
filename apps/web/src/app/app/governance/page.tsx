import { MOCK, type Proposal } from "@/lib/mock";
import { fmt } from "@/lib/format";
import { ExternalIcon } from "@/components/icons";

export default function GovernancePage(): React.JSX.Element {
  const m = MOCK.multisig;
  const p = m.parameters;

  return (
    <div
      className="page-enter"
      style={{ maxWidth: 1180, margin: "0 auto", padding: "32px 24px 80px" }}
    >
      <div style={{ marginBottom: 28 }}>
        <div className="uppercase-eyebrow" style={{ marginBottom: 6 }}>
          Governance
        </div>
        <h1
          style={{
            margin: 0,
            fontSize: 28,
            fontWeight: 500,
            letterSpacing: "-0.02em",
          }}
        >
          Multisig &amp; protocol parameters
        </h1>
        <p
          style={{
            margin: "8px 0 0",
            color: "var(--ink-3)",
            fontSize: 14,
          }}
        >
          Read-only view. Actions are signed in the Safe UI.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.1fr 1fr",
          gap: 16,
          marginBottom: 16,
        }}
      >
        {/* Multisig members */}
        <div className="card">
          <div className="card-head">
            <h3>Multisig members</h3>
            <span
              className="mono"
              style={{ fontSize: 12, color: "var(--ink-2)" }}
            >
              {m.threshold} / {m.members.length} required
            </span>
          </div>
          <table>
            <thead>
              <tr>
                <th style={{ paddingLeft: 18 }}>Name</th>
                <th>Address</th>
                <th style={{ paddingRight: 18 }} />
              </tr>
            </thead>
            <tbody>
              {m.members.map((mem) => (
                <tr key={mem.address}>
                  <td style={{ paddingLeft: 18, color: "var(--ink)" }}>
                    {mem.name}
                  </td>
                  <td className="mono">{mem.address}</td>
                  <td
                    style={{
                      paddingRight: 18,
                      textAlign: "right",
                      color: "var(--ink-3)",
                    }}
                  >
                    <a href="#" style={{ color: "var(--ink-3)" }}>
                      <ExternalIcon />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Treasury */}
        <div className="card">
          <div className="card-head">
            <h3>Treasury</h3>
            <span style={{ fontSize: 11, color: "var(--ink-3)" }}>
              USD-valued
            </span>
          </div>
          <div style={{ padding: 24 }}>
            <div className="uppercase-eyebrow" style={{ marginBottom: 8 }}>
              Total holdings
            </div>
            <div
              className="mono"
              style={{
                fontSize: 36,
                fontWeight: 500,
                letterSpacing: "-0.02em",
                color: "var(--orange)",
              }}
            >
              {fmt.usdShort(m.treasury)}
            </div>
            <div
              style={{
                marginTop: 16,
                padding: 12,
                background: "var(--bg-2)",
                borderRadius: 6,
                fontSize: 12,
                color: "var(--ink-3)",
                lineHeight: 1.55,
              }}
            >
              Funded by the bribe protocol fee. Withdrawals require a multisig
              proposal and timelock.
            </div>
          </div>
        </div>
      </div>

      {/* Active proposals */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>Active proposals</h3>
          <span style={{ fontSize: 11, color: "var(--ink-3)" }}>
            {m.activeProposals.length} pending
          </span>
        </div>
        <ProposalsTable rows={m.activeProposals} threshold={m.threshold} />
      </div>

      {/* Past proposals */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>Past proposals</h3>
        </div>
        <ProposalsTable
          rows={m.pastProposals}
          threshold={m.threshold}
          showStatus
        />
      </div>

      {/* Current parameters */}
      <div className="card">
        <div className="card-head">
          <h3>Current parameters</h3>
          <span style={{ fontSize: 11, color: "var(--ink-3)" }}>
            Live on-chain values
          </span>
        </div>
        <div style={{ padding: 20 }}>
          <div className="kv">
            <span className="k">Bribe protocol fee</span>
            <span className="v">{fmt.pct(p.bribeProtocolFee * 100)}</span>
          </div>
          <div className="kv">
            <span className="k">Performance fee</span>
            <span className="v">{fmt.pct(p.performanceFee * 100)}</span>
          </div>
          <div className="kv">
            <span className="k">Deposit cap (BTC)</span>
            <span className="v">{p.depositCapBtc} BTC</span>
          </div>
          <div className="kv">
            <span className="k">Deposit cap (MEZO)</span>
            <span className="v">{p.depositCapMezo.toLocaleString()} MEZO</span>
          </div>
          <div className="kv">
            <span className="k">Whitelisted bribe tokens</span>
            <span className="v">{p.whitelistedTokens.join(", ")}</span>
          </div>
          <div className="kv">
            <span className="k">Whitelisted gauges</span>
            <span className="v">{p.whitelistedGauges}</span>
          </div>
          <div className="kv">
            <span className="k">Keeper</span>
            <span className="v">{p.keeper}</span>
          </div>
          <div className="kv">
            <span className="k">Solver hash</span>
            <span className="v">{p.solverHash}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProposalsTable({
  rows,
  threshold,
  showStatus = false,
}: {
  rows: readonly Proposal[];
  threshold: number;
  showStatus?: boolean;
}): React.JSX.Element {
  return (
    <table>
      <thead>
        <tr>
          <th style={{ paddingLeft: 18 }}>ID</th>
          <th>Summary</th>
          <th>Target</th>
          <th className="num">Signatures</th>
          <th className="num" style={{ paddingRight: 18 }}>
            {showStatus ? "Status" : "Time left"}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id}>
            <td className="mono" style={{ paddingLeft: 18 }}>
              {r.id}
            </td>
            <td style={{ color: "var(--ink)" }}>{r.summary}</td>
            <td className="mono" style={{ fontSize: 12 }}>
              {r.target}
            </td>
            <td className="num">
              {r.signatures} / {threshold}
            </td>
            <td className="num" style={{ paddingRight: 18 }}>
              {showStatus && r.status ? (
                <StatusPill status={r.status} />
              ) : (
                r.timeRemaining
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function StatusPill({
  status,
}: {
  status: "executed" | "rejected" | "expired";
}): React.JSX.Element {
  const palette = {
    executed: { bg: "var(--green-soft)", fg: "var(--green)" },
    rejected: { bg: "oklch(68% 0.18 25 / 0.14)", fg: "var(--red)" },
    expired: { bg: "var(--bg-3)", fg: "var(--ink-3)" },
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
        textTransform: "capitalize",
      }}
    >
      {status}
    </span>
  );
}
