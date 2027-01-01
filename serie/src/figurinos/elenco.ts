import type {Figurino} from './tipos';

const unico = (quem: string, cima: string, baixo: string, pes: string): Figurino[] => [
  {id: `casual-${quem}`, nome: 'Casual', categoria: 'casual', aprovado: true, pecas: {cima: {cor: cima}, baixo: {cor: baixo}, pes: {cor: pes}}},
];

// Roupas originais dos outros personagens
export const figurinosCarla = unico('carla', '#eee3d2', '#2f4d7a', '#5a3a22');
export const figurinosCarla15 = unico('carla15', '#3f689c', '#2f4d7a', '#1d1a1a');
export const figurinosRyan = unico('ryan', '#17171a', '#23262e', '#111111');
export const figurinosPedro = unico('pedro', '#1e4a35', '#2f4d7a', '#222222');
