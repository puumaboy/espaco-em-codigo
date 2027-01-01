import type {Expressao, Pose} from './pose';

// Tudo depende só do tempo t (segundos): o mesmo quadro sempre sai igual.
const piscada = (t: number) => {
  const fase = t % 3.2;
  return fase < 0.16 ? Math.sin((fase / 0.16) * Math.PI) : 0;
};

export const parado = (t: number, expressao: Expressao = 'neutro'): Pose => ({
  cabeca: {x: Math.sin(t * 0.9) * 0.03, y: Math.sin(t * 0.6) * 0.08},
  olhar: {x: Math.sin(t * 1.3) * 0.3, y: 0},
  piscar: piscada(t),
  boca: expressao === 'surpreso' || expressao === 'assustado' ? 0.7 : 0,
  expressao,
  bracoE: {ombro: Math.sin(t * 1.4) * 0.03, lado: 0.08, cotovelo: -0.12},
  bracoD: {ombro: -Math.sin(t * 1.4) * 0.03, lado: 0.08, cotovelo: -0.12},
  pernaE: {quadril: 0, joelho: 0},
  pernaD: {quadril: 0, joelho: 0},
  corpo: Math.sin(t * 1.8) * 0.006,
});

export const andando = (t: number, expressao: Expressao = 'neutro'): Pose => {
  const f = t * Math.PI * 1.8; // dois passos por ciclo
  const p = parado(t, expressao);
  return {
    ...p,
    bracoE: {ombro: Math.sin(f) * 0.5, lado: 0.07, cotovelo: -0.25},
    bracoD: {ombro: -Math.sin(f) * 0.5, lado: 0.07, cotovelo: -0.25},
    pernaE: {quadril: -Math.sin(f) * 0.5, joelho: Math.max(0, Math.cos(f)) * 0.8},
    pernaD: {quadril: Math.sin(f) * 0.5, joelho: Math.max(0, -Math.cos(f)) * 0.8},
    corpo: Math.abs(Math.cos(f)) * 0.03,
  };
};

export const acenando = (t: number): Pose => ({
  ...parado(t, 'feliz'),
  bracoD: {ombro: -0.2, lado: 2.1, cotovelo: -0.9 + Math.sin(t * 10) * 0.35},
});

// Boca mexendo enquanto fala (provisório; a sincronia com o áudio é a próxima etapa)
export const falando = (pose: Pose, t: number): Pose => ({
  ...pose,
  boca: Math.abs(Math.sin(t * 11) * Math.sin(t * 3.7)),
});
