import type {Figurino} from './tipos';

const pasta = 'characters/bryan/outfits';

// O primeiro é o padrão. Para criar um figurino novo, copie um bloco e mantenha aprovado: false até ver a imagem.
export const figurinosBryan: Figurino[] = [
  {
    id: 'casual-laranja', nome: 'Casual', categoria: 'casual', aprovado: true,
    referencia: 'characters/bryan/identity/bryan.png',
    pecas: {cima: {cor: '#e8640f'}, baixo: {cor: '#2f4d7a'}, pes: {cor: '#e8e4da'}},
  },
  {
    id: 'training-01', nome: 'Treino', categoria: 'training', aprovado: false,
    referencia: `${pasta}/training/training-01.png`,
    pecas: {cima: {cor: '#3d4654'}, baixo: {cor: '#20252e', tipo: 'shorts'}, meioes: '#20252e', pes: {cor: '#e8640f', tipo: 'chuteira'}},
  },
  {
    id: 'training_bib-01', nome: 'Treino com colete', categoria: 'training_bib', aprovado: false,
    referencia: `${pasta}/training_bib/training_bib-01.png`,
    pecas: {cima: {cor: '#3d4654'}, colete: '#d6e63a', baixo: {cor: '#20252e', tipo: 'shorts'}, meioes: '#20252e', pes: {cor: '#e8640f', tipo: 'chuteira'}},
  },
  {
    // Cores provisórias. Nome, cores e escudo do clube ainda serão definidos na história.
    id: 'club_uniform-01', nome: 'Uniforme do clube', categoria: 'club_uniform', aprovado: false,
    referencia: `${pasta}/club_uniform/club_uniform-01.png`,
    pecas: {cima: {cor: '#1f4fb8', faixa: '#f4f4f4', gola: '#f4f4f4'}, baixo: {cor: '#f4f4f4', tipo: 'shorts'}, meioes: '#1f4fb8', pes: {cor: '#17171a', tipo: 'chuteira'}},
  },
  {
    id: 'travel-01', nome: 'Viagem', categoria: 'travel', aprovado: false,
    referencia: `${pasta}/travel/travel-01.png`,
    pecas: {cima: {cor: '#56697a', mangas: 'longa', gola: '#3d4c5a'}, baixo: {cor: '#3d4c5a'}, pes: {cor: '#f4f4f4'}, mochila: '#e8640f'},
  },
  {
    id: 'social-01', nome: 'Social', categoria: 'social', aprovado: false,
    referencia: `${pasta}/social/social-01.png`,
    pecas: {cima: {cor: '#bcd3ea', mangas: 'longa', gola: '#d3e2f1'}, baixo: {cor: '#2b3240'}, pes: {cor: '#4a2c1a', tipo: 'sapato'}},
  },
  {
    id: 'formal-01', nome: 'Terno', categoria: 'formal', aprovado: false,
    referencia: `${pasta}/formal/formal-01.png`,
    pecas: {cima: {cor: '#f4f4f4', mangas: 'longa', gola: '#f4f4f4'}, paleto: '#1d2638', gravata: '#a8431a', baixo: {cor: '#1d2638'}, pes: {cor: '#111111', tipo: 'sapato'}},
  },
  {
    // Sem marca: preencha "marca" quando o patrocinador for definido na história.
    id: 'sponsors-01', nome: 'Patrocinadores', categoria: 'sponsors', aprovado: false,
    referencia: `${pasta}/sponsors/sponsors-01.png`,
    pecas: {cima: {cor: '#f4f4f4', faixa: '#9aa3ad'}, baixo: {cor: '#23262e'}, pes: {cor: '#f4f4f4'}},
  },
];
