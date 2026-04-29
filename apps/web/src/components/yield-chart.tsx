import type { YieldEpoch } from "@/lib/mock";

const W = 600;
const H = 200;
const PAD = 24;

type StackKey = "em" | "br" | "fe";

const COLORS: Record<StackKey, string> = {
  em: "var(--orange)",
  br: "var(--blue)",
  fe: "var(--green)",
};

export function YieldChart({
  data,
}: {
  data: readonly YieldEpoch[];
}): React.JSX.Element {
  const max = Math.max(...data.map((d) => d.em + d.br + d.fe));
  const x = (i: number): number =>
    PAD + (i / (data.length - 1)) * (W - PAD * 2);
  const y = (v: number): number => H - PAD - (v / max) * (H - PAD * 2);

  const path = (key: StackKey, prevKeys: readonly StackKey[]): string => {
    const top = data.map((d, i): [number, number] => {
      const stack = prevKeys.reduce((s, k) => s + d[k], 0) + d[key];
      return [x(i), y(stack)];
    });
    const bot = data
      .map((d, i): [number, number] => {
        const stack = prevKeys.reduce((s, k) => s + d[k], 0);
        return [x(i), y(stack)];
      })
      .reverse();
    return (
      "M" +
      top
        .concat(bot)
        .map((p) => p.join(","))
        .join(" L") +
      " Z"
    );
  };

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{ width: "100%", height: 220, display: "block" }}
    >
      {[0.25, 0.5, 0.75, 1].map((p) => (
        <line
          key={p}
          x1={PAD}
          x2={W - PAD}
          y1={y(max * p)}
          y2={y(max * p)}
          stroke="var(--line)"
          strokeWidth="1"
          strokeDasharray="2 4"
        />
      ))}
      <path d={path("em", [])} fill={COLORS.em} opacity="0.85" />
      <path d={path("br", ["em"])} fill={COLORS.br} opacity="0.85" />
      <path d={path("fe", ["em", "br"])} fill={COLORS.fe} opacity="0.85" />
      {data.map((d, i) =>
        i % 2 === 0 ? (
          <text
            key={d.epoch}
            x={x(i)}
            y={H - 6}
            fontSize="9"
            textAnchor="middle"
            fill="var(--ink-4)"
            fontFamily="var(--font-mono)"
          >
            #{d.epoch}
          </text>
        ) : null,
      )}
    </svg>
  );
}
