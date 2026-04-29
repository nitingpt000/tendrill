type Row = { epoch: number; btc: number; mezo: number };

const W = 720;
const H = 220;
const PAD = 24;

export function TvlHistoryChart({
  data,
}: {
  data: readonly Row[];
}): React.JSX.Element {
  const max = Math.max(...data.map((d) => d.btc + d.mezo));

  const x = (i: number): number =>
    PAD + (i / (data.length - 1)) * (W - PAD * 2);
  const y = (v: number): number => H - PAD - (v / max) * (H - PAD * 2);

  const stackPath = (
    layer: "btc" | "mezo",
    bottomLayer: "btc" | null,
  ): string => {
    const top = data.map((d, i): [number, number] => {
      const stack = (bottomLayer ? d[bottomLayer] : 0) + d[layer];
      return [x(i), y(stack)];
    });
    const bot = data
      .map((d, i): [number, number] => [
        x(i),
        y(bottomLayer ? d[bottomLayer] : 0),
      ])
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
      style={{ width: "100%", height: 240, display: "block" }}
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
      <path d={stackPath("btc", null)} fill="var(--orange)" opacity="0.85" />
      <path d={stackPath("mezo", "btc")} fill="var(--green)" opacity="0.85" />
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
