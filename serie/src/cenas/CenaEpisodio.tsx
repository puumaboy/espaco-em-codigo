import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, getStaticFiles, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {PCFShadowMap} from 'three';
import {Camera3D, type Ponto} from '../animacao/Camera3D';
import {acenando, andando, falando, parado} from '../animacao/movimentos';
import type {Pose} from '../animacao/pose';
import {useBocaDoAudio} from '../audio/boca';
import {Luz} from '../cenarios/base';
import {cenarios} from '../cenarios';
import {ObjetoCena} from '../componentes/Objetos';
import type {Ator, Cena, Fala} from '../episodios/tipos';
import {elenco} from '../personagens';
import {Boneco} from '../personagens/Boneco';
import {ALTURA, LARGURA} from '../video';

export const existe = (arquivo: string) => getStaticFiles().some((a) => a.name === arquivo);

type Props = {ator: Ator; pose: Pose; posicao: Ponto};
const Corpo = ({ator, pose, posicao}: Props) => (
  <Boneco personagem={elenco[ator.quem]} pose={pose} posicao={posicao} giro={ator.giro ?? 0} figurino={ator.figurino} />
);
const ComAudio = ({fala, ...p}: Props & {fala: Fala}) => {
  const quadro = useCurrentFrame();
  const {fps} = useVideoConfig();
  const boca = useBocaDoAudio(fala.audio!, quadro - Math.round(fala.em * fps), fps);
  return <Corpo {...p} pose={{...p.pose, boca: Math.max(p.pose.boca * 0.3, boca)}} />;
};

const AtorEmCena = ({ator, cena}: {ator: Ator; cena: Cena}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const anda = ator.ate ? Math.min(1, t / 3) : 0; // caminha nos 3 primeiros segundos
  const posicao = ator.em.map((v, i) => v + ((ator.ate?.[i] ?? v) - v) * anda) as Ponto;
  let pose =
    ator.acao === 'andando' && anda < 1 ? andando(t, ator.expressao) :
    ator.acao === 'acenando' ? acenando(t) : parado(t, ator.expressao);
  const fala = cena.falas?.find((f) => f.quem === ator.quem && !f.fora && t >= f.em && t < f.em + f.dura);
  if (fala?.audio && existe(fala.audio)) return <ComAudio ator={ator} pose={pose} posicao={posicao} fala={fala} />;
  if (fala) pose = falando(pose, t); // sem áudio ainda: boca de ensaio
  return <Corpo ator={ator} pose={pose} posicao={posicao} />;
};

const Texto = ({children, topo}: {children: string; topo?: boolean}) => (
  <AbsoluteFill style={{justifyContent: topo ? 'flex-start' : 'flex-end', alignItems: 'center', padding: topo ? '220px 70px' : '0 70px 330px'}}>
    <div style={{fontFamily: 'Arial, sans-serif', fontSize: 54, fontWeight: 700, color: 'white', textAlign: 'center', textShadow: '0 3px 12px #000, 0 0 4px #000'}}>
      {children}
    </div>
  </AbsoluteFill>
);

export const CenaEpisodio = ({cena}: {cena: Cena}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const Cenario = cenarios[cena.cenario];
  const legenda = cena.falas?.find((f) => t >= f.em && t < f.em + f.dura);
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      <ThreeCanvas width={LARGURA} height={ALTURA} shadows={{type: PCFShadowMap}} camera={{fov: 38}}>
        <Luz horario={cena.horario} />
        <Cenario />
        <Camera3D {...cena.camera} />
        {cena.atores.map((a) => <AtorEmCena key={a.quem} ator={a} cena={cena} />)}
        {cena.objetos?.map((o, i) => <ObjetoCena key={i} {...o} />)}
      </ThreeCanvas>
      {legenda && <Texto>{legenda.texto}</Texto>}
      {cena.letreiro && t >= cena.letreiro.em && <Texto topo>{cena.letreiro.texto}</Texto>}
      {[...(cena.falas ?? []), ...(cena.efeitos ?? [])].map((s, i) =>
        s.audio && existe(s.audio) ? (
          <Sequence key={i} from={Math.round(s.em * fps)}>
            <Audio src={staticFile(s.audio)} volume={'volume' in s ? s.volume : 1} />
          </Sequence>
        ) : null,
      )}
    </AbsoluteFill>
  );
};
