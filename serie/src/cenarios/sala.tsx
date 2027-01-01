import {Bloco, Comodo} from './base';

export const Sala = () => (
  <>
    <Comodo chao="#9a7350" parede="#e3cdb2" />
    <Bloco t={[2.2, 0.45, 0.8]} p={[-0.7, 0.25, -1.9]} cor="#7d3f4a" />
    <Bloco t={[2.2, 0.6, 0.25]} p={[-0.7, 0.7, -2.3]} cor="#7d3f4a" />
    <Bloco t={[0.9, 0.5, 0.4]} p={[1.7, 0.25, -2.2]} cor="#4d3019" />
    <Bloco t={[1, 0.7, 0.04]} p={[-0.7, 2.1, -2.52]} cor="#3f6f8f" />
  </>
);
