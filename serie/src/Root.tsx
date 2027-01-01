import {Composition} from 'remotion';
import {Animacao} from './cenas/Animacao';
import {Cenarios} from './cenas/Cenarios';
import {Elenco} from './cenas/Elenco';
import {EpisodioVideo} from './cenas/Episodio';
import {Teste} from './cenas/Teste';
import {episodios} from './episodios';
import {Scene01} from './scenes/Scene01';
import {ALTURA, FPS, LARGURA} from './video';

const lista = [
  ['Teste', Teste, 4],
  ['Elenco', Elenco, 3],
  ['Animacao', Animacao, 11],
  ['Cenarios', Cenarios, 12],
  ['Serie3D', Scene01, 5],
] as const;

export const Root = () => (
  <>
    {lista.map(([id, componente, segundos]) => (
      <Composition key={id} id={id} component={componente} width={LARGURA} height={ALTURA} fps={FPS} durationInFrames={segundos * FPS} />
    ))}
    {episodios.map((e) => (
      <Composition key={e.id} id={e.id} component={EpisodioVideo} defaultProps={{episodio: e}} width={LARGURA} height={ALTURA} fps={FPS}
        durationInFrames={Math.round(e.cenas.reduce((s, c) => s + c.duracao, 0) * FPS)} />
    ))}
  </>
);
