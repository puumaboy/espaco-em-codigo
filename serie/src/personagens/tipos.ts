export type Cabelo = 'cacheado' | 'ondulado' | 'curto';

export type Personagem = {
  id: string;
  nome: string;
  idade: number;
  altura: number; // metros
  ombros: number; // largura em metros
  pele: string;
  cabelo: {cor: string; estilo: Cabelo; pontas?: string};
  olhos: string;
  blusa: string;
  calca: string;
  sapato: string;
  oculos?: boolean;
  argolas?: boolean;
  referencia?: string; // imagem oficial, dentro de public/
  modelo?: string; // futuro: arquivo .glb dentro de public/
};
