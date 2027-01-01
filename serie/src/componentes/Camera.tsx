import type {ReactNode} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

// Aproximação lenta: a escala vai de "de" até "ate" durante a cena
export const Camera = ({de = 1, ate = 1.15, children}: {de?: number; ate?: number; children: ReactNode}) => {
  const quadro = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const escala = interpolate(quadro, [0, durationInFrames - 1], [de, ate], {easing: Easing.inOut(Easing.ease)});
  return <AbsoluteFill style={{transform: `scale(${escala})`}}>{children}</AbsoluteFill>;
};
