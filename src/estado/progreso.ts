import { COMPANEROS, ORDEN_COMPANEROS, type Desbloqueo, type IdCompanero } from '../datos/companeros';
import type { IdRival } from '../datos/rivales';
import { almacenDelNavegador, cargarConVersion, guardarConVersion, type Almacen } from './guardado';
import { nivelDe, type Libreta } from './libreta';

/**
 * Lo que se queda de una gira a otra, además de la Libreta: los compañeros desbloqueados y lo
 * que hace falta contar para desbloquearlos (docs/gira.md, «Compañeros»). Cuentan la gira y el
 * duelo suelto, salvo lo que es de la gira (órdagos en una misma gira, llegar a una arena,
 * completarla). Se guarda aparte, como la Libreta.
 */

export const VERSION_PROGRESO = 1;
const CLAVE = 'ordago.progreso';

export interface Progreso {
  /** Compañeros desbloqueados, además de los del principio. */
  companeros: IdCompanero[];
  /** Órdagos ganados en total, en la gira y en los duelos sueltos (el Veterano). */
  ordagosGanados: number;
}

export const progresoVacio = (): Progreso => ({ companeros: [], ordagosGanados: 0 });

export const esInicial = (id: IdCompanero) => COMPANEROS[id].desbloqueo.tipo === 'inicial';

/** Los compañeros que puedes llevar: los del principio y los desbloqueados, en el orden de siempre. */
export function desbloqueados(companeros: readonly IdCompanero[]): IdCompanero[] {
  return ORDEN_COMPANEROS.filter((id) => esInicial(id) || companeros.includes(id));
}

/** Añade compañeros desbloqueados (sin repetir). */
export function juntar(progreso: Progreso, ids: readonly IdCompanero[]): Progreso {
  const nuevos = ids.filter((id) => !esInicial(id) && !progreso.companeros.includes(id));
  return nuevos.length === 0 ? progreso : { ...progreso, companeros: [...progreso.companeros, ...nuevos] };
}

/** Tics distintos con algo apuntado en la Libreta, de todos los rivales (la Maruja). */
export function ticsApuntados(libreta: Libreta): number {
  return Object.values(libreta.rivales).reduce((total, notas) => total + Object.values(notas ?? {}).filter((n) => nivelDe(n) >= 1).length, 0);
}

/** Lo que cuenta de un duelo terminado para desbloquear compañeros. */
export interface HechosDuelo {
  rival: IdRival;
  ganado: boolean;
  /** Faroles que el rival no te quiso. */
  farolesCreidos: number;
  ordagosGanados: number;
  /** Lances que cobró el rival. */
  lancesPerdidos: number;
  tratosAceptados: number;
  /** En la gira: órdagos ganados en esta gira, contando este duelo (en el duelo suelto, nada). */
  ordagosEnLaGira?: number;
}

/** Algo de la gira que desbloquea: llegar a una arena o completarla. */
export type HitoGira = { tipo: 'arena'; arena: number } | { tipo: 'giraCompleta' };

function cumpleDuelo(desbloqueo: Desbloqueo, h: HechosDuelo, ordagosEnTotal: number, libreta: Libreta): boolean {
  switch (desbloqueo.tipo) {
    case 'farolesEnUnDuelo':
      return h.farolesCreidos >= desbloqueo.veces;
    case 'dueloSinPerderLance':
      return h.ganado && h.lancesPerdidos === 0;
    case 'ordagosEnTotal':
      return ordagosEnTotal >= desbloqueo.veces;
    case 'ordagosEnUnaGira':
      return (h.ordagosEnLaGira ?? 0) >= desbloqueo.veces;
    case 'ticsApuntados':
      return ticsApuntados(libreta) >= desbloqueo.veces;
    case 'ganarA':
      return h.ganado && h.rival === desbloqueo.rival;
    case 'ganarASinTrato':
      return h.ganado && h.rival === desbloqueo.rival && h.tratosAceptados === 0;
    default:
      return false;
  }
}

function cumpleHito(desbloqueo: Desbloqueo, hito: HitoGira): boolean {
  if (desbloqueo.tipo === 'llegarAArena') return hito.tipo === 'arena' && hito.arena >= desbloqueo.arena;
  if (desbloqueo.tipo === 'completarGira') return hito.tipo === 'giraCompleta';
  return false;
}

const porDesbloquear = (progreso: Progreso) => ORDEN_COMPANEROS.filter((id) => !esInicial(id) && !progreso.companeros.includes(id));

/**
 * Apunta un duelo terminado (de la gira o suelto). `libreta`: como queda después de apuntar lo
 * visto en el duelo. Devuelve el progreso y los compañeros que se acaban de desbloquear.
 */
export function apuntarDuelo(progreso: Progreso, hechos: HechosDuelo, libreta: Libreta): { progreso: Progreso; nuevos: IdCompanero[] } {
  const ordagosGanados = progreso.ordagosGanados + hechos.ordagosGanados;
  const nuevos = porDesbloquear(progreso).filter((id) => cumpleDuelo(COMPANEROS[id].desbloqueo, hechos, ordagosGanados, libreta));
  return { progreso: { companeros: [...progreso.companeros, ...nuevos], ordagosGanados }, nuevos };
}

/** Apunta algo de la gira (llegar a una arena, completarla). */
export function apuntarHito(progreso: Progreso, hito: HitoGira): { progreso: Progreso; nuevos: IdCompanero[] } {
  const nuevos = porDesbloquear(progreso).filter((id) => cumpleHito(COMPANEROS[id].desbloqueo, hito));
  return { progreso: nuevos.length > 0 ? { ...progreso, companeros: [...progreso.companeros, ...nuevos] } : progreso, nuevos };
}

function esProgreso(valor: unknown): valor is Progreso {
  if (!valor || typeof valor !== 'object') return false;
  const p = valor as Partial<Progreso>;
  return Array.isArray(p.companeros) && typeof p.ordagosGanados === 'number';
}

export function cargarProgreso(almacen: Almacen | null = almacenDelNavegador()): Progreso {
  const guardado = cargarConVersion(CLAVE, VERSION_PROGRESO, esProgreso, almacen);
  // Solo los que existen: si un compañero cambia de nombre o se quita, no rompe nada.
  return guardado ? { ...guardado, companeros: guardado.companeros.filter((id) => id in COMPANEROS) } : progresoVacio();
}

export function guardarProgreso(progreso: Progreso, almacen: Almacen | null = almacenDelNavegador()): boolean {
  return guardarConVersion(CLAVE, VERSION_PROGRESO, progreso, almacen);
}
