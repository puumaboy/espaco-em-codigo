// Juliane Koepcke short, vertical 1080x1920. One continuous desk; the camera glides left to right between 7 areas.
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { T } from "../../styles/dossier/tokens";
import { BurnFlash, FilmLayer, Gate, K, PenPath, PulseMarker, Roll, Stamp, TypeLabel, useSec, WorldCam, WorldDesk, WPrint, wobblyEllipse, clamp } from "../../styles/dossier/kitV";
import TL from "./timeline.json";

const E = TL.ev as Record<string, any>;
const monoW = (n: number, size: number) => n * 0.68 * size + size * 0.9;
const AX = { A: 540, B: 2040, C: 3540, D: 5040, E: 6540, F: 8040, G: 9540 };
const CY = 960;

// ---------- camera: arrive, hold with a slow push, glide (pull-back in the middle) ----------
const area = (x: number, a: number, b: number, z0 = 1.0, z1 = 1.06, y = CY): K[] => [{ t: a, x, y, z: z0 }, { t: b, x, y, z: z1 }];
const glide = (x0: number, x1: number, t0: number, t1: number, z0: number, z1: number, roll: number): K[] => [
  { t: (t0 + t1) / 2, x: (x0 + x1) / 2, y: CY, z: 0.6, r: roll },
];
const CAM: K[] = [
  ...area(AX.A, 0, 4.95, 1.0, 1.07),
  ...glide(AX.A, AX.B, 4.95, 5.65, 1.07, 1.0, -1.5), ...area(AX.B, 5.65, 13.4, 1.0, 1.05),
  ...glide(AX.B, AX.C, 13.4, 14.1, 1.05, 1.0, 1.5), ...area(AX.C, 14.1, 20.9, 1.0, 1.05),
  ...glide(AX.C, AX.D, 20.9, 21.6, 1.05, 1.0, -1.2), ...area(AX.D, 21.6, 29.9, 1.0, 1.05),
  ...glide(AX.D, AX.E, 29.9, 30.6, 1.05, 1.0, 1.2),
  { t: 30.6, x: AX.E, y: CY, z: 1.0 }, { t: 40.0, x: AX.E, y: CY, z: 1.05 },
  { t: 41.2, x: AX.E, y: 1230, z: 1.18 }, { t: 44.8, x: AX.E, y: 880, z: 1.22 }, { t: 48.9, x: AX.E, y: 600, z: 1.3 }, { t: 49.95, x: AX.E, y: 640, z: 1.2 },
  ...glide(AX.E, AX.F, 49.95, 50.65, 1.2, 1.0, -1.5), ...area(AX.F, 50.65, 56.0, 1.0, 1.06),
  ...glide(AX.F, AX.G, 56.0, 56.7, 1.06, 1.0, 1.2), ...area(AX.G, 56.7, TL.duration, 1.0, 1.05),
].map((k) => ({ ...k, r: k.r ?? 0 }));
// keys must be strictly increasing in time: sort defensively
CAM.sort((a, b) => a.t - b.t);

// ---------- helpers ----------
const Lab: React.FC<{ id: string; left: number; top: number; size?: number; red?: boolean; bare?: boolean; center?: number }> = ({ id, left, top, size = 34, red, bare, center }) => {
  const e = E[id]; const l = center !== undefined ? center - monoW(e.text.length, size) / 2 : left;
  return <TypeLabel text={e.text} t={e.t} cps={e.cps} size={size} bar={!bare} style={{ left: l, top, ...(red ? { background: T.color.red, color: "#f6eee0" } : {}), ...(bare ? { color: T.color.title } : {}) }} />;
};
const printAt = (cx: number, cy: number, s0 = 1, r = 0): K[] => [{ t: 0, x: cx, y: cy, s: s0, r }];
const BigNum: React.FC<{ cx: number; top: number; size: number; t: number; bg?: boolean; children: React.ReactNode }> = ({ cx, top, size, t, bg, children }) => {
  const { s } = useSec(); const op = interpolate(s, [t - 0.05, t + 0.12], [0, 1], clamp);
  const inner = <div style={{ display: "inline-block", padding: bg ? `${size * 0.05}px ${size * 0.25}px` : 0, background: bg ? "rgba(14,12,10,0.82)" : "none" }}>{children}</div>;
  return <div style={{ position: "absolute", left: cx - 540, width: 1080, top, textAlign: "center", fontFamily: T.font.serif, fontWeight: 700, fontSize: size, color: T.color.title, opacity: op, textShadow: "0 6px 30px rgba(0,0,0,0.7)" }}>{inner}</div>;
};

// ---------- world ----------
const PR = (w: number) => w / 0.5625; // print height from width (aspect 0.5625)

const AreaA: React.FC = () => {
  const { s } = useSec();
  return <>
    <WPrint src="juliane/01_janela.jpg" aspect={0.5625} w={760} keys={printAt(AX.A, 1030, 1, -1.2)} t0={-0.4} from={[0, -140, 6]} />
    <svg width={12000} height={2000} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <PenPath d={wobblyEllipse(AX.A, 1190, 310, 240, 3)} t={E.A_circle.t} dur={E.A_circle.dur} width={7} />
    </svg>
    {s >= E.A_roll.t ? <BigNum cx={AX.A} top={115} size={150} t={E.A_roll.t}><Roll from={0} to={3} t={E.A_roll.t} t2={E.A_roll.t2} />.000 m</BigNum> : null}
    <Lab id="A_lab" left={0} top={1740} size={36} center={AX.A} />
    <Stamp text="SOBREVIVEU" t={E.A_stamp.t} x={AX.A} y={1030} size={92} rot={-9} />
  </>;
};

const AreaB: React.FC = () => {
  const { s } = useSec(); const op = interpolate(s, [E.B_year.t - 0.05, E.B_year.t + 0.12], [0, 1], clamp);
  const dot = interpolate(s, [E.B_year.t2, E.B_year.t2 + 0.12], [0, 1], clamp);
  const lift = interpolate(s, [10.85, 11.5], [0, 1], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  return <>
    <div style={{ position: "absolute", left: 0, top: 0, width: 12000, height: 2000, transform: `translateY(${-420 * lift}px)` }}>
      <Lab id="B_day" left={0} top={650} size={38} bare center={AX.B} />
      <div style={{ position: "absolute", left: AX.B - 540, width: 1080, top: 710, textAlign: "center", fontFamily: T.font.serif, fontWeight: 700, fontSize: 200, color: T.color.title, opacity: op, textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>
        <Roll from={E.B_year.from} to={E.B_year.to} t={E.B_year.t} t2={E.B_year.t2} /><span style={{ color: T.color.red, opacity: dot }}>.</span></div>
      <Lab id="B_peru" left={0} top={975} size={34} center={AX.B} />
      <Lab id="B_route" left={0} top={1035} size={30} center={AX.B} />
    </div>
    <WPrint src="juliane/02_tempestade.jpg" aspect={0.5625} w={620} keys={printAt(AX.B, 1300, 1, 1.4)} t0={11.3} from={[0, -120, -6]} />
    <Lab id="B_lansa" left={AX.B - 330} top={780} size={30} red />
    <svg width={12000} height={2000} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <PenPath d={wobblyEllipse(AX.B + 110, 1330, 190, 300, 2)} t={E.B_circle.t} dur={E.B_circle.dur} width={7} />
    </svg>
  </>;
};

const AreaC: React.FC = () => {
  const { s } = useSec();
  return <>
    <WPrint src="juliane/03_garota.jpg" aspect={0.5625} w={620} keys={printAt(AX.C, 760, 1, -2)} t0={13.95} from={[500, 40, 12]} />
    <Lab id="C_name" left={AX.C - 330} top={120} size={32} />
    <Lab id="C_age" left={AX.C - 330} top={175} size={32} />
    {s >= E.C_91.t ? <BigNum cx={AX.C} top={1350} size={230} t={E.C_91.t}><Roll from={E.C_91.from} to={E.C_91.to} t={E.C_91.t} t2={E.C_91.t2} /></BigNum> : null}
    <Lab id="C_dead" left={0} top={1640} size={34} red center={AX.C} />
    <Lab id="C_surv" left={AX.C - 300} top={1740} size={34} />
    <svg width={12000} height={2000} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <PenPath d={`M${AX.C - 310},1763 L${AX.C + 280},1757`} t={E.C_strike.t} dur={E.C_strike.dur} width={8} />
    </svg>
  </>;
};

const AreaD: React.FC = () => <>
  <WPrint src="juliane/04_selva.jpg" aspect={0.5625} w={800} keys={printAt(AX.D, 960, 1, 1.0)} t0={21.55} from={[-300, -100, -8]} />
  <Lab id="D_lab" left={AX.D - 400} top={215} size={32} />
  <WPrint src="juliane/03_garota.jpg" aspect={0.5625} w={330} keys={printAt(AX.D - 270, 1560, 1, -4)} t0={24.25} from={[-300, 200, -12]} />
  <Lab id="D_fil" left={AX.D - 60} top={1400} size={26} />
  <Lab id="D_ale" left={AX.D - 60} top={1455} size={26} />
  <Lab id="D_est" left={AX.D - 60} top={1570} size={26} red />
  <Lab id="D_pan" left={AX.D - 60} top={1625} size={26} />
</>;

const AreaE: React.FC = () => {
  const X0 = AX.E - 400, Y0 = 960 - PR(800) / 2; const P = (nx: number, ny: number) => `${(X0 + nx * 800).toFixed(0)},${(Y0 + ny * PR(800)).toFixed(0)}`;
  const route = `M${P(0.4, 0.97)} C${P(0.45, 0.82)} ${P(0.5, 0.78)} ${P(0.55, 0.65)} C${P(0.6, 0.55)} ${P(0.52, 0.5)} ${P(0.55, 0.4)} C${P(0.56, 0.32)} ${P(0.5, 0.28)} ${P(0.52, 0.2)}`;
  const { s } = useSec();
  return <>
    <Lab id="E_rule" left={0} top={55} size={36} center={AX.E} />
    <Lab id="E_water" left={0} top={125} size={42} red center={AX.E} />
    <WPrint src="juliane/05_riacho.jpg" aspect={0.5625} w={800} keys={printAt(AX.E, 960, 1, -1.0)} t0={30.7} from={[0, 300, 7]} />
    <svg width={12000} height={2000} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <PenPath d={route} t={E.E_route.t} dur={E.E_route.dur} width={10} />
      {s >= E.E_pin.t ? <PulseMarker x={X0 + 0.52 * 800} y={Y0 + 0.2 * PR(800)} t={E.E_pin.t} r={16} /> : null}
    </svg>
    <Lab id="E_densa" left={AX.E - 390} top={420} size={30} />
    <Lab id="E_umida" left={AX.E - 390} top={485} size={30} />
    <Lab id="E_perigos" left={AX.E - 390} top={550} size={30} red />
    <Lab id="E_ferida" left={AX.E + 110} top={900} size={30} />
    <Lab id="E_sem" left={AX.E + 110} top={965} size={30} />
    {s >= E.E_dias.t ? <BigNum cx={AX.E} top={1120} size={130} t={E.E_dias.t} bg><span style={{ color: T.color.title }}><Roll from={E.E_dias.from} to={E.E_dias.to} t={E.E_dias.t} t2={E.E_dias.t2} /> dias</span></BigNum> : null}
    <Stamp text="ENCONTRADA" t={E.E_stamp.t} x={AX.E + 20} y={760} size={70} rot={-8} />
  </>;
};

const AreaF: React.FC = () => <>
  <WPrint src="juliane/06_aviao.jpg" aspect={0.5625} w={760} keys={printAt(AX.F, 960, 1, -1.5)} t0={50.5} from={[420, -80, 10]} />
  <Lab id="F_q1" left={0} top={1640} size={38} red center={AX.F} />
  <Lab id="F_q2" left={0} top={1730} size={38} center={AX.F} />
  <Stamp text="NINGUÉM SABE" t={E.F_stamp.t} x={AX.F} y={900} size={74} rot={-8} />
</>;

const AreaG: React.FC = () => <>
  <WPrint src="juliane/07_morcego.jpg" aspect={0.5625} w={740} keys={printAt(AX.G, 860, 1, 1.2)} t0={57.3} from={[0, 400, -9]} />
  <WPrint src="juliane/04_selva.jpg" aspect={0.5625} w={360} keys={printAt(AX.G + 330, 420, 1, 5)} t0={59.3} from={[300, -200, 14]} />
  <svg width={12000} height={2000} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <PenPath d={wobblyEllipse(AX.G + 330, 420, 235, 370, 4)} t={E.G_circle.t} dur={E.G_circle.dur} width={7} />
  </svg>
  <Lab id="G_lab" left={0} top={1620} size={34} center={AX.G} />
  <Lab id="G_q" left={0} top={1730} size={40} red center={AX.G} />
</>;

export const JulianeKoepcke: React.FC = () => <AbsoluteFill style={{ background: T.color.desk }}>
  <Gate shakes={[E.A_stamp.t, E.B_circle.t, E.E_stamp.t, E.F_stamp.t]}>
    <WorldCam keys={CAM}>
      <WorldDesk w={10600} h={1920} />
      <AreaA /><AreaB /><AreaC /><AreaD /><AreaE /><AreaF /><AreaG />
    </WorldCam>
  </Gate>
  <BurnFlash t={E.B_circle.t} dur={0.5} />
  <FilmLayer vignette={0.8} />
  <Audio src={staticFile("juliane/mix.wav")} />
</AbsoluteFill>;
