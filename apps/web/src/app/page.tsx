import { Fragment } from "react";
import Link from "next/link";
import { LandingNav } from "@/components/landing-nav";
import { BrandMark } from "@/components/brand-mark";
import { BitcoinOrbital } from "@/components/bitcoin-orbital";
import { DashboardPreview } from "@/components/dashboard-preview";
import { SignupForm } from "@/components/signup-form";
import {
  ArrowIcon,
  BoltIcon,
  ChartIcon,
  DiscordIcon,
  GiftIcon,
  GithubIcon,
  LockIcon,
  MezoMarkIcon,
  ShieldIcon,
  SlidersIcon,
  TwitterIcon,
} from "@/components/icons";

const PILLARS = [
  {
    icon: <LockIcon style={{ color: "var(--orange)" }} />,
    title: "Stake",
    body: "Lock your veBTC or veMEZO to gain voting power.",
  },
  {
    icon: <ChartIcon style={{ color: "var(--orange)" }} />,
    title: "Vote",
    body: "Direct emissions, bribes, and fees to the pools you believe in.",
  },
  {
    icon: <BoltIcon style={{ color: "var(--orange)" }} />,
    title: "Earn",
    body: "Protocols compete for your vote. You earn more as they grow.",
  },
  {
    icon: <GiftIcon style={{ color: "var(--orange)" }} />,
    title: "Claim",
    body: "Claim BTC, fees, and bribes from your share of the rewards.",
  },
] as const;

const VALUES = [
  {
    icon: <ShieldIcon style={{ color: "var(--orange)" }} />,
    title: "Real yield, real sources",
    body: "Emissions, bribes, and fees — aligned through transparent voting.",
  },
  {
    icon: <SlidersIcon style={{ color: "var(--orange)" }} />,
    title: "Aligned incentives",
    body: "The more you contribute, the more you earn.",
  },
  {
    icon: <ShieldIcon style={{ color: "var(--orange)" }} />,
    title: "Secure & transparent",
    body: "Built on Bitcoin. Governed by the community.",
  },
] as const;

const STEPS = [
  {
    n: "1",
    title: "Stake",
    body: "Lock your veBTC or veMEZO in the Tendril vaults.",
  },
  {
    n: "2",
    title: "Vote",
    body: "Choose where emissions, bribes, and fees go.",
  },
  {
    n: "3",
    title: "Earn",
    body: "Protocols grow. You earn with them.",
  },
  {
    n: "4",
    title: "Claim",
    body: "Withdraw your rewards from the vault anytime.",
  },
] as const;

export default function LandingPage(): React.JSX.Element {
  return (
    <>
      <LandingNav />

      {/* HERO */}
      <section
        style={{
          maxWidth: 1240,
          margin: "0 auto",
          padding: "60px 24px 100px",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
            gap: 32,
            alignItems: "center",
          }}
        >
          <div style={{ position: "relative", zIndex: 1 }}>
            <h1
              style={{
                fontSize: 68,
                fontWeight: 500,
                letterSpacing: "-0.035em",
                lineHeight: 1.05,
                margin: "0 0 24px",
                textWrap: "balance",
              }}
            >
              Bitcoin governance,
              <br />
              <span style={{ color: "var(--orange)" }}>finally productive.</span>
            </h1>
            <p
              style={{
                fontSize: 17,
                color: "var(--ink-2)",
                lineHeight: 1.55,
                maxWidth: 520,
                margin: "0 0 32px",
              }}
            >
              Stake veBTC and veMEZO. Earn yield from real activity — emissions,
              bribes, and fees — all paid in BTC.
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link className="btn btn-primary btn-lg" href="/app/stake/btc">
                Stake now
              </Link>
              <Link className="btn btn-secondary btn-lg" href="/app/bribes/create">
                Post a bribe <ArrowIcon />
              </Link>
            </div>
            <div
              style={{
                marginTop: 32,
                display: "flex",
                gap: 22,
                flexWrap: "wrap",
                color: "var(--ink-3)",
                fontSize: 12,
              }}
            >
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <MezoMarkIcon style={{ color: "var(--orange)" }} />
                Built on Mezo
              </span>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <ShieldIcon style={{ color: "var(--orange)" }} />
                Secured by Bitcoin
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
            }}
          >
            <BitcoinOrbital />
          </div>
        </div>
      </section>

      {/* PILLARS — Built for Bitcoin alignment */}
      <section
        style={{
          maxWidth: 1240,
          margin: "0 auto",
          padding: "40px 24px 80px",
        }}
      >
        <h2
          style={{
            margin: "0 0 32px",
            fontSize: 32,
            fontWeight: 500,
            letterSpacing: "-0.025em",
          }}
        >
          Built for <span style={{ color: "var(--orange)" }}>Bitcoin</span>{" "}
          alignment.
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 14,
          }}
        >
          {PILLARS.map((p) => (
            <div
              key={p.title}
              style={{
                background: "var(--bg-1)",
                border: "1px solid var(--line)",
                borderRadius: "var(--r-lg)",
                padding: "24px 22px",
                minHeight: 200,
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: "var(--orange-soft)",
                  border: "1px solid var(--orange-line)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 24,
                }}
              >
                {p.icon}
              </div>
              <h3
                style={{
                  margin: "0 0 8px",
                  fontSize: 16,
                  fontWeight: 500,
                  color: "var(--ink)",
                }}
              >
                {p.title}
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: 13,
                  color: "var(--ink-3)",
                  lineHeight: 1.55,
                }}
              >
                {p.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* VALUES — Designed for what matters */}
      <section
        style={{
          maxWidth: 1240,
          margin: "0 auto",
          padding: "40px 24px 80px",
        }}
      >
        <div
          style={{
            background: "var(--bg-1)",
            border: "1px solid var(--line)",
            borderRadius: "var(--r-lg)",
            padding: "48px 44px",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 48,
            alignItems: "center",
          }}
        >
          <div>
            <h2
              style={{
                margin: "0 0 32px",
                fontSize: 30,
                fontWeight: 500,
                letterSpacing: "-0.02em",
              }}
            >
              Designed for what matters.
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              {VALUES.map((v) => (
                <div
                  key={v.title}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "auto 1fr",
                    gap: 16,
                    alignItems: "start",
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 8,
                      background: "var(--orange-soft)",
                      border: "1px solid var(--orange-line)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flex: "none",
                    }}
                  >
                    {v.icon}
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 500,
                        color: "var(--ink)",
                        marginBottom: 4,
                      }}
                    >
                      {v.title}
                    </div>
                    <div
                      style={{
                        fontSize: 13,
                        color: "var(--ink-3)",
                        lineHeight: 1.55,
                      }}
                    >
                      {v.body}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <DashboardPreview />
          </div>
        </div>
      </section>

      {/* STEPS — Get started in minutes */}
      <section
        style={{
          maxWidth: 1240,
          margin: "0 auto",
          padding: "40px 24px 80px",
        }}
      >
        <h2
          style={{
            margin: "0 0 32px",
            fontSize: 30,
            fontWeight: 500,
            letterSpacing: "-0.02em",
          }}
        >
          Get started in minutes.
        </h2>
        <div
          style={{
            background: "var(--bg-1)",
            border: "1px solid var(--line)",
            borderRadius: "var(--r-lg)",
            padding: "30px 24px",
            display: "grid",
            gridTemplateColumns: "1fr auto 1fr auto 1fr auto 1fr",
            gap: 18,
            alignItems: "center",
          }}
        >
          {STEPS.map((s, i) => (
            <Fragment key={s.n}>
              <div style={{ display: "flex", gap: 14, alignItems: "start" }}>
                <span
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    background: "var(--bg-3)",
                    border: "1px solid var(--line-2)",
                    color: "var(--ink-2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flex: "none",
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                  className="mono"
                >
                  {s.n}
                </span>
                <div>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 500,
                      color: "var(--ink)",
                      marginBottom: 4,
                    }}
                  >
                    {s.title}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: "var(--ink-3)",
                      lineHeight: 1.5,
                    }}
                  >
                    {s.body}
                  </div>
                </div>
              </div>
              {i < STEPS.length - 1 && (
                <ArrowIcon style={{ color: "var(--ink-4)" }} />
              )}
            </Fragment>
          ))}
        </div>
      </section>

      {/* SIGNUP */}
      <section
        style={{
          maxWidth: 720,
          margin: "0 auto",
          padding: "40px 24px 100px",
          textAlign: "center",
        }}
      >
        <div
          className="uppercase-eyebrow"
          style={{ color: "var(--orange)", marginBottom: 14 }}
        >
          Early days
        </div>
        <h2
          style={{
            margin: "0 0 12px",
            fontSize: 32,
            fontWeight: 500,
            letterSpacing: "-0.02em",
          }}
        >
          Join the early community.
        </h2>
        <p
          style={{
            margin: "0 auto 28px",
            color: "var(--ink-3)",
            fontSize: 14,
            lineHeight: 1.6,
            maxWidth: 480,
          }}
        >
          We&apos;re just getting started. Join the community and help shape
          Bitcoin&apos;s productive future.
        </p>
        <SignupForm />
      </section>

      {/* FOOTER */}
      <footer
        style={{
          borderTop: "1px solid var(--line)",
          padding: "32px 24px 24px",
        }}
      >
        <div
          style={{
            maxWidth: 1240,
            margin: "0 auto",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 16,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 24,
              color: "var(--ink-3)",
              fontSize: 12,
            }}
          >
            <span
              style={{ display: "flex", alignItems: "center", gap: 8 }}
            >
              <BrandMark size={18} />
              <span style={{ color: "var(--ink)", fontWeight: 500 }}>
                Tendril
              </span>
            </span>
            <span
              style={{ display: "flex", alignItems: "center", gap: 6 }}
            >
              <MezoMarkIcon style={{ color: "var(--ink-4)" }} />
              Built on Mezo
            </span>
            <span
              style={{ display: "flex", alignItems: "center", gap: 6 }}
            >
              <ShieldIcon style={{ color: "var(--ink-4)" }} />
              Secured by Bitcoin
            </span>
          </div>

          <div
            style={{
              display: "flex",
              gap: 18,
              alignItems: "center",
              fontSize: 13,
              color: "var(--ink-3)",
            }}
          >
            <a
              href="#"
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <TwitterIcon /> Twitter
            </a>
            <a
              href="#"
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <DiscordIcon /> Discord
            </a>
            <a
              href="#"
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <GithubIcon /> GitHub
            </a>
            <Link href="/docs">Docs</Link>
          </div>
        </div>
        <div
          style={{
            maxWidth: 1240,
            margin: "32px auto 0",
            paddingTop: 20,
            borderTop: "1px solid var(--line)",
            display: "flex",
            justifyContent: "space-between",
            color: "var(--ink-4)",
            fontSize: 11,
          }}
        >
          <span>© 2026 Tendril. All rights reserved.</span>
          <span style={{ display: "flex", gap: 18 }}>
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
          </span>
        </div>
      </footer>
    </>
  );
}
