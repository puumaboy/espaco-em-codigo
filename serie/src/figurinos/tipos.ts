// Cada categoria tem uma pasta com o mesmo nome em public/characters/<personagem>/outfits/
export type Categoria = 'casual' | 'training' | 'training_bib' | 'club_uniform' | 'travel' | 'social' | 'formal' | 'sponsors';

// Só roupas e acessórios. Rosto, cabelo, pele e corpo ficam em src/personagens/ e não entram aqui.
export type Pecas = {
  cima: {cor: string; mangas?: 'curta' | 'longa'; gola?: string; faixa?: string};
  baixo: {cor: string; tipo?: 'calca' | 'shorts'};
  pes: {cor: string; tipo?: 'tenis' | 'chuteira' | 'sapato'};
  meioes?: string;
  colete?: string;
  paleto?: string;
  gravata?: string;
  mochila?: string;
};

export type Figurino = {
  id: string;
  nome: string;
  categoria: Categoria;
  aprovado: boolean; // só figurino aprovado entra em episódio
  marca?: string; // clube ou patrocinador definido na história
  referencia?: string; // imagem dentro de public/
  pecas: Pecas;
};
