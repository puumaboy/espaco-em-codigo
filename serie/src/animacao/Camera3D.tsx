import {useThree} from '@react-three/fiber';
import {useLayoutEffect} from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

export type Ponto = [number, number, number];

// Câmera que vai de um ponto a outro (aproximar ou afastar) olhando para um alvo.
// Para acompanhar um personagem, passe em "alvo" a posição dele no quadro atual e use seguir.
export const Camera3D = ({de, ate, alvo, seguir = false}: {de: Ponto; ate: Ponto; alvo: Ponto; seguir?: boolean}) => {
  const quadro = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const camera = useThree((s) => s.camera);
  const k = interpolate(quadro, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    easing: Easing.inOut(Easing.ease), extrapolateRight: 'clamp',
  });
  useLayoutEffect(() => {
    const [x, y, z] = de.map((v, i) => v + (ate[i] - v) * k);
    camera.position.set(x + (seguir ? alvo[0] : 0), y, z + (seguir ? alvo[2] : 0));
    camera.lookAt(...alvo);
    camera.updateMatrixWorld();
  });
  return null;
};
