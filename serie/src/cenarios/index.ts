import {Cozinha} from './cozinha';
import {Escola} from './escola';
import {Quarto} from './quarto';
import {Rua} from './rua';
import {Sala} from './sala';
import {Sotao} from './sotao';

export const cenarios = {sotao: Sotao, cozinha: Cozinha, quarto: Quarto, sala: Sala, escola: Escola, rua: Rua};
export type NomeCenario = keyof typeof cenarios;
