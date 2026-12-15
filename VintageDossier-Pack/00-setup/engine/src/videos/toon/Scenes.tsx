import React from "react";
import { C, ink, Sky, Cloud, Blob, Tree, Leaf, Mountains, Rain, Bolt, Plane, Seat, Person, Bat, Hut, Vignette, rnd } from "./draw";

export interface SP { f: number; d: number; p: number }

const Streaks: React.FC<{ f: number; n?: number; col?: string; up?: boolean }> = ({ f, n = 26, col = "#ffffff", up = true }) => (
  <g stroke={col} strokeWidth={6} strokeLinecap="round" opacity={0.55}>
    {Array.from({ length: n }).map((_, i) => {
      const x = rnd(i * 2.3) * 1200 - 60, sp = 60 + rnd(i * 9) * 70, y = ((rnd(i) * 2600 + f * sp * (up ? -1 : 1)) % 2600 + 2600) % 2600 - 300;
      return <line key={i} x1={x} y1={y} x2={x} y2={y + 120 + rnd(i * 4) * 160} />;
    })}
  </g>
);
const Ground: React.FC<{ y: number; fill?: string }> = ({ y, fill = C.g4 }) => <rect x={-300} y={y} width={1680} height={1400} fill={fill} {...ink} />;

// 1. girl strapped to seat falling through a storm
export const S1: React.FC<SP> = ({ f }) => (
  <g>
    <Sky id="s1" a="#0b1230" b="#2b3f86" />
    {[0, 1, 2, 3, 4].map((i) => <Cloud key={i} x={rnd(i) * 1000} y={((rnd(i + 5) * 2400 - f * (18 + i * 6)) % 2400 + 2400) % 2400 - 200} s={2.2 + rnd(i + 9)} fill={i % 2 ? "#4a5a92" : "#2d3a73"} />)}
    <Streaks f={f} />
    <Rain f={f} n={40} />
    <g transform={`translate(540 ${900 + Math.sin(f / 5) * 14}) rotate(${Math.sin(f / 9) * 6 + 8})`}>
      <Seat x={0} y={190} s={3.4} />
      <Person mood="scared" f={f} x={0} y={0} s={1.35} />
      <path d="M-220 300 L220 360 M220 300 L-220 360" stroke={C.yellow} strokeWidth={22} {...{ strokeLinecap: "round" }} opacity={0.0} />
      <path d="M-150 300 L150 420" stroke={C.red} strokeWidth={26} strokeLinecap="round" /><path d="M150 300 L-150 420" stroke={C.red} strokeWidth={26} strokeLinecap="round" />
    </g>
    <Blob x={-80} y={1700 - (f % 40)} r={70} fill="#ffffff22" seed={4} />
    <Vignette />
  </g>
);

// 2. airliner over the Andes / jungle at dusk
export const S2: React.FC<SP> = ({ f, p }) => (
  <g>
    <Sky id="s2" a="#233a7d" b="#f2893a" c="#d46a7a" />
    <circle cx={800} cy={1150} r={150} fill="#ffd9a0" {...ink} />
    {[0, 1, 2].map((i) => <Cloud key={i} x={((i * 520 + 100 - f * (3 + i)) % 1700 + 1700) % 1700 - 300} y={420 + i * 190} s={1.4 - i * 0.2} fill={i === 1 ? "#ffd1b0" : "#ffe9d6"} />)}
    <Mountains y={1450} fill="#3a2f6b" seed={3} amp={420} />
    <Mountains y={1560} fill="#2a2455" seed={8} amp={300} />
    <Ground y={1700} fill={C.g2} />
    {[100, 330, 560, 790, 1000].map((x, i) => <Blob key={i} x={x} y={1700} r={130} fill={i % 2 ? C.g1 : C.g2} seed={i * 3} />)}
    <Plane x={-300 + p * 1500} y={860 + Math.sin(f / 18) * 16 + p * 80} s={1.15} rot={-2 + Math.sin(f / 22) * 2} />
    <Vignette op={0.3} />
  </g>
);

// 3. airliner into a black thunderstorm
export const S3: React.FC<SP> = ({ f, p }) => {
  const lt = f >= 79 && f <= 82; // ~12.9s - 10.3s ≈ 2.6s => frame 78
  return (
    <g>
      <Sky id="s3" a="#05060f" b="#1d2347" />
      {[0, 1, 2, 3].map((i) => <Cloud key={i} x={rnd(i) * 1000} y={160 + i * 200 + Math.sin(f / 20 + i) * 14} s={3 - i * 0.2} fill={i % 2 ? "#2a2f52" : "#1b1f3a"} />)}
      {f >= 78 && f < 92 && <Bolt x={620} y={0} s={2.2} />}
      <Plane x={140 + p * 700} y={1000 + Math.sin(f / 3) * 12} s={0.8 + p * 0.5} rot={4 + Math.sin(f / 2.4) * 7} />
      <Rain f={f} n={80} op={0.7} dx={80} />
      {lt && <rect x={-300} y={-300} width={1680} height={2520} fill="#fff" opacity={0.85} />}
      <Vignette op={0.6} />
    </g>
  );
};

// 4. Juliane at the plane window
export const S4: React.FC<SP> = ({ f }) => {
  const flash = (f % 40) < 3;
  return (
    <g>
      <rect x={-300} y={-300} width={1680} height={2520} fill="#4d5b82" />
      <rect x={-300} y={1500} width={1680} height={600} fill="#2b3556" {...ink} />
      <rect x={90} y={250} width={900} height={1100} rx={420} fill="#202646" {...ink} strokeWidth={12} />
      <clipPath id="win"><rect x={130} y={290} width={820} height={1020} rx={390} /></clipPath>
      <g clipPath="url(#win)">
        <rect x={0} y={200} width={1100} height={1200} fill={flash ? "#f3f1ff" : "#161b3a"} />
        <Cloud x={300 + Math.sin(f / 7) * 30} y={560} s={2} fill="#2d3560" /><Cloud x={760} y={900} s={2.2} fill="#252c55" />
        <Rain f={f} n={30} dx={120} />
      </g>
      <Person mood="scared" f={f} x={540} y={1000 + Math.sin(f / 3) * 5} s={1.7} lookX={-8} />
      <path d="M130 1310 Q540 1250 950 1310" fill="none" stroke={C.ink} strokeWidth={0} />
      <Vignette op={0.55} />
    </g>
  );
};

// 5. canopy with a thin column of smoke
export const S5: React.FC<SP> = ({ f, p }) => (
  <g>
    <Sky id="s5" a="#7fc0a0" b="#2f7f4b" />
    {Array.from({ length: 16 }).map((_, i) => <Blob key={i} x={((i % 4) * 330) - 80 + (i > 7 ? 100 : 0)} y={150 + Math.floor(i / 4) * 560 + (i % 2) * 120} r={260} fill={[C.g2, C.g1, C.g3, C.g4][(i * 3) % 4]} seed={i * 5 + 2} />)}
    <g opacity={0.8}>
      {Array.from({ length: 9 }).map((_, i) => <circle key={i} cx={560 + Math.sin(f / 18 + i) * 28 + i * 6} cy={1180 - ((f * 5 + i * 70) % 700)} r={40 + i * 8 + (((f * 5 + i * 70) % 700) / 700) * 40} fill="#e9e6e0" {...ink} strokeWidth={5} opacity={0.65 - i * 0.04} />)}
    </g>
    <g transform="translate(560 1200)"><rect x={-140} y={-18} width={280} height={36} rx={14} fill={C.gray} {...ink} transform="rotate(-18)" /><path d="M-20 -20 L90 -90 L50 10Z" fill={C.red} {...ink} /></g>
    <Vignette op={0.4} />
  </g>
);

// 6. girl lying beside her seat row in the jungle
export const S6: React.FC<SP> = ({ f, p }) => (
  <g>
    <Sky id="s6" a="#143f2a" b="#2f7f4b" />
    {[60, 300, 540, 800, 1030].map((x, i) => <Tree key={i} x={x} y={1500} s={1.4 + (i % 2) * 0.3} seed={i * 4} sway={Math.sin(f / 30 + i) * 1.2} />)}
    <Leaf x={-80} y={1650} s={2} rot={-12} /><Leaf x={780} y={1700} s={2} rot={192} fill={C.g1} />
    <polygon points="620,0 760,0 380,1700 160,1700" fill="#fff6c8" opacity={0.18} />
    <Ground y={1500} fill="#4a3a28" />
    <g transform="translate(300 1480) rotate(-4)"><Seat x={0} y={0} s={2.2} /><Seat x={260} y={20} s={2.2} rot={10} /><Seat x={560} y={-10} s={2.2} rot={-8} /></g>
    <Person mood={f % 150 < 70 ? "shut" : "open"} f={f} x={640} y={1180} s={1.4} rot={78} scratch />
    <Vignette op={0.5} />
  </g>
);

// 7. research station hut with the family
export const S7: React.FC<SP> = ({ f }) => (
  <g>
    <Sky id="s7" a="#79c6e0" b="#d9f0c4" />
    <Cloud x={200 + f * 0.6} y={260} s={1.5} /><Cloud x={800 - f * 0.4} y={420} s={1.1} />
    {[60, 420, 700, 1020].map((x, i) => <Tree key={i} x={x} y={1150} s={1.1 + (i % 2) * 0.3} seed={i * 7} sway={Math.sin(f / 26 + i) * 1} />)}
    <Ground y={1150} fill={C.g3} />
    <Hut x={540} y={1180} s={1.55} />
    <Person mood="smile" f={f} seed={1} x={230} y={1180} s={0.8} hairStyle="short" hair="#6b4423" glasses beard />
    <Person mood="smile" f={f} seed={2} x={540} y={1230} s={0.68} shirt="#e87d6a" />
    <Person mood="smile" f={f} seed={3} x={850} y={1180} s={0.8} hairStyle="bun" hair="#8a5a2b" shirt={C.teal2} />
  </g>
);

// 8. father pointing along the creek
export const S8: React.FC<SP> = ({ f, p }) => (
  <g>
    <Sky id="s8" a="#143f2a" b="#3fa060" />
    {[100, 380, 700, 960].map((x, i) => <Tree key={i} x={x} y={1000} s={1.0 + (i % 2) * 0.3} seed={i * 9 + 1} />)}
    <path d="M300 1000 Q700 1150 480 1350 Q250 1520 600 1920 L900 1920 Q560 1500 780 1330 Q1000 1150 560 1000Z" fill="#6fb5d6" {...ink} />
    <path d="M520 1050 Q800 1160 640 1320" fill="none" stroke="#dff3ff" strokeWidth={8} strokeDasharray="28 30" strokeDashoffset={-f * 3} />
    <Person mood="talk" f={f} seed={4} x={420} y={780} s={1.45} hairStyle="short" hair="#6b4423" glasses beard />
    <g transform={`translate(560 1140) rotate(${-14 + Math.sin(f / 10) * 3})`}>
      <path d="M0 0 L300 -30 L290 40Z" fill={C.cream} {...ink} /><path d="M290 -34 L420 -34 Q440 6 420 40 L290 40Z" fill={C.skin} {...ink} />
      <path d="M420 -26 L520 -30 L520 6 L420 6Z" fill={C.skin} {...ink} />
    </g>
    <Vignette op={0.35} />
  </g>
);

// 9. girl walking the muddy creek in the rain, hurt
export const S9: React.FC<SP> = ({ f, p }) => {
  const sx = (f * 4) % 1100;
  return (
    <g>
      <Sky id="s9" a="#2b4a52" b="#41786b" />
      {[0, 1].map((k) => <g key={k} transform={`translate(${-sx + k * 1100} 0)`}>
        {[100, 500, 900].map((x, i) => <Tree key={i} x={x} y={1050} s={1.2 + (i % 2) * 0.3} seed={i * 11 + k} />)}
      </g>)}
      <Ground y={1100} fill="#5b4a33" />
      <rect x={-300} y={1360} width={1680} height={600} fill="#6a9aa8" {...ink} />
      {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${((i * 260 - f * 6) % 1500 + 1500) % 1500 - 200} ${1450 + i * 60} q40 -22 80 0 q40 22 80 0`} fill="none" stroke="#e6f6ff" strokeWidth={6} />)}
      <Person mood={f % 200 < 100 ? "sad" : "det"} f={f} x={540} y={900 + Math.abs(Math.sin(f / 7)) * -20} s={1.5} rot={Math.sin(f / 14) * 4} scratch lookX={10} />
      <Rain f={f} n={70} op={0.5} dx={30} />
      <Vignette op={0.55} />
    </g>
  );
};

// 10. two men at a riverside hut run to help
export const S10: React.FC<SP> = ({ f, p }) => (
  <g>
    <Sky id="s10" a="#8fd0e8" b="#f4e4c1" />
    <Mountains y={1000} fill="#4c8fa0" seed={14} amp={200} />
    <Ground y={1000} fill={C.g3} />
    <rect x={-300} y={1500} width={1680} height={500} fill="#6fb5d6" {...ink} />
    <Hut x={780} y={1100} s={1.1} />
    <Person mood="sad" f={f} x={270} y={1180} s={0.7} scratch rot={-6} />
    <Person mood="open" f={f} seed={5} x={800 - p * 220} y={1120 + Math.abs(Math.sin(f / 5)) * -20} s={0.75 + p * 0.4} hairStyle="short" hair="#2a2018" skin="#c98b66" shirt="#d94f3d" rot={-4} />
    <Person mood="open" f={f} seed={6} x={1000 - p * 330} y={1160 + Math.abs(Math.sin(f / 5 + 1)) * -20} s={0.6 + p * 0.35} hairStyle="short" hair="#1d1812" skin="#b27b57" shirt="#3b7f4a" rot={4} />
  </g>
);

// 11. seats floating down over treetops
export const S11: React.FC<SP> = ({ f, p }) => (
  <g>
    <Sky id="s11" a="#4a79c9" b="#bde2f2" />
    {[0, 1, 2].map((i) => <Cloud key={i} x={160 + i * 380} y={((f * 5 + i * 700) % 2200) - 150} s={1.2 + i * 0.3} fill="#ffffffdd" />)}
    {[0, 1, 2, 3].map((i) => <g key={i}><Seat x={200 + i * 230 + Math.sin(f / 16 + i) * 50} y={((i * 460 + f * 7) % 1900) - 100} s={1.1 + (i % 2) * 0.4} rot={Math.sin(f / 12 + i * 2) * 28} /></g>)}
    <Ground y={1650} fill={C.g2} />
    {[0, 200, 400, 600, 800, 1000].map((x, i) => <Blob key={i} x={x} y={1650 + (i % 2) * 20} r={140} fill={[C.g1, C.g2, C.g3][i % 3]} seed={i * 2} />)}
  </g>
);

// 12. scientist holding a bat in the lab
export const S12: React.FC<SP> = ({ f, p }) => (
  <g>
    <rect x={-300} y={-300} width={1680} height={2520} fill="#27406e" />
    <rect x={100} y={260} width={880} height={760} fill="#7bc4a4" {...ink} strokeWidth={12} />
    {[0, 1, 2, 3].map((i) => <Tree key={i} x={220 + i * 220} y={1000} s={0.7} seed={i * 3} sway={Math.sin(f / 20 + i)} />)}
    <rect x={-300} y={1500} width={1680} height={500} fill="#3a2d22" {...ink} />
    <rect x={-300} y={1250} width={1680} height={40} fill="#a8794a" {...ink} />
    <Person mood="smile" f={f} x={500} y={1010} s={1.35} hairStyle="bun" hair="#4a3322" glasses coat />
    <Bat x={780} y={1180 + Math.sin(f / 12) * 14} s={0.8} f={f} rot={Math.sin(f / 18) * 5} />
    <path d="M770 960 L770 1120" {...ink} stroke={C.cream} strokeWidth={14} />
    <Vignette op={0.4} />
  </g>
);

// 13. close-up of the serious face (last frame stays on the question)
export const S13: React.FC<SP> = ({ f, p }) => (
  <g>
    <Sky id="s13" a="#0e1a3a" b="#1b2f63" />
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={540} cy={800} r={300 + i * 160 + Math.sin(f / 30 + i) * 14} fill="none" stroke={C.teal2} strokeWidth={6} opacity={0.35 - i * 0.07} />)}
    <Person mood="det" f={f} x={540} y={1000} s={2.9} lookX={0} />
    <Vignette op={0.55} />
  </g>
);
