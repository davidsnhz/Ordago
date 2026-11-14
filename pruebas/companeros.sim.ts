import { describe, expect, it } from 'vitest';
import type { IdCompanero } from '../src/datos/companeros';
import { ARENAS, GIRA } from '../src/datos/gira';
import { CORTES_COMUNES, type IdRival, type PerfilRival } from '../src/datos/rivales';
import { jugarJugador, jugarRival, leTocaAlRival, nuevaPartida, puedeUsarSena, resolverOrdago, usarSena, type Partida } from '../src/estado/partida';
import { Azar } from '../src/nucleo/azar';
import { rango, type Carta } from '../src/nucleo/carta';
import type { AccionDuelo } from '../src/nucleo/duelo';
import { calcularFuerza } from '../src/nucleo/ia/fuerza';
import { memoriaInicial } from '../src/nucleo/ia/memoria';
import { decidirRival, vistaDe } from '../src/nucleo/ia/rival';
import type { Lance } from '../src/nucleo/lances';
import { tieneJuego, tienePares } from '../src/nucleo/mano';

/**
 * Lo que vale cada compañero (npm run equilibrio): el jugador sensato contra los ocho rivales de
 * la facultad y el bar, a las piedras de su nivel (25, 30, 35, 40), sin compañero y con cada uno,
 * con los mismos repartos. Mide cuántos duelos de cada cien se ganan de más.
 * Para medir unos pocos: SOLO='Veterano|Moza' DUELOS=150 npm run equilibrio -- companeros
 *
 * No se miden el Lazarillo ni la Recaudadora (no cambian el duelo), ni lo que es leer al rival
 * (la sombra del Monaguillo, el chisme de la Maruja, la seña del Jubilado): el jugador sensato no lee.
 */
const SENSATO: PerfilRival = {
  id: 'ruperto',
  parametros: { agresividad: 5, faroleo: 3, miedoOrdago: 5, memoria: 0, ojo: 0 },
  mus: { corta: CORTES_COMUNES, guarda: ['reyes', 'parejas'], farolDeCorte: 0 },
  tics: [],
};
/** El que farolea y tira órdagos: para él cuentan la Cara (Jubilado, Afilador), la Maruja y el Dulzainero. */
const ATREVIDO: PerfilRival = { ...SENSATO, parametros: { ...SENSATO.parametros, agresividad: 8, faroleo: 8, miedoOrdago: 2 } };
const DUELOS = Number(process.env.DUELOS ?? 250);
// Qué arenas se miden: ARENAS_SIM='2' para la Montaña Palentina sola; sin nada, la facultad y el bar.
const ARENAS_SIM = (process.env.ARENAS_SIM ?? '0,1').split(',').map(Number);
const RIVALES_GIRA: { rival: IdRival; piedras: number }[] = ARENAS_SIM.flatMap((arena) =>
  ARENAS[arena]!.niveles!.map((rival, nivel) => ({ rival, piedras: GIRA.piedrasPorNivel[nivel]! })),
);

const fuerzaDe = (p: Partida) => calcularFuerza(p.duelo.cartas.jugador, p.duelo.quienEsMano === 'jugador', p.duelo.reglas.modoReyes);
/** Lo mejor que llevas, de 0 a 1 (los Pares y el Juego, solo si los llevas). */
function mejorLance(p: Partida): { lance: Lance; fuerza: number } {
  const f = fuerzaDe(p);
  const { cartas } = p.duelo;
  const modo = p.duelo.reglas.modoReyes;
  const opciones: { lance: Lance; fuerza: number }[] = [
    { lance: 'grande', fuerza: f.grande },
    { lance: 'chica', fuerza: f.chica },
    { lance: 'pares', fuerza: tienePares(cartas.jugador, modo) ? f.pares : 0 },
    { lance: 'juego', fuerza: tieneJuego(cartas.jugador, modo) ? f.juego : f.punto * 0.6 },
  ];
  return opciones.reduce((a, b) => (b.fuerza > a.fuerza ? b : a));
}
const reyes = (p: Partida) => {
  const rey = rango({ numero: 12, palo: 'oros' }, p.duelo.reglas.modoReyes);
  return p.duelo.cartas.jugador.filter((c) => rango(c, p.duelo.reglas.modoReyes) === rey).length;
};
const cartaMasBaja = (p: Partida): Carta => [...p.duelo.cartas.jugador].sort((a, b) => rango(a, p.duelo.reglas.modoReyes) - rango(b, p.duelo.reglas.modoReyes))[0]!;

interface Prueba {
  nombre: string;
  companero?: IdCompanero;
  /** Cuándo usa la seña (se comprueba en cada paso, además de que se pueda). */
  cuando?: (p: Partida) => boolean;
}

const PRUEBAS: Prueba[] = [
  { nombre: 'sin compañero' },
  { nombre: 'Tahúr, sin seña', companero: 'tahur' },
  { nombre: 'Tahúr, cambia en cuanto puede', companero: 'tahur', cuando: (p) => reyes(p) < 4 },
  { nombre: 'Jubilado (pasiva)', companero: 'jubilado' },
  { nombre: 'Moza, sin seña', companero: 'moza' },
  { nombre: 'Moza, seña en manos 1 y 2', companero: 'moza', cuando: () => true },
  { nombre: 'Monaguillo, repite si va flojo', companero: 'monaguillo', cuando: (p) => mejorLance(p).fuerza < 0.5 },
  { nombre: 'Veterano, sin seña', companero: 'veterano' },
  { nombre: 'Veterano, seña con 2 reyes', companero: 'veterano', cuando: () => true },
  { nombre: 'Veterano, seña con 3 reyes', companero: 'veterano', cuando: (p) => reyes(p) >= 3 },
  { nombre: 'Afilador', companero: 'afilador' },
  { nombre: 'Maruja, seña en cuanto puede', companero: 'maruja', cuando: () => true },
  { nombre: 'Militar, «¡Alto ahí!» mano 1', companero: 'militar', cuando: () => true },
  { nombre: 'Militar, al ir ganando', companero: 'militar', cuando: (p) => p.duelo.marcador.jugador > p.duelo.marcador.rival && p.duelo.marcador.jugador >= p.duelo.reglas.piedrasParaGanar * 0.6 },
  { nombre: 'Dulzainero', companero: 'dulzainero' },
];

function medir(prueba: Prueba, rival: IdRival, piedras: number, jugador: PerfilRival): { ganados: number; diferencia: number; manos: number } {
  let ganados = 0;
  let diferencia = 0;
  let manos = 0;
  for (let s = 0; s < DUELOS; s++) {
    // Mismos repartos y mismas tiradas en cada prueba: así la diferencia es el compañero.
    const azar = Azar.conSemilla(`companeros-${rival}-${s}`);
    let { partida: p } = nuevaPartida(`companeros-${rival}-${s}`, rival, undefined, { companero: prueba.companero ?? null, reglas: { piedrasParaGanar: piedras } });
    for (let n = 0; p.duelo.fase !== 'finDuelo'; n++) {
      if (n > 8000) throw new Error('No termina');
      if (p.extras.ordagoEnVilo) {
        // El Afilador: al lance en que mejor vas.
        p = resolverOrdago(p, mejorLance(p).lance).partida;
        continue;
      }
      if (prueba.cuando && puedeUsarSena(p) && prueba.cuando(p)) {
        p = usarSena(p, prueba.companero === 'tahur' ? { carta: cartaMasBaja(p) } : {}).partida;
        continue;
      }
      if (leTocaAlRival(p)) {
        p = jugarRival(p).partida;
        continue;
      }
      let accion: AccionDuelo;
      if (p.duelo.fase === 'finMano') accion = { tipo: 'siguienteMano' };
      else if (p.duelo.fase === 'trato') accion = { tipo: 'trato', lado: 'jugador', acepta: azar.probabilidad(0.5) };
      else accion = decidirRival(vistaDe(p.duelo, 'jugador'), { perfil: jugador, memoria: memoriaInicial(), caraJugador: 50 }, azar).accion;
      p = jugarJugador(p, accion).partida;
    }
    if (p.duelo.ganador === 'jugador') ganados++;
    diferencia += p.duelo.marcador.jugador - p.duelo.marcador.rival;
    manos += p.duelo.numeroMano;
  }
  return { ganados, diferencia, manos };
}

function tabla(jugador: PerfilRival, titulo: string) {
  const total = RIVALES_GIRA.length * DUELOS;
  const solo = process.env.SOLO ? new RegExp(process.env.SOLO) : null;
  const pruebas = PRUEBAS.filter((p, i) => i === 0 || !solo || solo.test(p.nombre));
  console.info(`\n— ${titulo} (${DUELOS} duelos por rival) —`);
  let base = 0;
  pruebas.forEach((prueba, i) => {
    const porRival = RIVALES_GIRA.map(({ rival, piedras }) => medir(prueba, rival, piedras, jugador));
    const ganados = porRival.reduce((s, r) => s + r.ganados, 0);
    if (i === 0) base = ganados;
    const mas = ((ganados - base) / total) * 100;
    console.info(
      `${prueba.nombre.padEnd(32)} gana ${((ganados / total) * 100).toFixed(1)} % (${mas >= 0 ? '+' : ''}${mas.toFixed(1)}) · ` +
        `${(porRival.reduce((s, r) => s + r.manos, 0) / total).toFixed(1)} manos · ` +
        porRival.map((r, j) => `${RIVALES_GIRA[j]!.rival} ${Math.round((r.ganados / DUELOS) * 100)}`).join(', '),
    );
  });
  return base / total;
}

describe('lo que vale cada compañero', () => {
  it.skipIf(process.env.JUGADOR === 'atrevido')('jugador sensato', () => {
    expect(tabla(SENSATO, 'jugador sensato')).toBeGreaterThan(0.2);
  }, 3_600_000);

  it.skipIf(process.env.JUGADOR === 'sensato')('jugador atrevido', () => {
    expect(tabla(ATREVIDO, 'jugador atrevido')).toBeGreaterThan(0.05);
  }, 3_600_000);
});
