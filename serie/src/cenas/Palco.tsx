import {ThreeCanvas} from '@remotion/three';
import type {ReactNode} from 'react';
import {PCFShadowMap} from 'three';
import {Luz, type Horario} from '../cenarios/base';
import {cenarios, type NomeCenario} from '../cenarios';
import {ALTURA, LARGURA} from '../video';

// Toda cena 3D = cenário + horário + personagens e câmera
export const Palco = ({cenario, horario, children}: {cenario: NomeCenario; horario: Horario; children: ReactNode}) => {
  const Cenario = cenarios[cenario];
  return (
    <ThreeCanvas width={LARGURA} height={ALTURA} shadows={{type: PCFShadowMap}} camera={{fov: 38, position: [0, 1.4, 4.5]}}>
      <Luz horario={horario} />
      <Cenario />
      {children}
    </ThreeCanvas>
  );
};
