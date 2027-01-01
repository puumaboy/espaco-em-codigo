import type {ReactNode} from 'react';
import type {Expressao, Pose} from '../animacao/pose';
import {vestir} from '../figurinos';
import type {Pecas} from '../figurinos/tipos';
import type {Personagem} from './tipos';

// Boneco PROVISÓRIO: articulado, com as cores e proporções do personagem. Não é o rosto oficial.
const Bola = ({r, cor, p, s}: {r: number; cor: string; p?: [number, number, number]; s?: [number, number, number]}) => (
  <mesh position={p} scale={s} castShadow>
    <sphereGeometry args={[r, 24, 24]} />
    <meshStandardMaterial color={cor} roughness={0.75} />
  </mesh>
);
// osso que desce a partir da articulação
const Osso = ({c, r, cor, children}: {c: number; r: number; cor: string; children?: ReactNode}) => (
  <>
    <mesh position={[0, -c / 2, 0]} castShadow>
      <capsuleGeometry args={[r, c, 8, 16]} />
      <meshStandardMaterial color={cor} roughness={0.8} />
    </mesh>
    <group position={[0, -c, 0]}>{children}</group>
  </>
);

const rostos: Record<Expressao, {sobrancelha: number; altura: number; curva: number}> = {
  neutro: {sobrancelha: 0, altura: 0, curva: 0.3},
  feliz: {sobrancelha: 0, altura: 0.008, curva: 1},
  triste: {sobrancelha: 0.35, altura: 0, curva: -0.8},
  surpreso: {sobrancelha: 0, altura: 0.025, curva: 0},
  bravo: {sobrancelha: -0.45, altura: -0.008, curva: -0.5},
  assustado: {sobrancelha: 0.3, altura: 0.022, curva: -0.3},
};

const Rosto = ({p, pose}: {p: Personagem; pose: Pose}) => {
  const r = rostos[pose.expressao];
  return (
    <>
      {[-1, 1].map((l) => (
        <group key={l} position={[l * 0.05, 0.015, 0.125]}>
          <group scale={[1, Math.max(0.08, 1 - pose.piscar), 1]}>
            <Bola r={0.032} cor="#ffffff" s={[1, 1.1, 0.6]} />
            <Bola r={0.018} cor={p.olhos} p={[pose.olhar.x * 0.01, pose.olhar.y * 0.01, 0.018]} />
          </group>
          <mesh position={[0, 0.048 + r.altura, 0.015]} rotation={[0, 0, l * r.sobrancelha]}>
            <boxGeometry args={[0.058, 0.012, 0.012]} />
            <meshStandardMaterial color={p.cabelo.cor} />
          </mesh>
          {p.oculos && (
            <mesh position={[0, 0, 0.035]}>
              <torusGeometry args={[0.042, 0.005, 8, 24]} />
              <meshStandardMaterial color="#111111" />
            </mesh>
          )}
        </group>
      ))}
      <Bola r={0.018} cor={p.pele} p={[0, -0.025, 0.143]} />
      {pose.boca > 0.05 ? (
        <Bola r={0.03} cor="#5c1f1c" p={[0, -0.075, 0.12]} s={[1, 0.2 + pose.boca * 0.8, 0.5]} />
      ) : (
        <mesh position={[0, -0.072 - r.curva * 0.012, 0.135]} rotation={[0, 0, r.curva >= 0 ? Math.PI : 0]}>
          <torusGeometry args={[0.03, 0.005, 8, 16, Math.PI * (0.25 + Math.abs(r.curva) * 0.5)]} />
          <meshStandardMaterial color="#7a2e28" />
        </mesh>
      )}
    </>
  );
};

const Cabelo = ({p}: {p: Personagem}) => {
  const {cor, estilo, pontas} = p.cabelo;
  const mechas: [number, number, number][] = [];
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4;
    const y = 0.13 - (i / 26) * 0.07;
    const raio = Math.sqrt(Math.max(0, 0.022 - y * y));
    const z = Math.cos(a) * raio - 0.02;
    mechas.push([Math.sin(a) * raio, y, z > 0.08 ? 0.08 : z]);
  }
  return (
    <>
      <Bola r={0.152} cor={cor} p={[0, 0.035, -0.025]} />
      {estilo !== 'curto' && mechas.map((m, i) => <Bola key={i} r={estilo === 'cacheado' ? 0.055 : 0.04} cor={cor} p={m} />)}
      {estilo === 'ondulado' &&
        [-1, 1].map((l) => (
          <group key={l}>
            <Bola r={0.07} cor={cor} p={[l * 0.125, -0.06, -0.04]} s={[1, 1.5, 1]} />
            <Bola r={0.06} cor={pontas ?? cor} p={[l * 0.13, -0.17, -0.04]} />
          </group>
        ))}
    </>
  );
};

// Peças que vão por cima do tronco, no mesmo corpo
const Tronco = ({r, c, y, cor}: {r: number; c: number; y: number; cor: string}) => (
  <mesh position={[0, y, 0]} castShadow>
    <capsuleGeometry args={[r, c, 8, 24]} />
    <meshStandardMaterial color={cor} roughness={0.85} />
  </mesh>
);
const Placa = ({t, p, cor, giro = 0}: {t: [number, number, number]; p: [number, number, number]; cor: string; giro?: number}) => (
  <mesh position={p} rotation={[0, 0, giro]} castShadow>
    <boxGeometry args={t} />
    <meshStandardMaterial color={cor} roughness={0.85} />
  </mesh>
);
const Camadas = ({v}: {v: Pecas}) => (
  <>
    {v.cima.faixa && (
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.132, 0.132, 0.07, 32, 1, true]} />
        <meshStandardMaterial color={v.cima.faixa} roughness={0.85} />
      </mesh>
    )}
    {v.cima.gola && (
      <mesh position={[0, 0.265, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.052, 0.018, 10, 24]} />
        <meshStandardMaterial color={v.cima.gola} roughness={0.85} />
      </mesh>
    )}
    {v.colete && <Tronco r={0.139} c={0.22} y={0.02} cor={v.colete} />}
    {v.paleto && (
      <>
        <Tronco r={0.138} c={0.3} y={-0.01} cor={v.paleto} />
        <Placa t={[0.075, 0.24, 0.02]} p={[0, 0.08, 0.132]} cor={v.cima.cor} />
        {[-1, 1].map((l) => <Placa key={l} t={[0.035, 0.25, 0.02]} p={[l * 0.042, 0.08, 0.137]} cor={v.paleto!} giro={l * -0.12} />)}
      </>
    )}
    {v.gravata && <Placa t={[0.026, 0.22, 0.016]} p={[0, 0.085, 0.14]} cor={v.gravata} />}
    {v.mochila && (
      <>
        <Placa t={[0.22, 0.32, 0.14]} p={[0, 0.03, -0.2]} cor={v.mochila} />
        {[-1, 1].map((l) => <Placa key={l} t={[0.024, 0.26, 0.02]} p={[l * 0.085, 0.08, 0.1]} cor={v.mochila!} />)}
      </>
    )}
  </>
);

export const Boneco = ({personagem: p, pose, posicao = [0, 0, 0], giro = 0, figurino}: {
  personagem: Personagem; pose: Pose; posicao?: [number, number, number]; giro?: number; figurino?: string;
}) => {
  const v = vestir(p.id, figurino).pecas;
  const shorts = v.baixo.tipo === 'shorts';
  const manga = v.paleto ?? v.cima.cor;
  const e = p.altura / 1.65;
  const meio = p.ombros / 2;
  return (
    <group position={posicao} rotation={[0, giro, 0]} scale={e}>
      <group position={[0, pose.corpo, 0]}>
        {([['E', -1, pose.pernaE], ['D', 1, pose.pernaD]] as const).map(([k, l, q]) => (
          <group key={k} position={[l * 0.09, 0.82, 0]} rotation={[q.quadril, 0, 0]}>
            {shorts && <Osso c={0.2} r={0.085} cor={v.baixo.cor} />}
            <Osso c={0.38} r={shorts ? 0.062 : 0.07} cor={shorts ? p.pele : v.baixo.cor}>
              <group rotation={[q.joelho, 0, 0]}>
                <Osso c={0.38} r={0.06} cor={v.meioes ?? (shorts ? p.pele : v.baixo.cor)}>
                  <Bola r={0.07} cor={v.pes.cor} p={[0, 0, 0.04]} s={v.pes.tipo === 'sapato' ? [0.85, 0.6, 1.75] : [1, 0.75, 1.6]} />
                  {v.pes.tipo === 'chuteira' && [-0.03, 0.06, 0.12].map((z) => <Bola key={z} r={0.014} cor="#f4f4f4" p={[0, -0.05, z]} />)}
                </Osso>
              </group>
            </Osso>
          </group>
        ))}
        <mesh position={[0, 1.06, 0]} scale={[p.ombros / 0.3, 1, 0.75]} castShadow>
          <capsuleGeometry args={[0.13, 0.3, 8, 24]} />
          <meshStandardMaterial color={v.cima.cor} roughness={0.85} />
          <Camadas v={v} />
        </mesh>
        {([['E', -1, pose.bracoE], ['D', 1, pose.bracoD]] as const).map(([k, l, b]) => (
          <group key={k} position={[l * (meio + 0.02), 1.24, 0]} rotation={[b.ombro, 0, l * b.lado]}>
            <Bola r={0.065} cor={manga} />
            <Osso c={0.26} r={0.048} cor={manga}>
              <group rotation={[b.cotovelo, 0, 0]}>
                <Osso c={0.23} r={v.cima.mangas === 'longa' ? 0.044 : 0.038} cor={v.cima.mangas === 'longa' ? manga : p.pele}>
                  <Bola r={0.046} cor={p.pele} />
                </Osso>
              </group>
            </Osso>
          </group>
        ))}
        <group position={[0, 1.34, 0]} rotation={[pose.cabeca.x, pose.cabeca.y, 0]}>
          <Osso c={0.04} r={0.045} cor={p.pele} />
          <group position={[0, 0.15, 0]}>
            <Bola r={0.14} cor={p.pele} s={[0.97, 1.05, 0.97]} />
            <Cabelo p={p} />
            <Rosto p={p} pose={pose} />
            {p.argolas && [-1, 1].map((l) => (
              <mesh key={l} position={[l * 0.142, -0.06, 0.03]} rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[0.028, 0.004, 8, 20]} />
                <meshStandardMaterial color="#d8a93a" metalness={0.7} roughness={0.3} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
};
