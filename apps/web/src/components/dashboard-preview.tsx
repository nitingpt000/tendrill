import { BrandMark } from "./brand-mark";

export function DashboardPreview(): React.JSX.Element {
  return (
    <div
      style={{
        position: "relative",
        perspective: "1400px",
        width: "100%",
        maxWidth: 480,
        marginLeft: "auto",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: "-40px",
          background:
            "radial-gradient(ellipse at 60% 50%, oklch(74% 0.17 52 / 0.22) 0%, transparent 65%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "relative",
          transform: "rotateY(-14deg) rotateX(8deg)",
          transformStyle: "preserve-3d",
          background:
            "linear-gradient(135deg, oklch(22% 0.012 60) 0%, oklch(16% 0.01 60) 100%)",
          border: "1px solid var(--orange-line)",
          borderRadius: "var(--r-lg)",
          padding: 22,
          boxShadow:
            "0 30px 80px oklch(0% 0 0 / 0.55), 0 0 0 1px oklch(74% 0.17 52 / 0.15) inset",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 18,
          }}
        >
          <BrandMark size={20} />
          <div
            style={{
              display: "flex",
              gap: 4,
            }}
          >
            <span style={dotStyle(0.6)} />
            <span style={dotStyle(0.4)} />
            <span style={dotStyle(0.25)} />
          </div>
        </div>

        {/* fake bars */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <FakeBar w={88} accent />
          <FakeBar w={62} />
          <FakeBar w={74} accent />
          <FakeBar w={48} />
          <FakeBar w={66} />
          <FakeBar w={54} accent />
        </div>

        {/* fake legend strip */}
        <div
          style={{
            marginTop: 16,
            display: "flex",
            gap: 6,
            height: 6,
            borderRadius: 999,
            overflow: "hidden",
            background: "oklch(24% 0.01 60)",
          }}
        >
          <span style={{ flex: "0 0 38%", background: "var(--orange)" }} />
          <span style={{ flex: "0 0 26%", background: "var(--orange-2)" }} />
          <span style={{ flex: "0 0 18%", background: "oklch(60% 0.14 50)" }} />
          <span style={{ flex: 1, background: "oklch(40% 0.05 50)" }} />
        </div>
      </div>
    </div>
  );
}

function dotStyle(opacity: number): React.CSSProperties {
  return {
    width: 6,
    height: 6,
    borderRadius: "50%",
    background: "var(--orange)",
    opacity,
  };
}

function FakeBar({
  w,
  accent = false,
}: {
  w: number;
  accent?: boolean;
}): React.JSX.Element {
  return (
    <div
      style={{
        height: 14,
        width: `${w}%`,
        borderRadius: 4,
        background: accent
          ? "linear-gradient(90deg, oklch(74% 0.17 52 / 0.7) 0%, oklch(74% 0.17 52 / 0.18) 100%)"
          : "linear-gradient(90deg, oklch(40% 0.04 60) 0%, oklch(28% 0.012 60) 100%)",
      }}
    />
  );
}
