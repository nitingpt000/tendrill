import Link from "next/link";
import { LandingNav } from "@/components/landing-nav";
import { ArrowIcon } from "@/components/icons";

type Section = {
  id: string;
  title: string;
  body: React.ReactNode;
};

const SECTIONS: readonly Section[] = [
  {
    id: "getting-started",
    title: "Getting Started",
    body: (
      <>
        <p>
          Tendril is a yield aggregator on Mezo that maximizes returns for
          holders of veBTC and veMEZO governance tokens. You stake your
          governance position into a vault, Tendril&apos;s solver routes the
          combined vote weight to the highest-yielding gauges every epoch, and
          rewards (emissions + bribes + trading fees) accrue to your receipt
          token in BTC and MUSD.
        </p>
        <p>
          The protocol exists because veBTC and veMEZO are otherwise locked,
          governance-only assets. Tendril makes that vote weight productive
          without sacrificing transparency: every solver run is public,
          IPFS-pinned, and verifiable.
        </p>
      </>
    ),
  },
  {
    id: "vaults",
    title: "How Vaults Work",
    body: (
      <>
        <p>
          Each vault accepts a single underlying — veBTC or veMEZO — and mints
          an ERC-20 receipt token (tBTC-V or tMEZO-V) at 1:1. The receipt is
          fully tradable on Mezo DEXes; selling it transfers your claim on
          future yield and any unclaimed merkle distributions to the new
          holder.
        </p>
        <p>
          Yield comes from three sources: MEZO emissions to the gauges
          Tendril votes on, bribes paid by other protocols, and a share of
          trading fees from the underlying pools. All three are consolidated
          into BTC at distribution time. A 5% performance fee is taken on
          yield only, never on principal.
        </p>
      </>
    ),
  },
  {
    id: "bribes",
    title: "How Bribes Work",
    body: (
      <>
        <p>
          Any protocol can deposit a bribe denominated in MUSD, MEZO, or BTC
          on a specific gauge for a specific number of epochs. At each epoch
          close, Tendril&apos;s solver evaluates every active bribe by
          marginal MUSD-per-vote and routes the protocol&apos;s combined vote
          weight to maximize total fee + bribe yield for stakers.
        </p>
        <p>
          A 12% protocol fee funds the Tendril treasury; the remaining 88%
          goes to vault depositors as part of distribution. Unmatched portions
          (gauges that received zero Tendril votes) auto-refund to the
          briber&apos;s wallet at epoch close.
        </p>
      </>
    ),
  },
  {
    id: "solver",
    title: "The Solver",
    body: (
      <>
        <p>
          The solver is a public optimization that, given the current set of
          active bribes and Tendril&apos;s vote weight, allocates votes
          across gauges to maximize total expected yield for stakers. It runs
          once per epoch, off-chain, deterministically. Inputs and outputs
          are pinned to IPFS and committed on-chain via merkle root.
        </p>
        <p>
          Every closed epoch in Analytics &rarr; Epoch History exposes a
          &ldquo;Verify&rdquo; button that re-runs the published solver
          locally with the published inputs and confirms the on-chain
          commitment matches.
        </p>
      </>
    ),
  },
  {
    id: "transparency",
    title: "Transparency &amp; Audits",
    body: (
      <>
        <p>
          Audits are in progress. The latest report will be published here on
          completion. Source is on GitHub; contracts are immutable except for
          parameters guarded by the governance multisig with a 48-hour
          timelock.
        </p>
      </>
    ),
  },
  {
    id: "api",
    title: "API Reference",
    body: (
      <>
        <p>
          Tendril&apos;s data layer is indexed by Goldsky and exposed as a
          GraphQL endpoint at{" "}
          <span className="mono" style={{ color: "var(--ink-2)" }}>
            api.tendril.xyz/graphql
          </span>
          . Schema and example queries: see GitHub.
        </p>
      </>
    ),
  },
  {
    id: "contracts",
    title: "Smart Contracts",
    body: (
      <>
        <p>Deployed addresses on Mezo mainnet and testnet are listed below.</p>
        <ul style={{ marginTop: 8, paddingLeft: 18, color: "var(--ink-2)" }}>
          <li>
            BTC vault &mdash;{" "}
            <span className="mono" style={{ color: "var(--ink-2)" }}>
              0xVault…BTC
            </span>
          </li>
          <li>
            MEZO vault &mdash;{" "}
            <span className="mono" style={{ color: "var(--ink-2)" }}>
              0xVault…MEZO
            </span>
          </li>
          <li>
            Bribe market &mdash;{" "}
            <span className="mono" style={{ color: "var(--ink-2)" }}>
              0xBribe…0001
            </span>
          </li>
          <li>
            Distributor &mdash;{" "}
            <span className="mono" style={{ color: "var(--ink-2)" }}>
              0xDist…0042
            </span>
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "faq",
    title: "FAQ",
    body: (
      <>
        <p>
          <b>How do I exit early?</b> Sell your tBTC-V or tMEZO-V on a Mezo
          DEX. The receipt is fully tradable.
        </p>
        <p>
          <b>What happens to my underlying lock?</b> It stays escrowed in the
          vault for the duration of its term.
        </p>
        <p>
          <b>How are fees set?</b> Performance fee 5%, bribe protocol fee
          12%. Both are governance parameters subject to multisig + timelock.
        </p>
      </>
    ),
  },
  {
    id: "glossary",
    title: "Glossary",
    body: (
      <>
        <p>
          <b>Epoch</b> &mdash; a 7-day voting period. Vote weights, bribes,
          and distributions are settled at each epoch close.
        </p>
        <p>
          <b>Gauge</b> &mdash; a Mezo pool eligible to receive emissions
          based on vote weight.
        </p>
        <p>
          <b>Bribe</b> &mdash; an incentive deposited by a third party to
          direct vote weight to a specific gauge.
        </p>
      </>
    ),
  },
];

export default function DocsPage(): React.JSX.Element {
  return (
    <>
      <LandingNav />
      <div
        className="page-enter"
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          padding: "48px 24px 80px",
          display: "grid",
          gridTemplateColumns: "220px 1fr",
          gap: 48,
        }}
      >
        <aside style={{ position: "sticky", top: 80, alignSelf: "start" }}>
          <div className="uppercase-eyebrow" style={{ marginBottom: 14 }}>
            Docs
          </div>
          <nav
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
              fontSize: 13,
            }}
          >
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                style={{
                  padding: "6px 10px",
                  borderRadius: "var(--r-sm)",
                  color: "var(--ink-3)",
                }}
              >
                {s.title}
              </a>
            ))}
          </nav>
          <div className="divider" style={{ margin: "16px 0" }} />
          <Link
            href="/app"
            style={{
              fontSize: 12,
              color: "var(--ink-3)",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            Open app <ArrowIcon style={{ verticalAlign: -2 }} />
          </Link>
        </aside>

        <main>
          <div style={{ marginBottom: 40 }}>
            <h1
              style={{
                margin: 0,
                fontSize: 40,
                fontWeight: 500,
                letterSpacing: "-0.025em",
              }}
            >
              Tendril docs
            </h1>
            <p
              style={{
                margin: "10px 0 0",
                color: "var(--ink-3)",
                fontSize: 15,
                maxWidth: 620,
                lineHeight: 1.55,
              }}
            >
              Everything you need to understand the protocol, from a 30-second
              pitch to the full solver internals.
            </p>
          </div>

          {SECTIONS.map((s) => (
            <section
              key={s.id}
              id={s.id}
              style={{
                marginBottom: 48,
                scrollMarginTop: 80,
              }}
            >
              <h2
                style={{
                  margin: "0 0 12px",
                  fontSize: 22,
                  fontWeight: 500,
                  letterSpacing: "-0.015em",
                }}
              >
                {s.title}
              </h2>
              <div
                style={{
                  color: "var(--ink-2)",
                  fontSize: 14,
                  lineHeight: 1.65,
                }}
              >
                {s.body}
              </div>
            </section>
          ))}
        </main>
      </div>
    </>
  );
}
