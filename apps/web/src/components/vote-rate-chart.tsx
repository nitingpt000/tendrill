const W = 320;
const H = 160;
const PAD = 16;

export function VoteRateChart({
  data,
}: {
  data: readonly number[];
}): React.JSX.Element {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;

  const x = (i: number): number =>
    PAD + (i / (data.length - 1)) * (W - PAD * 2);
  const y = (v: number): number =>
    H - PAD - ((v - min) / range) * (H - PAD * 2);

  const path = data
    .map((v, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(v)}`)
    .join(" ");

  const fillPath =
    `M${x(0)},${H - PAD} L` +
    data.map((v, i) => `${x(i)},${y(v)}`).join(" L") +
    ` L${x(data.length - 1)},${H - PAD} Z`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{ width: "100%", height: 180, display: "block" }}
    >
      {[0.25, 0.5, 0.75].map((p) => (
        <line
          key={p}
          x1={PAD}
          x2={W - PAD}
          y1={PAD + p * (H - PAD * 2)}
          y2={PAD + p * (H - PAD * 2)}
          stroke="var(--line)"
          strokeWidth="1"
          strokeDasharray="2 4"
        />
      ))}
      <path d={fillPath} fill="var(--orange)" opacity="0.15" />
      <path
        d={path}
        fill="none"
        stroke="var(--orange)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {data.map((v, i) => (
        <circle
          key={i}
          cx={x(i)}
          cy={y(v)}
          r={i === data.length - 1 ? 3 : 1.5}
          fill="var(--orange)"
        />
      ))}
    </svg>
  );
}
