import type {Ponto} from '../animacao/Camera3D';
import type {Expressao} from '../animacao/pose';
import type {Horario} from '../cenarios/base';
import type {NomeCenario} from '../cenarios';
import type {Atividade} from '../figurinos/regras';
import type {elenco} from '../personagens';

export type Id = keyof typeof elenco;

export type Ator = {quem: Id; em: Ponto; ate?: Ponto; giro?: number; acao?: 'parado' | 'andando' | 'acenando'; expressao?: Expressao; figurino?: string}; // sem figurino = roupa padrão
export type Fala = {quem: Id; texto: string; em: number; dura: number; audio?: string; fora?: boolean}; // segundos dentro da cena; fora = voz sem boca em cena
export type Efeito = {audio: string; em: number; volume?: number};
export type Objeto = {tipo: 'carta' | 'chave' | 'lata' | 'caixa' | 'foto'; em: Ponto};

export type Cena = {
  id: string;
  duracao: number; // segundos
  cenario: NomeCenario;
  horario: Horario;
  momento: string; // quando acontece na história: no mesmo momento ninguém troca de roupa
  atividade: Atividade;
  camera: {de: Ponto; ate: Ponto; alvo: Ponto};
  atores: Ator[];
  falas?: Fala[];
  efeitos?: Efeito[];
  objetos?: Objeto[];
  letreiro?: {texto: string; em: number};
};
export type Episodio = {id: string; titulo: string; cenas: Cena[]};
