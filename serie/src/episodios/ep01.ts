import type {Episodio, Fala, Id} from './tipos';

// f(quem, quando, quanto dura, texto, arquivo). O arquivo vai em public/audio/ep01/
const f = (quem: Id, em: number, dura: number, texto: string, arquivo: string, fora = false): Fala =>
  ({quem, em, dura, texto, fora, audio: `audio/ep01/${arquivo}.mp3`});

const porta = 'Faça o que quiser, M. Mas nunca abra a porta azul.';

export const ep01: Episodio = {
  id: 'ep01',
  titulo: 'A caixa',
  cenas: [
    {
      id: 'c1-gancho', duracao: 10, cenario: 'sotao', horario: 'tarde', momento: 'dia1-tarde', atividade: 'casa',
      camera: {de: [0.3, 1.6, 2.8], ate: [0, 1.5, 1.8], alvo: [0, 1.3, 0]},
      atores: [{quem: 'bryan', em: [0, 0, 0], expressao: 'surpreso'}],
      objetos: [{tipo: 'carta', em: [0, 1.05, 0.3]}],
      falas: [f('carla15', 1, 5, porta, 'c1_01_carla15', true)],
      letreiro: {texto: 'Um dia antes da mudança', em: 7},
    },
    {
      id: 'c2-briga', duracao: 18, cenario: 'cozinha', horario: 'manha', momento: 'dia1-manha', atividade: 'casa',
      camera: {de: [1.2, 1.9, 5.4], ate: [-0.4, 1.7, 4.7], alvo: [0, 1.1, 0]},
      atores: [
        {quem: 'carla', em: [-0.55, 0, 0], giro: 0.5},
        {quem: 'bryan', em: [0.55, 0, 0.1], giro: -0.5, expressao: 'triste'},
      ],
      objetos: [{tipo: 'caixa', em: [0, 0.25, 0.3]}],
      falas: [
        f('carla', 1, 3, 'Bryan, essa caixa não vai se arrumar sozinha.', 'c2_01_carla'),
        f('bryan', 4.5, 3, 'Nem eu pedi pra ela ir a lugar nenhum.', 'c2_02_bryan'),
        f('carla', 8, 2, 'A gente já conversou.', 'c2_03_carla'),
        f('bryan', 10.5, 2.5, 'Você conversou. Eu ouvi.', 'c2_04_bryan'),
        f('carla', 15, 2, 'O sótão. Agora.', 'c2_05_carla'),
      ],
    },
    {
      id: 'c3-despedida', duracao: 20, cenario: 'sotao', horario: 'tarde', momento: 'dia1-tarde', atividade: 'casa',
      camera: {de: [-0.8, 1.9, 5.4], ate: [0.4, 1.7, 4.7], alvo: [0, 1.1, 0]},
      atores: [
        {quem: 'pedro', em: [-1.3, 0, -0.3], ate: [-0.55, 0, 0], giro: 0.4, acao: 'andando', expressao: 'feliz'},
        {quem: 'bryan', em: [0.5, 0, 0], giro: -0.4},
      ],
      falas: [
        f('pedro', 3, 4, 'Cheguei pra ajudar. E pra roubar coisas de valor.', 'c3_01_pedro'),
        f('bryan', 7.5, 1.5, 'Tira isso.', 'c3_02_bryan'),
        f('pedro', 9.5, 2.5, 'São só trezentos quilômetros.', 'c3_03_pedro'),
        f('bryan', 12.5, 2, 'Trezentos e doze.', 'c3_04_bryan'),
        f('pedro', 15.5, 2, 'Você contou?', 'c3_05_pedro'),
      ],
    },
    {
      id: 'c4-caixa', duracao: 22, cenario: 'sotao', horario: 'tarde', momento: 'dia1-tarde', atividade: 'casa',
      camera: {de: [0, 2.6, 5.2], ate: [0, 2.2, 4.3], alvo: [0, 0.9, 0]},
      atores: [
        {quem: 'bryan', em: [-0.4, 0, 0], giro: 0.5, expressao: 'surpreso'},
        {quem: 'pedro', em: [0.5, 0, -0.1], giro: -0.5},
      ],
      objetos: [{tipo: 'lata', em: [0, 0.1, 0.4]}, {tipo: 'foto', em: [0, 1, 0.3]}],
      falas: [
        f('pedro', 7, 1.5, 'Quem é essa?', 'c4_01_pedro'),
        f('bryan', 9, 2, 'Essa é a minha mãe.', 'c4_02_bryan'),
        f('pedro', 12, 2.5, 'Sua mãe tinha cabelo azul?', 'c4_03_pedro'),
        f('bryan', 18, 3, 'Ela nunca falou de nenhuma M.', 'c4_04_bryan'),
      ],
    },
    {
      id: 'c5-quem-era', duracao: 25, cenario: 'sotao', horario: 'tarde', momento: 'dia1-tarde', atividade: 'casa',
      camera: {de: [0.8, 1.9, 5], ate: [0, 1.7, 4.1], alvo: [-0.1, 1.2, 0]},
      atores: [
        {quem: 'bryan', em: [-0.35, 0, 0.1], giro: 0.25, expressao: 'feliz'},
        {quem: 'pedro', em: [0.5, 0, -0.3], giro: -0.4, expressao: 'surpreso'},
      ],
      objetos: [{tipo: 'carta', em: [-0.3, 1.05, 0.4]}],
      falas: [
        f('carla15', 1, 6, 'M., hoje eu matei aula, cantei no telhado e não senti medo de nada.', 'c5_01_carla15', true),
        f('pedro', 7.5, 4, 'A sua mãe? A que plastifica a lista do mercado?', 'c5_02_pedro'),
        f('carla15', 12, 6, 'Se um dia eu virar uma adulta chata, você tem permissão pra me sacudir.', 'c5_03_carla15', true),
        f('bryan', 21, 3, 'Ela nunca mandou. Nenhuma.', 'c5_04_bryan'),
      ],
    },
    {
      id: 'c6-espiao', duracao: 15, cenario: 'sotao', horario: 'tarde', momento: 'dia1-tarde', atividade: 'casa',
      camera: {de: [0, 2, 5.8], ate: [0.3, 1.8, 5], alvo: [0, 1.1, 0]},
      atores: [
        {quem: 'ryan', em: [0.75, 0, -0.4], giro: -0.5, expressao: 'feliz'},
        {quem: 'bryan', em: [-0.5, 0, 0.1], giro: 0.5, expressao: 'assustado'},
      ],
      objetos: [{tipo: 'lata', em: [-0.5, 0.1, 0.6]}],
      falas: [
        f('ryan', 1, 2.5, 'Mãe! O Bryan tá lendo as suas coisas!', 'c6_01_ryan'),
        f('carla', 4, 1.5, 'Que coisas?', 'c6_02_carla', true),
        f('bryan', 6, 1.2, 'Dez reais.', 'c6_03_bryan'),
        f('ryan', 7.5, 1, 'Vinte.', 'c6_04_ryan'),
        f('bryan', 9, 1, 'Fechado.', 'c6_05_bryan'),
        f('ryan', 10.5, 2, 'Coisas de ninguém!', 'c6_06_ryan'),
      ],
    },
    {
      id: 'c7-porta-azul', duracao: 10, cenario: 'sotao', horario: 'tarde', momento: 'dia1-tarde', atividade: 'casa',
      camera: {de: [0.3, 1.6, 2.8], ate: [-0.3, 1.7, 3.6], alvo: [0, 1.25, 0]},
      atores: [
        {quem: 'bryan', em: [-0.3, 0, 0.2], expressao: 'assustado'},
        {quem: 'carla', em: [0.6, 0, -0.9], giro: -0.3, expressao: 'assustado'},
      ],
      objetos: [{tipo: 'carta', em: [-0.3, 1.05, 0.5]}, {tipo: 'chave', em: [-0.15, 0.05, 0.9]}],
      falas: [
        f('carla15', 0.5, 5, porta, 'c1_01_carla15', true),
        f('carla', 7, 2.5, 'Onde você achou isso?', 'c7_01_carla'),
      ],
    },
  ],
};
