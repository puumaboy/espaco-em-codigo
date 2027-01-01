import {Bloco, Comodo} from './base';

export const Cozinha = () => (
  <>
    <Comodo chao="#c9b8a0" parede="#dfe6da" />
    <Bloco t={[3.4, 0.9, 0.6]} p={[-0.8, 0.45, -2.2]} cor="#5c8a7a" />
    <Bloco t={[3.5, 0.08, 0.66]} p={[-0.8, 0.94, -2.2]} cor="#efe8dc" />
    <Bloco t={[3.4, 0.7, 0.35]} p={[-0.8, 2.2, -2.37]} cor="#5c8a7a" />
    <Bloco t={[0.8, 1.9, 0.7]} p={[1.9, 0.95, -2.1]} cor="#e9ecee" />
    <Bloco t={[0.6, 0.45, 0.5]} p={[-1.7, 0.23, -0.8]} cor="#b98a52" giro={0.4} />
  </>
);
