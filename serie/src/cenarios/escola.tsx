import {Bloco, Comodo} from './base';

export const Escola = () => (
  <>
    <Comodo chao="#b9b2a4" parede="#d8d2b8" />
    {[-1.9, -1.35, -0.8, -0.25].map((x) => <Bloco key={x} t={[0.5, 1.9, 0.4]} p={[x, 0.95, -2.3]} cor="#3f7f8c" />)}
    <Bloco t={[1.05, 2.4, 0.08]} p={[1.3, 1.2, -2.52]} cor="#2257a8" />
    <Bloco t={[0.08, 0.08, 0.08]} p={[0.9, 1.15, -2.45]} cor="#d8a93a" />
  </>
);
