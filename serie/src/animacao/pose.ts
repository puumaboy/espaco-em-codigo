// A pose é o estado do corpo num quadro. O boneco (ou um modelo .glb no futuro) só obedece a ela.
export type Expressao = 'neutro' | 'feliz' | 'triste' | 'surpreso' | 'bravo' | 'assustado';

export type Pose = {
  cabeca: {x: number; y: number}; // radianos: x = abaixar, y = virar
  olhar: {x: number; y: number}; // -1 a 1
  piscar: number; // 0 aberto, 1 fechado
  boca: number; // 0 fechada, 1 aberta
  expressao: Expressao;
  bracoE: {ombro: number; lado: number; cotovelo: number};
  bracoD: {ombro: number; lado: number; cotovelo: number};
  pernaE: {quadril: number; joelho: number};
  pernaD: {quadril: number; joelho: number};
  corpo: number; // sobe e desce, em metros
};
