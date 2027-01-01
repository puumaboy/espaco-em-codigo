import {useAudioData, visualizeAudio} from '@remotion/media-utils';
import {staticFile} from 'remotion';

// Abertura da boca (0 a 1) pelo volume do áudio. Não reconhece cada fonema.
export const useBocaDoAudio = (arquivo: string, quadro: number, fps: number) => {
  const dados = useAudioData(staticFile(arquivo));
  if (!dados || quadro < 0 || quadro / fps >= dados.durationInSeconds) return 0;
  const faixas = visualizeAudio({audioData: dados, frame: quadro, fps, numberOfSamples: 32, smoothing: true});
  const media = faixas.slice(0, 12).reduce((a, b) => a + b, 0) / 12;
  return Math.min(1, Math.sqrt(media) * 2.5);
};
