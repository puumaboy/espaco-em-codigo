import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Camera3D} from '../animacao/Camera3D';
import {parado} from '../animacao/movimentos';
import {elenco} from '../personagens';
import {Boneco} from '../personagens/Boneco';
import {Palco} from './Palco';

export const Elenco = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const lugares: [number, number, number][] = [[-0.45, 0, 0.9], [0.45, 0, 0.9], [-0.85, 0, -0.6], [0, 0, -0.8], [0.85, 0, -0.6]];
  return (
    <Palco cenario="sala" horario="manha">
      <Camera3D de={[0, 2.6, 7]} ate={[0, 2.4, 6.2]} alvo={[0, 1, 0]} />
      {[elenco.bryan, elenco.carla15, elenco.carla, elenco.ryan, elenco.pedro].map((p, i) => (
        <Boneco key={p.id} personagem={p} pose={parado(t + i, 'feliz')} posicao={lugares[i]} />
      ))}
    </Palco>
  );
};
