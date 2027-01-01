import {figurinosBryan} from './bryan';
import {figurinosCarla, figurinosCarla15, figurinosPedro, figurinosRyan} from './elenco';
import type {Figurino} from './tipos';

export const guardaRoupa: Record<string, Figurino[]> = {
  bryan: figurinosBryan,
  carla: figurinosCarla,
  carla15: figurinosCarla15,
  ryan: figurinosRyan,
  pedro: figurinosPedro,
};

// Sem id, devolve o figurino padrão (o primeiro da lista)
export const vestir = (quem: string, id?: string): Figurino => {
  const lista = guardaRoupa[quem] ?? [];
  const achado = id ? lista.find((f) => f.id === id) : lista[0];
  if (!achado) throw new Error(`Figurino "${id ?? 'padrão'}" não existe no guarda-roupa de ${quem}`);
  return achado;
};
