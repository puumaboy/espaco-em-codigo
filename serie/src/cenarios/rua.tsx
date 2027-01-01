import {Bloco} from './base';

export const Rua = () => (
  <>
    <Bloco t={[12, 0.1, 14]} p={[0, -0.06, -1]} cor="#55565c" />
    <Bloco t={[12, 0.14, 2.4]} p={[0, -0.05, 0]} cor="#b7b2a8" />
    {[['#c96f4a', -3.2, 3.4], ['#e0c27a', -0.9, 2.8], ['#6f93a8', 1.4, 3.8], ['#9a7fa8', 3.6, 3]].map(([cor, x, h]) => (
      <group key={x}>
        <Bloco t={[2.1, h as number, 1]} p={[x as number, (h as number) / 2, -3.4]} cor={cor as string} />
        <Bloco t={[0.6, 0.7, 0.05]} p={[x as number, 1.6, -2.88]} cor="#2c3e50" />
      </group>
    ))}
    <Bloco t={[0.08, 2.6, 0.08]} p={[2, 1.3, -1]} cor="#33363c" />
  </>
);
