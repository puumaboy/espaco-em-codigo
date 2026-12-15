import React from "react";

export const C = {
  navy: "#0e1a3a", navy2: "#1b2f63", teal: "#1d6a78", teal2: "#2c8f93", orange: "#f2893a", cream: "#f4e4c1",
  skin: "#f2b99d", skin2: "#c98b66", hair: "#b8834d", hairD: "#6b4423", g1: "#2f7f4b", g2: "#1f5c3a", g3: "#3fa060", g4: "#143f2a",
  red: "#c8352f", yellow: "#ffd23f", ink: "#14161f", white: "#fbf7ee", blue: "#3d6fd6", gray: "#8a93a6", brown: "#7a4e2d",
};
export const SW = 7;
export const ink = { stroke: C.ink, strokeWidth: SW, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export const rnd = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const Grad: React.FC<{ id: string; a: string; b: string; c?: string }> = ({ id, a, b, c }) => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stopColor={a} />{c && <stop offset="0.55" stopColor={c} />}<stop offset="1" stopColor={b} />
  </linearGradient>
);
export const Sky: React.FC<{ id: string; a: string; b: string; c?: string }> = ({ id, a, b, c }) => (
  <g><defs><Grad id={id} a={a} b={b} c={c} /></defs><rect x={-300} y={-300} width={1680} height={2520} fill={`url(#${id})`} /></g>
);

// ---------- clouds ----------
export const Cloud: React.FC<{ x: number; y: number; s?: number; fill?: string }> = ({ x, y, s = 1, fill = C.white }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-120 30 Q-150 -20 -90 -30 Q-80 -80 -20 -60 Q30 -100 70 -50 Q140 -50 130 10 Q150 40 100 40 L-100 40 Q-130 40 -120 30Z" fill={fill} {...ink} />
  </g>
);

// ---------- foliage ----------
export const Blob: React.FC<{ x: number; y: number; r: number; fill: string; seed?: number }> = ({ x, y, r, fill, seed = 1 }) => {
  const n = 9; const pts: string[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const rr = r * (0.82 + rnd(seed + i) * 0.35); pts.push(`${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr * 0.8).toFixed(1)}`); }
  // smooth closed path through points
  const P = pts.map((p) => p.split(",").map(Number));
  let d = `M${(P[0][0] + P[n - 1][0]) / 2},${(P[0][1] + P[n - 1][1]) / 2}`;
  for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; d += ` Q${p[0]},${p[1]} ${(p[0] + q[0]) / 2},${(p[1] + q[1]) / 2}`; }
  return <path d={d + "Z"} fill={fill} {...ink} />;
};
export const Tree: React.FC<{ x: number; y: number; s?: number; seed?: number; sway?: number }> = ({ x, y, s = 1, seed = 1, sway = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sway})`}>
    <path d="M-16 0 L-10 -300 L10 -300 L16 0Z" fill={C.brown} {...ink} />
    <Blob x={0} y={-340} r={150} fill={C.g2} seed={seed} />
    <Blob x={-70} y={-300} r={100} fill={C.g1} seed={seed + 9} />
    <Blob x={60} y={-380} r={90} fill={C.g3} seed={seed + 17} />
  </g>
);
export const Leaf: React.FC<{ x: number; y: number; s?: number; rot?: number; fill?: string }> = ({ x, y, s = 1, rot = 0, fill = C.g3 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 0 Q120 -80 260 0 Q120 70 0 0Z" fill={fill} {...ink} /><path d="M0 0 L240 0" stroke={C.ink} strokeWidth={5} fill="none" />
  </g>
);
export const Mountains: React.FC<{ y: number; fill: string; seed?: number; amp?: number }> = ({ y, fill, seed = 1, amp = 260 }) => {
  let d = `M-300 ${y}`; for (let i = 0; i <= 7; i++) d += ` L${-300 + i * 240} ${y - amp * (0.35 + rnd(seed + i) * 0.65)}`; d += ` L1500 ${y} L1500 ${y + 1200} L-300 ${y + 1200}Z`;
  return <path d={d} fill={fill} {...ink} />;
};

// ---------- weather ----------
export const Rain: React.FC<{ f: number; n?: number; op?: number; dx?: number }> = ({ f, n = 60, op = 0.55, dx = 40 }) => (
  <g stroke="#dbe9ff" strokeWidth={4} strokeLinecap="round" opacity={op}>
    {Array.from({ length: n }).map((_, i) => {
      const x0 = rnd(i * 3.1) * 1500 - 200; const sp = 38 + rnd(i * 7) * 30; const y = ((rnd(i * 5) * 2300 + f * sp) % 2300) - 200;
      return <line key={i} x1={x0 + (y * dx) / 400} y1={y} x2={x0 + (y * dx) / 400 - dx * 0.5} y2={y + 70} />;
    })}
  </g>
);
export const Bolt: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 0 L-70 260 L-10 250 L-90 560 L90 190 L20 200 L110 0Z" fill={C.yellow} {...ink} />
);

// ---------- aircraft ----------
export const Plane: React.FC<{ x: number; y: number; s?: number; rot?: number; broken?: boolean }> = ({ x, y, s = 1, rot = 0, broken }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-260 -10 L-330 -120 L-260 -120 L-190 -20Z" fill={C.red} {...ink} />
    <path d="M-300 0 Q-300 -45 -200 -50 L230 -50 Q330 -30 340 10 Q330 50 230 55 L-200 55 Q-300 50 -300 0Z" fill={C.white} {...ink} />
    <path d="M-290 15 L330 20 L320 38 Q300 52 230 55 L-200 55 Q-280 48 -290 15Z" fill={C.blue} {...ink} />
    {[-150, -90, -30, 30, 90, 150].map((w) => <rect key={w} x={w} y={-30} width={32} height={26} rx={9} fill="#9fd3f2" {...ink} strokeWidth={5} />)}
    <path d="M20 40 L-90 160 L-20 170 L110 50Z" fill={C.gray} {...ink} />
    <path d="M40 -45 L-70 -150 L0 -160 L130 -48Z" fill={C.gray} {...ink} />
    {broken && <path d="M-30 -50 L-10 -10 L-40 5 L-20 55" fill="none" stroke={C.ink} strokeWidth={8} />}
  </g>
);
export const Seat: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-70} y={-110} width={140} height={150} rx={30} fill={C.blue} {...ink} />
    <rect x={-80} y={20} width={160} height={50} rx={16} fill="#2b4fa3" {...ink} />
    <rect x={-95} y={-10} width={26} height={60} rx={10} fill={C.gray} {...ink} />
    <rect x={-70} y={-130} width={140} height={34} rx={14} fill={C.cream} {...ink} />
  </g>
);

// ---------- people ----------
export type Mood = "shut" | "open" | "scared" | "det" | "sad" | "calm" | "smile" | "talk";
export interface PersonProps {
  mood?: Mood; f?: number; skin?: string; hair?: string; hairStyle?: "long" | "short" | "bun" | "bald";
  shirt?: string; glasses?: boolean; beard?: boolean; scratch?: boolean; lookX?: number; coat?: boolean; seed?: number;
}
export const Person: React.FC<PersonProps & { x: number; y: number; s?: number; rot?: number }> = ({
  x, y, s = 1, rot = 0, mood = "calm", f = 0, skin = C.skin, hair = C.hair, hairStyle = "long", shirt = C.cream, glasses, beard, scratch, lookX = 0, coat, seed = 0,
}) => {
  const blink = ((f + seed * 37) % 96) < 4 || mood === "shut";
  const bob = Math.sin((f + seed * 20) / 14) * 4;
  const eyeY = 70, ex = 52;
  const wide = mood === "scared" ? 1.35 : mood === "open" ? 1.15 : 1;
  const brow = (side: number) => {
    const o = side * ex;
    if (mood === "scared" || mood === "sad") return `M${o - 26 * side * -1 - 0} 36 L${o + 26 * side * -1} 36`;
    return "";
  };
  return (
    <g transform={`translate(${x} ${y + bob}) rotate(${rot}) scale(${s})`}>
      {/* hair back */}
      {hairStyle === "long" && <path d="M-135 60 Q-150 -120 0 -120 Q150 -120 135 60 L150 230 Q100 260 60 230 L-60 230 Q-100 260 -150 230Z" fill={hair} {...ink} />}
      {hairStyle === "bun" && <circle cx={0} cy={-135} r={52} fill={hair} {...ink} />}
      {/* shoulders */}
      <path d="M-210 330 Q-200 220 -90 205 L90 205 Q200 220 210 330Z" fill={coat ? C.white : shirt} {...ink} />
      {coat && <path d="M-20 205 L0 330 L20 205" fill={C.cream} {...ink} strokeWidth={5} />}
      {!coat && <path d="M-50 205 Q0 250 50 205" fill={skin} {...ink} strokeWidth={5} />}
      {/* neck */}
      <rect x={-42} y={150} width={84} height={70} fill={skin} {...ink} strokeWidth={5} />
      {/* ears */}
      <ellipse cx={-122} cy={75} rx={20} ry={30} fill={skin} {...ink} /><ellipse cx={122} cy={75} rx={20} ry={30} fill={skin} {...ink} />
      {/* head */}
      <ellipse cx={0} cy={50} rx={122} ry={150} fill={skin} {...ink} />
      {beard && <path d="M-118 90 Q-100 200 0 205 Q100 200 118 90 Q80 140 0 135 Q-80 140 -118 90Z" fill={hair} {...ink} strokeWidth={5} />}
      {/* hair front */}
      {hairStyle === "long" && <path d="M-128 40 Q-125 -105 0 -108 Q125 -105 128 40 Q95 -20 40 -52 Q-20 -10 -128 40Z" fill={hair} {...ink} />}
      {hairStyle === "short" && <path d="M-124 30 Q-130 -108 0 -112 Q130 -108 124 30 Q80 -35 0 -45 Q-80 -35 -124 30Z" fill={hair} {...ink} />}
      {hairStyle === "bun" && <path d="M-124 30 Q-125 -100 0 -105 Q125 -100 124 30 Q60 -30 0 -50 Q-60 -30 -124 30Z" fill={hair} {...ink} />}
      {/* eyes */}
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${sd * ex} ${eyeY})`}>
          {blink ? <path d="M-24 4 Q0 20 24 4" fill="none" {...ink} /> : (
            <>
              <ellipse cx={0} cy={0} rx={27 * wide} ry={(mood === "det" ? 20 : 31) * wide} fill={C.white} {...ink} strokeWidth={6} />
              <circle cx={lookX} cy={mood === "sad" ? 6 : 2} r={mood === "scared" ? 8 : 13} fill={C.ink} />
              <circle cx={lookX + 5} cy={-3} r={4} fill="#fff" />
            </>
          )}
        </g>
      ))}
      {glasses && <g fill="none" {...ink} strokeWidth={5}><circle cx={-52} cy={70} r={42} /><circle cx={52} cy={70} r={42} /><path d="M-10 66 L10 66" /></g>}
      {/* brows */}
      <g fill="none" {...ink} strokeWidth={9}>
        {mood === "scared" && <><path d="M-82 22 L-26 6" /><path d="M82 22 L26 6" /></>}
        {mood === "sad" && <><path d="M-82 20 L-26 34" /><path d="M82 20 L26 34" /></>}
        {mood === "det" && <><path d="M-80 28 L-26 42" /><path d="M80 28 L26 42" /></>}
        {(mood === "calm" || mood === "open" || mood === "talk" || mood === "smile") && <><path d="M-80 28 Q-52 18 -26 28" /><path d="M80 28 Q52 18 26 28" /></>}
      </g>
      {/* nose */}
      <path d="M-6 100 Q-18 124 0 128" fill="none" stroke={C.skin2} strokeWidth={6} strokeLinecap="round" />
      {/* mouth */}
      {mood === "scared" && <ellipse cx={0} cy={170} rx={30} ry={36} fill="#7a1f1f" {...ink} strokeWidth={6} />}
      {mood === "open" && <ellipse cx={0} cy={168} rx={18} ry={14} fill="#7a1f1f" {...ink} strokeWidth={6} />}
      {mood === "talk" && <ellipse cx={0} cy={168} rx={26} ry={10 + 12 * Math.abs(Math.sin(f / 3))} fill="#7a1f1f" {...ink} strokeWidth={6} />}
      {mood === "sad" && <path d="M-34 184 Q0 154 34 184" fill="none" {...ink} />}
      {(mood === "det" || mood === "shut") && <path d="M-30 172 L30 172" fill="none" {...ink} />}
      {mood === "calm" && <path d="M-30 168 Q0 180 30 168" fill="none" {...ink} />}
      {mood === "smile" && <path d="M-40 160 Q0 205 40 160" fill="#fff" {...ink} />}
      {scratch && <g stroke={C.red} strokeWidth={7} strokeLinecap="round"><path d="M70 110 L104 140" /><path d="M-90 40 L-60 56" /></g>}
      <ellipse cx={-80} cy={130} rx={22} ry={12} fill="#ee7f7a" opacity={0.5} /><ellipse cx={80} cy={130} rx={22} ry={12} fill="#ee7f7a" opacity={0.5} />
    </g>
  );
};

export const Bat: React.FC<{ x: number; y: number; s?: number; rot?: number; f?: number }> = ({ x, y, s = 1, rot = 0, f = 0 }) => {
  const fl = Math.sin(f / 6) * 0.08;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d={`M0 0 Q-120 -${60 + fl * 300} -250 20 Q-210 40 -170 90 Q-120 50 -80 90 Q-40 50 0 70Z`} fill="#5a3b2a" {...ink} />
      <path d={`M0 0 Q120 -${60 + fl * 300} 250 20 Q210 40 170 90 Q120 50 80 90 Q40 50 0 70Z`} fill="#5a3b2a" {...ink} />
      <ellipse cx={0} cy={20} rx={44} ry={64} fill="#7a5238" {...ink} />
      <path d="M-30 -36 L-40 -90 L-10 -52Z M30 -36 L40 -90 L10 -52Z" fill="#7a5238" {...ink} strokeWidth={5} />
      <circle cx={-16} cy={-6} r={8} fill="#fff" {...ink} strokeWidth={4} /><circle cx={16} cy={-6} r={8} fill="#fff" {...ink} strokeWidth={4} />
      <circle cx={-14} cy={-5} r={3.5} fill={C.ink} /><circle cx={18} cy={-5} r={3.5} fill={C.ink} />
    </g>
  );
};

export const Hut: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-240} y={-210} width={480} height={210} fill="#a8794a" {...ink} />
    {[-160, -80, 0, 80, 160].map((p) => <line key={p} x1={p} y1={-210} x2={p} y2={0} stroke={C.ink} strokeWidth={4} />)}
    <path d="M-300 -200 L0 -400 L300 -200Z" fill="#d6b25a" {...ink} />
    {[-200, -120, -40, 40, 120, 200].map((p) => <path key={p} d={`M${p * 0.55} ${-200 - (300 - Math.abs(p)) * 0.1} L${p * 0.8} -200`} stroke={C.ink} strokeWidth={3} fill="none" />)}
    <rect x={-50} y={-130} width={100} height={130} rx={8} fill="#3b2a1d" {...ink} />
    <rect x={110} y={-160} width={80} height={70} fill="#9fd3f2" {...ink} /><path d="M150 -160 L150 -90 M110 -125 L190 -125" stroke={C.ink} strokeWidth={5} />
  </g>
);

export const Vignette: React.FC<{ op?: number }> = ({ op = 0.45 }) => (
  <g><defs><radialGradient id="vg" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity={op} /></radialGradient></defs>
  <rect x={-300} y={-300} width={1680} height={2520} fill="url(#vg)" /></g>
);
