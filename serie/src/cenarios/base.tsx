import type {Ponto} from '../animacao/Camera3D';

export const Bloco = ({t, p, cor, giro = 0, sombra = true}: {t: Ponto; p: Ponto; cor: string; giro?: number; sombra?: boolean}) => (
  <mesh position={p} rotation={[0, giro, 0]} castShadow={sombra} receiveShadow>
    <boxGeometry args={t} />
    <meshStandardMaterial color={cor} roughness={0.9} />
  </mesh>
);

// As mesmas três luzes em todos os episódios: escolha só o horário
export const luzes = {
  manha: {ceu: '#cfe4f5', sol: '#fff4dc', forca: 2.4, ambiente: 1.1, direcao: [3, 4, 3] as Ponto},
  tarde: {ceu: '#3b2114', sol: '#ff9a45', forca: 2.6, ambiente: 1.2, direcao: [-4, 2.6, 2] as Ponto},
  noite: {ceu: '#0c1226', sol: '#8aa8ff', forca: 1.4, ambiente: 0.5, direcao: [2, 4, 2] as Ponto},
};
export type Horario = keyof typeof luzes;

export const Luz = ({horario}: {horario: Horario}) => {
  const l = luzes[horario];
  return (
    <>
      <color attach="background" args={[l.ceu]} />
      <fog attach="fog" args={[l.ceu, 7, 18]} />
      <hemisphereLight args={['#ffffff', '#4a3527', l.ambiente]} />
      <directionalLight position={l.direcao} color={l.sol} intensity={l.forca} castShadow
        shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6}
        shadow-camera-top={6} shadow-camera-bottom={-6} shadow-bias={-0.0005} />
    </>
  );
};

export const Comodo = ({chao, parede}: {chao: string; parede: string}) => (
  <>
    <Bloco t={[7, 0.1, 9]} p={[0, -0.05, 1]} cor={chao} />
    <Bloco t={[7, 3.6, 0.1]} p={[0, 1.8, -2.6]} cor={parede} sombra={false} />
    <Bloco t={[0.1, 3.6, 9]} p={[-2.6, 1.8, 1]} cor={parede} sombra={false} />
    <Bloco t={[0.1, 3.6, 9]} p={[2.6, 1.8, 1]} cor={parede} sombra={false} />
  </>
);
