import type {Objeto} from '../episodios/tipos';

const Caixa = ({t, cor, p = [0, 0, 0]}: {t: [number, number, number]; cor: string; p?: [number, number, number]}) => (
  <mesh position={p} castShadow>
    <boxGeometry args={t} />
    <meshStandardMaterial color={cor} />
  </mesh>
);

export const ObjetoCena = ({tipo, em}: Objeto) => (
  <group position={em}>
    {tipo === 'carta' && <Caixa t={[0.22, 0.16, 0.01]} cor="#e8d7a6" />}
    {tipo === 'foto' && <Caixa t={[0.18, 0.22, 0.01]} cor="#f4efe6" />}
    {tipo === 'caixa' && <Caixa t={[0.55, 0.45, 0.45]} cor="#b98a52" />}
    {tipo === 'lata' && (
      <>
        <Caixa t={[0.34, 0.14, 0.24]} cor="#7d8a90" />
        <Caixa t={[0.36, 0.03, 0.03]} cor="#b3231f" p={[0, 0.09, 0]} />
      </>
    )}
    {tipo === 'chave' && (
      <group rotation={[-Math.PI / 2, 0, 0.5]}>
        <mesh>
          <torusGeometry args={[0.035, 0.01, 8, 20]} />
          <meshStandardMaterial color="#2a66a8" metalness={0.5} roughness={0.6} />
        </mesh>
        <Caixa t={[0.11, 0.015, 0.012]} cor="#2a66a8" p={[0.09, 0, 0]} />
        <Caixa t={[0.015, 0.035, 0.012]} cor="#2a66a8" p={[0.135, -0.02, 0]} />
      </group>
    )}
  </group>
);
