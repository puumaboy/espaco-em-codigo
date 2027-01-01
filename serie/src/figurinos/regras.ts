import type {Categoria} from './tipos';

// O que o Bryan pode vestir em cada atividade
export const regras = {
  casa: ['casual', 'travel'],
  escola: ['casual'],
  passeio: ['casual'],
  amigos: ['casual'],
  treino: ['training', 'training_bib'],
  partida: ['club_uniform'],
  viagem: ['travel'],
  hotel: ['travel', 'casual'],
  concentracao: ['travel'],
  jantar: ['social', 'casual'],
  reuniao: ['social'],
  cerimonia: ['formal'],
  premiacao: ['formal'],
  campanha: ['sponsors'],
} satisfies Record<string, Categoria[]>;

export type Atividade = keyof typeof regras;
