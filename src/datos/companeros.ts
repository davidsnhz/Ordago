import type { IdRival } from './rivales';

/**
 * Compañeros (docs/gira.md, «Compañeros»). Se lleva uno a la vez: se elige al empezar la gira y
 * en la taberna se compra y se cambia. Dos están desde el principio; los otros nueve se
 * desbloquean cumpliendo algo (estado/progreso.ts) y se quedan de una gira a otra. Sus textos
 * están en textos/es.ts.
 */

export type IdCompanero =
  | 'lazarillo'
  | 'recaudadora'
  | 'tahur'
  | 'jubilado'
  | 'moza'
  | 'monaguillo'
  | 'veterano'
  | 'afilador'
  | 'maruja'
  | 'militar'
  | 'dulzainero';

/** Lo que hay que hacer para tenerlo. Cuenta tanto la gira como el duelo suelto, salvo lo que es de la gira. */
export type Desbloqueo =
  | { tipo: 'inicial' }
  /** Faroles que te creen (el rival no los quiere) en un mismo duelo. */
  | { tipo: 'farolesEnUnDuelo'; veces: number }
  /** Ganar un duelo sin que el rival cobre ningún lance. */
  | { tipo: 'dueloSinPerderLance' }
  /** Órdagos ganados, sumando todas las giras y los duelos sueltos. */
  | { tipo: 'ordagosEnTotal'; veces: number }
  /** Órdagos ganados en una misma gira. */
  | { tipo: 'ordagosEnUnaGira'; veces: number }
  /** Tics distintos apuntados en la Libreta, de cualquier rival. */
  | { tipo: 'ticsApuntados'; veces: number }
  | { tipo: 'ganarA'; rival: IdRival }
  /** Ganarle sin aceptarle ningún trato (Aurelio). */
  | { tipo: 'ganarASinTrato'; rival: IdRival }
  /** Llegar a esta arena de la gira (0 = la facultad): basta con ganar al jefe de la anterior. */
  | { tipo: 'llegarAArena'; arena: number }
  | { tipo: 'completarGira' };

export interface DefinicionCompanero {
  id: IdCompanero;
  precio: number;
  /** Veces por duelo que se puede usar su seña. */
  senas: number;
  desbloqueo: Desbloqueo;
}

export const COMPANEROS: Record<IdCompanero, DefinicionCompanero> = {
  /** Pasiva: la Libreta se rellena el doble de rápido. Seña: te enseña una carta del rival. */
  lazarillo: { id: 'lazarillo', precio: 8, senas: 1, desbloqueo: { tipo: 'inicial' } },
  /** Pasiva: +2 reales por duelo ganado. Seña: si ganas el próximo órdago, cobras el triple de reales. */
  recaudadora: { id: 'recaudadora', precio: 8, senas: 1, desbloqueo: { tipo: 'inicial' } },
  /** Pasiva: una ronda de mus más por mano. Seña: cambia en secreto una carta tuya por un rey del mazo. */
  tahur: { id: 'tahur', precio: 12, senas: 2, desbloqueo: { tipo: 'farolesEnUnDuelo', veces: 3 } },
  /** Pasiva: los faroles pillados te quitan la mitad de Cara. Seña: te dice si el rival lleva juego. */
  jubilado: { id: 'jubilado', precio: 10, senas: 1, desbloqueo: { tipo: 'llegarAArena', arena: 2 } },
  /** Pasiva: empiezas cada duelo con 2 piedras. Seña: en una mano, el rival no hace tics ni te lee. */
  moza: { id: 'moza', precio: 10, senas: 2, desbloqueo: { tipo: 'dueloSinPerderLance' } },
  /** Pasiva: el retrato se oscurece cuando el rival va a farolear (acierta 6 de cada 10). Seña: se reparte otra vez. */
  monaguillo: { id: 'monaguillo', precio: 12, senas: 1, desbloqueo: { tipo: 'ganarA', rival: 'anselmo' } },
  /** Pasiva: tus envites queridos y ganados dan 1 piedra más. Seña: con dos reyes, un envite fuerte a la Grande que el rival no puede rechazar ni subir. */
  veterano: { id: 'veterano', precio: 14, senas: 1, desbloqueo: { tipo: 'ordagosEnTotal', veces: 10 } },
  /** Pasiva: la Cara nunca baja de 30. Seña: cuando te quieren un órdago, eliges a qué lance se juega. */
  afilador: { id: 'afilador', precio: 15, senas: 1, desbloqueo: { tipo: 'completarGira' } },
  /** Pasiva: al empezar cada duelo te cuenta un tic del rival y lo apunta en la Libreta. Seña: el rival se olvida de tus faroles. */
  maruja: { id: 'maruja', precio: 10, senas: 1, desbloqueo: { tipo: 'ticsApuntados', veces: 10 } },
  /** Pasiva: si Don Rodrigo cambia una carta, le pillas siempre. Seña: en esta mano el rival no puede subir ni tirar órdago. */
  militar: { id: 'militar', precio: 12, senas: 1, desbloqueo: { tipo: 'ganarASinTrato', rival: 'fulgencio' } },
  /** Pasiva: el rival les tiene más miedo a tus órdagos. Seña: en esta mano, los tics del rival salen siempre que tienen motivo. */
  dulzainero: { id: 'dulzainero', precio: 11, senas: 2, desbloqueo: { tipo: 'ordagosEnUnaGira', veces: 3 } },
};

/** En el orden de la tabla de docs/gira.md: así salen en la pantalla de elegir. */
export const ORDEN_COMPANEROS: readonly IdCompanero[] = [
  'lazarillo',
  'recaudadora',
  'tahur',
  'jubilado',
  'moza',
  'monaguillo',
  'veterano',
  'afilador',
  'maruja',
  'militar',
  'dulzainero',
];

/** Los que se pueden elegir desde la primera gira. */
export const COMPANEROS_INICIALES: readonly IdCompanero[] = ORDEN_COMPANEROS.filter((id) => COMPANEROS[id].desbloqueo.tipo === 'inicial');

/** Lo que hace cada uno, en números (los textos lo explican con estos mismos). */
export const EFECTOS_COMPANEROS = {
  tahur: {
    /** Probabilidad de que te pillen el cambio, por cada punto de Ojo del rival: con Ojo 8, 4 de cada 10. */
    pilladoPorOjo: 0.08,
    /** Si te pillan: la mano se anula y el rival se lleva estas piedras. */
    castigo: 5,
  },
  /** Lo que te baja la Cara un farol pillado se divide entre esto. */
  jubilado: { divideFarolPillado: 2 },
  moza: { piedrasIniciales: 2 },
  /** Cuando el retrato se oscurece, de cada 10 veces, en 6 va de farol de verdad. */
  monaguillo: { fiabilidad: 0.6 },
  /** `piedrasDeLaSena`: lo que envida su seña. Era un órdago, pero ganaba 8 de cada 10 duelos (docs/decisiones.md). */
  veterano: { piedrasPorEnvite: 1, reyesParaLaSena: 2, piedrasDeLaSena: 3 },
  afilador: { caraMinima: 30 },
  /** Al pillar a Don Rodrigo cambiando una carta: la mano se anula y te llevas estas piedras. */
  militar: { piedrasPorPillarle: 5 },
  dulzainero: { miedoOrdago: 2 },
} as const;
