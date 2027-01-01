import {Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {Camera3D} from '../animacao/Camera3D';
import {acenando, andando, falando, parado} from '../animacao/movimentos';
import type {Expressao} from '../animacao/pose';
import {elenco} from '../personagens';
import {Boneco} from '../personagens/Boneco';
import {Palco} from './Palco';

const Anda = () => {
  const {fps, durationInFrames} = useVideoConfig();
  const q = useCurrentFrame();
  const z = -1.6 + (q / durationInFrames) * 2.4;
  return (
    <Palco cenario="rua" horario="tarde">
      <Camera3D de={[1.2, 1.5, 3.6]} ate={[-0.6, 1.4, 3.2]} alvo={[0, 0.95, z]} seguir />
      <Boneco personagem={elenco.bryan} pose={andando(q / fps)} posicao={[0, 0, z]} />
    </Palco>
  );
};
const Acena = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  return (
    <Palco cenario="quarto" horario="manha">
      <Camera3D de={[0, 1.4, 2.6]} ate={[0, 1.4, 4.2]} alvo={[0, 1.05, 0]} />
      <Boneco personagem={elenco.carla15} pose={acenando(t)} />
    </Palco>
  );
};
const Reage = () => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const exp: Expressao = t < 1 ? 'neutro' : t < 2 ? 'surpreso' : t < 3 ? 'triste' : 'bravo';
  return (
    <Palco cenario="sotao" horario="tarde">
      <Camera3D de={[0.4, 1.55, 1.9]} ate={[0, 1.52, 1.25]} alvo={[0, 1.47, 0]} />
      <Boneco personagem={elenco.bryan} pose={t > 2 ? falando(parado(t, exp), t) : parado(t, exp)} />
    </Palco>
  );
};

export const Animacao = () => {
  const {fps} = useVideoConfig();
  return (
    <>
      <Sequence durationInFrames={4 * fps}><Anda /></Sequence>
      <Sequence from={4 * fps} durationInFrames={3 * fps}><Acena /></Sequence>
      <Sequence from={7 * fps} durationInFrames={4 * fps}><Reage /></Sequence>
    </>
  );
};
