import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import "@fontsource/montserrat/900.css";
import { C } from "./draw";
import * as S from "./Scenes";
import CAPS from "./captions.json";

const FPS = 30;
type Cam = { z0: number; z1: number; x0?: number; x1?: number; y0?: number; y1?: number; r0?: number; r1?: number };
const SC: { a: number; b: number; el: React.FC<S.SP>; cam: Cam }[] = [
  { a: 0, b: 5.7, el: S.S1, cam: { z0: 1.0, z1: 1.18, y0: 0, y1: -60 } },
  { a: 5.7, b: 10.3, el: S.S2, cam: { z0: 1.12, z1: 1.0, x0: -50, x1: 40 } },
  { a: 10.3, b: 14.2, el: S.S3, cam: { z0: 1.0, z1: 1.2, r0: -2, r1: 2 } },
  { a: 14.2, b: 17.2, el: S.S4, cam: { z0: 1.0, z1: 1.14, r0: 2, r1: -1 } },
  { a: 17.2, b: 21.5, el: S.S5, cam: { z0: 1.0, z1: 1.25, y0: 80, y1: -80 } },
  { a: 21.5, b: 24.3, el: S.S6, cam: { z0: 1.2, z1: 1.05, x0: 80, x1: -40, r0: -2, r1: 0 } },
  { a: 24.3, b: 30.2, el: S.S7, cam: { z0: 1.0, z1: 1.14, x0: 30, x1: -30 } },
  { a: 30.2, b: 37.0, el: S.S8, cam: { z0: 1.0, z1: 1.18, y0: -20, y1: 40 } },
  { a: 37.0, b: 46.6, el: S.S9, cam: { z0: 1.0, z1: 1.1, r0: -1, r1: 1 } },
  { a: 46.6, b: 50.4, el: S.S10, cam: { z0: 1.0, z1: 1.14, x0: 40, x1: -30 } },
  { a: 50.4, b: 56.1, el: S.S11, cam: { z0: 1.12, z1: 1.0, y0: -60, y1: 60 } },
  { a: 56.1, b: 61.9, el: S.S12, cam: { z0: 1.0, z1: 1.16, x0: -20, x1: 20 } },
  { a: 61.9, b: 65.02, el: S.S13, cam: { z0: 1.0, z1: 1.22, y0: 0, y1: -40 } },
];
const L = (a: number | undefined, b: number | undefined, p: number) => (a ?? 0) + ((b ?? a ?? 0) - (a ?? 0)) * p;
const ease = (p: number) => 1 - Math.pow(1 - p, 2);

const Scene: React.FC<{ s: (typeof SC)[0]; i: number }> = ({ s, i }) => {
  const f = useCurrentFrame(); const d = Math.round((s.b - s.a) * FPS); const p = Math.min(1, f / d); const e = ease(p);
  const c = s.cam; const z = L(c.z0, c.z1, e); const pop = f < 4 ? 1 + (4 - f) * 0.012 : 1;
  const E = s.el;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <div style={{ width: 1080, height: 1920, transform: `translate(${L(c.x0, c.x1, e)}px, ${L(c.y0, c.y1, e)}px) rotate(${L(c.r0, c.r1, e)}deg) scale(${z * pop * 1.07})`, transformOrigin: "50% 50%" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920"><E f={f} d={d} p={p} /></svg>
      </div>
    </AbsoluteFill>
  );
};

const Captions: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const c = (CAPS as any[]).find((k) => t >= k.t && t < k.e);
  if (!c || t < 2.5) return null;
  const lf = (t - c.t) * FPS; const sc = interpolate(lf, [0, 3, 6], [0.7, 1.12, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 330 }}>
      <div style={{ transform: `scale(${sc})`, fontFamily: "Montserrat", fontWeight: 900, fontSize: 92, lineHeight: 1.05, textAlign: "center", color: C.yellow, textTransform: "uppercase", padding: "0 50px",
        WebkitTextStroke: "14px #14161f", paintOrder: "stroke fill", textShadow: "0 8px 0 #14161f" }}>{c.text}</div>
    </AbsoluteFill>
  );
};

const Poster: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS; if (t >= 2.5) return null;
  const sc = interpolate(f, [0, 6], [1.15, 1], { extrapolateRight: "clamp" });
  const st = (o: object) => ({ fontFamily: "Montserrat", fontWeight: 900, textAlign: "center" as const, textTransform: "uppercase" as const, ...o });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 150, transform: `scale(${sc})` }}>
      <div style={st({ color: "#fff", fontSize: 40, letterSpacing: 8, WebkitTextStroke: "8px #14161f", paintOrder: "stroke fill" })}>Sobreviventes impossíveis</div>
      <div style={st({ color: C.yellow, fontSize: 138, lineHeight: 1.0, marginTop: 24, WebkitTextStroke: "20px #14161f", paintOrder: "stroke fill", textShadow: "0 12px 0 #14161f", padding: "0 40px" })}>A menina que caiu 3 mil metros</div>
      <div style={{ position: "absolute", right: 70, bottom: 520, transform: "rotate(-9deg)", border: "10px solid #c8352f", color: "#c8352f", ...st({ fontSize: 76, padding: "6px 26px", background: "#f4e4c1cc" }) }}>História real</div>
    </AbsoluteFill>
  );
};

export const JulianeToon: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {SC.map((s, i) => (
      <Sequence key={i} from={Math.round(s.a * FPS)} durationInFrames={Math.round((s.b - s.a) * FPS) + (i === SC.length - 1 ? 2 : 0)}><Scene s={s} i={i} /></Sequence>
    ))}
    <Poster /><Captions />
  </AbsoluteFill>
);
