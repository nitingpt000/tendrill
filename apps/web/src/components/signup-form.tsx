"use client";

import { useState, type FormEvent } from "react";

type Phase = "idle" | "submitting" | "done";

export function SignupForm(): React.JSX.Element {
  const [email, setEmail] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");

  const onSubmit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (!email.includes("@")) return;
    setPhase("submitting");
    setTimeout(() => {
      setPhase("done");
    }, 900);
  };

  return (
    <form
      onSubmit={onSubmit}
      style={{
        display: "flex",
        gap: 8,
        maxWidth: 460,
        margin: "0 auto",
        width: "100%",
      }}
    >
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email"
        disabled={phase !== "idle"}
        style={{
          flex: 1,
          padding: "14px 16px",
          background: "var(--bg-1)",
          border: "1px solid var(--line)",
          borderRadius: "var(--r-sm)",
          fontSize: 14,
          color: "var(--ink)",
        }}
      />
      <button
        type="submit"
        className="btn btn-primary"
        disabled={phase !== "idle"}
        style={{ paddingLeft: 22, paddingRight: 22 }}
      >
        {phase === "submitting"
          ? "Sending…"
          : phase === "done"
            ? "You're in ✓"
            : "Notify me"}
      </button>
    </form>
  );
}
