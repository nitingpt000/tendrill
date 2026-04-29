"use client";

import Link from "next/link";
import { BrandMark } from "./brand-mark";
import { ExternalIcon } from "./icons";
import { MOCK } from "@/lib/mock";

export function LandingNav(): React.JSX.Element {
  return (
    <header
      className="topnav"
      style={{ borderBottom: 0, background: "transparent" }}
    >
      <Link className="brand" href="/">
        <BrandMark />
        <span>Tendril</span>
      </Link>

      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          padding: "5px 12px",
          background: "var(--bg-1)",
          border: "1px solid var(--line)",
          borderRadius: 999,
          fontSize: 12,
          color: "var(--ink-2)",
          marginLeft: 4,
        }}
      >
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "var(--orange)",
            boxShadow: "0 0 0 3px oklch(74% 0.17 52 / 0.18)",
          }}
        />
        <span style={{ color: "var(--ink)", fontWeight: 500 }}>Live</span>
        <span style={{ color: "var(--ink-4)" }}>·</span>
        <span className="mono" style={{ color: "var(--ink-3)" }}>
          Epoch #{MOCK.epoch.number}
        </span>
      </span>

      <nav style={{ marginLeft: "auto" }}>
        <Link href="/app/stake/btc">Vaults</Link>
        <Link href="/app/bribes">Bribes</Link>
        <Link href="/app/analytics">Analytics</Link>
        <Link href="/docs">Docs</Link>
      </nav>
      <div style={{ marginLeft: 12 }}>
        <Link className="btn btn-primary btn-sm" href="/app">
          Open app <ExternalIcon />
        </Link>
      </div>
    </header>
  );
}
