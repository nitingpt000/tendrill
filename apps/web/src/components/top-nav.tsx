"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "./brand-mark";
import { MOCK } from "@/lib/mock";
import { fmt } from "@/lib/format";

export function TopNav(): React.JSX.Element {
  const pathname = usePathname();
  const epoch = MOCK.epoch;

  const isActive = (match: (p: string) => boolean): string =>
    match(pathname) ? "active" : "";

  return (
    <header className="topnav">
      <Link className="brand" href="/">
        <BrandMark />
        <span>Tendril</span>
      </Link>
      <nav>
        <Link className={isActive((p) => p === "/app")} href="/app">
          Dashboard
        </Link>
        <Link
          className={isActive((p) => p.startsWith("/app/stake"))}
          href="/app/stake/btc"
        >
          Vaults
        </Link>
        <Link
          className={isActive((p) => p.startsWith("/app/bribes"))}
          href="/app/bribes"
        >
          Bribes
        </Link>
        <Link
          className={isActive((p) => p.startsWith("/app/analytics"))}
          href="/app/analytics"
        >
          Analytics
        </Link>
        <Link
          className={isActive((p) => p === "/app/preferences")}
          href="/app/preferences"
        >
          Prefs
        </Link>
        <Link
          className={isActive((p) => p === "/app/governance")}
          href="/app/governance"
        >
          Governance
        </Link>
        <Link className={isActive((p) => p.startsWith("/docs"))} href="/docs">
          Docs
        </Link>
      </nav>
      <div className="right">
        <div
          className="epoch-pill"
          title={`Epoch #${epoch.number} ends in ${epoch.endsIn.d}d ${epoch.endsIn.h}h`}
        >
          <div
            className="ring"
            style={{ "--p": epoch.progress } as React.CSSProperties}
          />
          <span className="mono">EPOCH {epoch.number}</span>
          <span style={{ color: "var(--ink-3)" }}>·</span>
          <span style={{ color: "var(--ink-3)" }}>
            {epoch.endsIn.d}d {epoch.endsIn.h}h
          </span>
        </div>
        <button className="wallet-chip" type="button">
          <span className="avatar" />
          <span className="mono">{fmt.addr(MOCK.user.address)}</span>
        </button>
      </div>
    </header>
  );
}
