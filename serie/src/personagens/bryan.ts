import type {Personagem} from './tipos';

// Identidade permanente: rosto, cabelo, pele e corpo não mudam. As roupas ficam em src/figurinos/bryan.ts
export const bryan: Personagem = {
  id: 'bryan', nome: 'Bryan', idade: 15, altura: 1.65, ombros: 0.38,
  pele: '#d9935f', cabelo: {cor: '#4a2a18', estilo: 'cacheado'}, olhos: '#3a2012',
  referencia: 'characters/bryan/identity/bryan.png',
};
