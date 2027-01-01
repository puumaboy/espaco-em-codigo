import {Series, useVideoConfig} from 'remotion';
import {Camera3D} from '../animacao/Camera3D';
import {cenarios, type NomeCenario} from '../cenarios';
import {Palco} from './Palco';

export const Cenarios = () => {
  const {fps} = useVideoConfig();
  return (
    <Series>
      {(Object.keys(cenarios) as NomeCenario[]).map((nome) => (
        <Series.Sequence key={nome} durationInFrames={2 * fps}>
          <Palco cenario={nome} horario={nome === 'sotao' ? 'tarde' : 'manha'}>
            <Camera3D de={[1.2, 2.4, 8]} ate={[-0.8, 2.1, 7]} alvo={[0, 1.1, -1]} />
          </Palco>
        </Series.Sequence>
      ))}
    </Series>
  );
};
