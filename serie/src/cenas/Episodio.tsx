import {AbsoluteFill, Audio, Series, staticFile, useVideoConfig} from 'remotion';
import type {Episodio} from '../episodios/tipos';
import {CenaEpisodio, existe} from './CenaEpisodio';

export const EpisodioVideo = ({episodio}: {episodio: Episodio}) => {
  const {fps} = useVideoConfig();
  const musica = `audio/${episodio.id}/musica.mp3`;
  return (
    <AbsoluteFill>
      <Series>
        {episodio.cenas.map((cena) => (
          <Series.Sequence key={cena.id} durationInFrames={Math.round(cena.duracao * fps)}>
            <CenaEpisodio cena={cena} />
          </Series.Sequence>
        ))}
      </Series>
      {existe(musica) && <Audio src={staticFile(musica)} volume={0.15} loop />}
    </AbsoluteFill>
  );
};
