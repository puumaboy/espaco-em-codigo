import {Bloco, Comodo} from './base';

export const Sotao = () => (
  <>
    <Comodo chao="#6b4526" parede="#8a6242" />
    {[-1.8, 0, 1.8].map((x) => <Bloco key={x} t={[0.16, 3.6, 0.16]} p={[x, 1.8, -2.45]} cor="#4d3019" />)}
    <Bloco t={[0.8, 0.6, 0.7]} p={[-1.6, 0.3, -1.6]} cor="#b98a52" giro={0.3} />
    <Bloco t={[0.6, 0.5, 0.6]} p={[-1.55, 0.85, -1.6]} cor="#a97b45" giro={-0.2} />
    <Bloco t={[1, 0.7, 0.8]} p={[1.6, 0.35, -1.4]} cor="#b98a52" giro={-0.4} />
    <Bloco t={[0.9, 0.9, 0.05]} p={[0.9, 2.2, -2.52]} cor="#ffd9a0" />
  </>
);
