import Link from "next/link";
import { LandingNav } from "@/components/landing-nav";
import { ArrowIcon } from "@/components/icons";

export default function NotFound(): React.JSX.Element {
  return (
    <>
      <LandingNav />
      <div
        className="page-enter"
        style={{
          maxWidth: 720,
          margin: "120px auto 0",
          padding: "0 24px",
          textAlign: "center",
        }}
      >
        <div
          aria-hidden
          style={{
            margin: "0 auto 28px",
            width: 120,
            height: 120,
            borderRadius: "50%",
            background:
              "radial-gradient(circle at 50% 40%, var(--orange-soft) 0%, transparent 70%)",
            border: "1px solid var(--orange-line)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--orange)",
            fontFamily: "var(--font-mono)",
            fontSize: 32,
            fontWeight: 500,
          }}
        >
          404
        </div>
        <h1
          style={{
            margin: 0,
            fontSize: 32,
            fontWeight: 500,
            letterSpacing: "-0.02em",
          }}
        >
          This page doesn&apos;t exist or isn&apos;t ready yet.
        </h1>
        <p
          style={{
            margin: "12px auto 28px",
            maxWidth: 480,
            color: "var(--ink-3)",
            fontSize: 14,
            lineHeight: 1.55,
          }}
        >
          Check the URL or head back to the dashboard. If you think something
          should be here, ping us in Discord.
        </p>
        <div
          style={{
            display: "flex",
            gap: 8,
            justifyContent: "center",
          }}
        >
          <Link className="btn btn-primary" href="/app">
            Back to dashboard <ArrowIcon />
          </Link>
          <Link className="btn btn-secondary" href="/">
            Landing
          </Link>
        </div>
      </div>
    </>
  );
}
