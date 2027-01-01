export type Cabelo = 'cacheado' | 'ondulado' | 'curto';

// Quem o personagem é. O que ele veste fica em src/figurinos/
export type Personagem = {
  id: string;
  nome: string;
  idade: number;
  altura: number; // metros
  ombros: number; // largura em metros
  pele: string;
  cabelo: {cor: string; estilo: Cabelo; pontas?: string};
  olhos: string;
  oculos?: boolean;
  argolas?: boolean;
  referencia?: string; // imagem oficial, dentro de public/
  modelo?: string; // futuro: arquivo .glb dentro de public/
};
