import { describe, expect, it } from 'vitest';
import { ARENAS, GIRA } from '../src/datos/gira';
import { RIVALES } from '../src/datos/rivales';
import {
  elegirCompanero,
  elegirParada,
  elegirPremio,
  empezarDuelo,
  nuevaGira,
  premioDisponible,
  puestoEnLaBolsa,
  rivalActual,
  seguirDesdeResultado,
  terminarDuelo,
  volverAlMapa,
  type Gira,
  type Momento,
} from '../src/estado/gira';
import { libretaVacia } from '../src/estado/libreta';
import { ajustarCara, jugarJugador, jugarRival, leTocaAlRival, nuevaPartida, resolverBaraja, seTeVe, type ConQueJuegas, type Partida } from '../src/estado/partida';
import { mismaCarta } from '../src/nucleo/carta';
import type { Lado } from '../src/nucleo/comun';
import { cumpleConLasCartas } from '../src/nucleo/ia/tics';
import { cartas, prepararMano, todasLasCartas } from './ayudas';

const partidaDe = (gira: Gira) => (gira.momento as Extract<Momento, { tipo: 'duelo' }>).partida;
const momento = <T extends Momento['tipo']>(gira: Gira, tipo: T) => {
  expect(gira.momento.tipo).toBe(tipo);
  return gira.momento as Extract<Momento, { tipo: T }>;
};
/** Una gira en las fiestas, en el nivel que se pida. */
const enLasFiestas = (nivel = 0, semilla = 'fiestas'): Gira => ({ ...elegirCompanero(nuevaGira(semilla), 'lazarillo'), arena: 3, nivel, resultados: [null, null, null, null] });
/** Acaba el duelo en curso a mano. */
function acabar(gira: Gira, gana: boolean, seTeNoto = false) {
  const p = structuredClone(partidaDe(gira));
  p.duelo.fase = 'finDuelo';
  p.duelo.ganador = gana ? 'jugador' : 'rival';
  p.duelo.marcador = gana ? { jugador: 35, rival: 9 } : { jugador: 9, rival: 35 };
  if (seTeNoto) p.estadisticas.seTeNoto = true;
  return terminarDuelo(gira, p, libretaVacia()).gira;
}
function partidaCon(rival: Partida['rivalId'], manos: { jugador: string; rival: string; mazo?: string }, trae: ConQueJuegas = {}, mano: Lado = 'jugador'): Partida {
  const { partida } = nuevaPartida('fiestas', rival, 60, trae);
  const duelo = prepararMano(partida.duelo, manos);
  duelo.quienEsMano = mano;
  duelo.turno = mano;
  return { ...partida, duelo };
}

describe('las fiestas del pueblo', () => {
  it('es la cuarta arena: Doña Ignacia, Don Francisco, Don Agapito y el tío Arturo', () => {
    expect(ARENAS[3]).toMatchObject({ id: 'fiestas', niveles: ['engracia', 'anselmo', 'agapito', 'arturo'], raro: 'barajaConcurso' });
    for (let nivel = 0; nivel < 4; nivel++) {
      const g = empezarDuelo(enLasFiestas(nivel)).gira;
      expect(partidaDe(g).rivalId).toBe(ARENAS[3]!.niveles![nivel]);
      expect(partidaDe(g).duelo.reglas.piedrasParaGanar).toBe(GIRA.piedrasPorNivel[nivel]);
    }
  });

  it('Don Agapito y el tío Arturo llevan los parámetros de docs/gira.md', () => {
    expect(Object.values(RIVALES.agapito.parametros)).toEqual([5, 4, 6, 7, 8]);
    expect(Object.values(RIVALES.arturo.parametros)).toEqual([6, 6, 7, 8, 9]);
  });

  it('ganar al abuelo Pepe abre las fiestas; ganar al tío Arturo acaba la gira (hasta que esté el casino)', () => {
    const enLaMontana: Gira = { ...enLasFiestas(3), arena: 2 };
    const abre = elegirPremio(seguirDesdeResultado(acabar(empezarDuelo(enLaMontana).gira, true)), 'raro');
    expect(abre.arena).toBe(3);
    expect(rivalActual(abre)).toBe('engracia');
    const fin = elegirPremio(seguirDesdeResultado(acabar(empezarDuelo(enLasFiestas(3)).gira, true)), 'raro');
    expect(momento(fin, 'fin').victoria).toBe(true);
  });
});

describe('«Te lee» y «Cara de piedra»', () => {
  it('con Don Agapito se te nota con la Cara por debajo de 10; con el tío Arturo, por debajo de 20; con los demás, solo a 0', () => {
    expect(seTeVe('agapito', 10)).toBe(false);
    expect(seTeVe('agapito', 9)).toBe(true);
    expect(seTeVe('arturo', 20)).toBe(false);
    expect(seTeVe('arturo', 19)).toBe(true);
    expect(seTeVe('chema', 1)).toBe(false);
    expect(seTeVe('chema', 0)).toBe(true);
  });

  it('si empiezas con la Cara baja, ya se te nota desde el principio', () => {
    expect(nuevaPartida('cara', 'arturo', 15).partida.expuesto).toBe(true);
    expect(nuevaPartida('cara', 'arturo', 25).partida.expuesto).toBe(false);
    expect(nuevaPartida('cara', 'chema', 15).partida.expuesto).toBe(false);
  });

  it('en cuanto la Cara baja de su umbral, se te nota (y ya no se quita en ese duelo)', () => {
    const p = nuevaPartida('cara', 'agapito', 30).partida;
    const baja = ajustarCara(p, -22);
    expect(baja.caraJugador).toBe(8);
    expect(baja.expuesto).toBe(true);
    expect(ajustarCara(baja, 40).expuesto).toBe(true);
  });

  it('el tío Arturo solo tiene un tic, y solo con duples o 31', () => {
    expect(RIVALES.arturo.tics).toHaveLength(1);
    expect(RIVALES.arturo.tics[0]).toMatchObject({ id: 'mediaSonrisa', disparador: 'duplesOTreintaYUna', fiabilidad: 0.9 });
    expect(cumpleConLasCartas('duplesOTreintaYUna', cartas('R R C C'), 8)).toBe(true);
    expect(cumpleConLasCartas('duplesOTreintaYUna', cartas('R C S A'), 8)).toBe(true);
    expect(cumpleConLasCartas('duplesOTreintaYUna', cartas('R R R 5'), 8)).toBe(false);
  });
});

describe('«Se conocen de toda la vida»', () => {
  const trasAgapito = (gana: boolean, seTeNoto: boolean) => acabar(empezarDuelo({ ...enLasFiestas(2), cara: 50 }).gira, gana, seTeNoto);

  it('si con Don Agapito se te notó, se lo cuenta al tío Arturo y empiezas con 10 menos de Cara, ganes o pierdas', () => {
    for (const gana of [true, false]) {
      const tras = trasAgapito(gana, true);
      expect(tras.pendiente.aviso).toBe('agapitoCuenta');
      expect(momento(tras, 'resultado').resumen.aviso).toBe('agapitoCuenta');
      const cara = tras.cara;
      const { gira, inicio } = empezarDuelo(volverAlMapa(elegirParada({ ...tras, cara }, 'taberna')));
      expect(partidaDe(gira).rivalId).toBe('arturo');
      expect(partidaDe(gira).caraJugador).toBe(cara - 10);
      expect(inicio.novedades.aviso).toBe('agapitoCuenta');
      // Solo vale una vez.
      expect(gira.pendiente.aviso).toBeNull();
    }
  });

  it('si no se te notó, no cuenta nada', () => {
    const tras = trasAgapito(true, false);
    expect(tras.pendiente.aviso).toBeNull();
    const cara = tras.cara;
    expect(partidaDe(empezarDuelo(volverAlMapa(elegirParada(tras, 'taberna'))).gira).caraJugador).toBe(cara);
  });

  it('la Cara no baja de 0', () => {
    const tras = { ...trasAgapito(true, true), cara: 4 };
    expect(partidaDe(empezarDuelo(volverAlMapa(elegirParada(tras, 'taberna'))).gira).caraJugador).toBe(0);
  });

  it('en un duelo de verdad, que se te note queda apuntado', () => {
    let visto = false;
    for (let s = 0; s < 8 && !visto; s++) {
      let p = nuevaPartida(`nota-${s}`, 'agapito', 5).partida;
      for (let n = 0; n < 400 && p.duelo.fase !== 'finDuelo' && !p.estadisticas.seTeNoto; n++) {
        p = leTocaAlRival(p)
          ? jugarRival(p).partida
          : jugarJugador(
              p,
              p.duelo.fase === 'finMano'
                ? { tipo: 'siguienteMano' }
                : p.duelo.fase === 'mus'
                  ? { tipo: 'corto', lado: 'jugador' }
                  : p.duelo.envite?.envidador === 'rival'
                    ? { tipo: 'noQuiero', lado: 'jugador' }
                    : p.duelo.envite && !p.duelo.envite.envidador && p.duelo.lanceActual === 'grande'
                      ? { tipo: 'envido', lado: 'jugador', piedras: 2 }
                      : { tipo: 'paso', lado: 'jugador' },
            ).partida;
      }
      visto = Boolean(p.estadisticas.seTeNoto);
    }
    expect(visto).toBe(true);
  });
});

describe('la Baraja del concurso', () => {
  /** En el descarte, con el mazo empezando por un rey y un cuatro. */
  const enDescarte = (trae: ConQueJuegas = { amuletos: ['barajaConcurso'] }) => {
    let p = partidaCon('dani', { jugador: '7 6 5 4', rival: 'C C S S', mazo: 'Ro 4c 5c' }, trae);
    p = jugarJugador(p, { tipo: 'mus', lado: 'jugador' }).partida;
    while (leTocaAlRival(p)) p = jugarRival(p).partida;
    expect(p.duelo.fase).toBe('descarte');
    return p;
  };

  it('va en su propio hueco: no ocupa los de amuleto y se lleva puesta', () => {
    const conPremio = seguirDesdeResultado(acabar(empezarDuelo({ ...enLasFiestas(3), bolsa: { unUso: [], amuletos: ['boina', 'medalla'] } }).gira, true));
    expect(premioDisponible(conPremio, 'raro')).toBe(true);
    const fin = elegirPremio(conPremio, 'raro');
    expect(fin.bolsa.baraja).toBe('barajaConcurso');
    expect(fin.bolsa.amuletos).toEqual(['boina', 'medalla']);
    expect(puestoEnLaBolsa(fin.bolsa)).toEqual(['boina', 'medalla', 'barajaConcurso']);
  });

  it('al descartarte, ves las dos cartas de arriba del mazo y la mesa espera', () => {
    const p = enDescarte();
    const tira = p.duelo.cartas.jugador[0]!;
    const r = jugarJugador(p, { tipo: 'descartar', lado: 'jugador', cartas: [tira] });
    expect(r.partida.extras.eligeCarta?.opciones).toEqual(cartas('Ro 4c'));
    expect(r.partida.duelo.cartas.jugador).toEqual(p.duelo.cartas.jugador);
    expect(leTocaAlRival(r.partida)).toBe(false);
    expect(() => jugarJugador(r.partida, { tipo: 'descartar', lado: 'jugador', cartas: [tira] })).toThrow();
  });

  it('te quedas la que elijas y la otra va al fondo del mazo', () => {
    const p = enDescarte();
    const tira = p.duelo.cartas.jugador[0]!;
    const espera = jugarJugador(p, { tipo: 'descartar', lado: 'jugador', cartas: [tira] }).partida;
    const [rey, cuatro] = cartas('Ro 4c');
    for (const [elegida, otra] of [
      [rey!, cuatro!],
      [cuatro!, rey!],
    ] as const) {
      const r = resolverBaraja(espera, elegida);
      const mano = r.partida.duelo.cartas.jugador;
      expect(mano.some((c) => mismaCarta(c, elegida))).toBe(true);
      expect(mano.some((c) => mismaCarta(c, otra))).toBe(false);
      expect(mano.some((c) => mismaCarta(c, tira))).toBe(false);
      expect(r.novedades.efecto).toEqual({ tipo: 'baraja', carta: elegida });
      expect(r.partida.extras.eligeCarta).toBeNull();
      expect(todasLasCartas(r.partida.duelo)).toHaveLength(40);
    }
    expect(() => resolverBaraja(espera, cartas('5c')[0]!)).toThrow();
  });

  it('una vez por mano: en el segundo descarte de la misma mano ya no se elige', () => {
    let p = enDescarte();
    p = jugarJugador(p, { tipo: 'descartar', lado: 'jugador', cartas: [p.duelo.cartas.jugador[0]!] }).partida;
    p = resolverBaraja(p, p.extras.eligeCarta!.opciones[0]).partida;
    while (leTocaAlRival(p)) p = jugarRival(p).partida;
    if (p.duelo.fase === 'mus') {
      p = jugarJugador(p, { tipo: 'mus', lado: 'jugador' }).partida;
      while (leTocaAlRival(p)) p = jugarRival(p).partida;
    }
    if (p.duelo.fase === 'descarte') {
      const r = jugarJugador(p, { tipo: 'descartar', lado: 'jugador', cartas: [p.duelo.cartas.jugador[1]!] });
      expect(r.partida.extras.eligeCarta ?? null).toBeNull();
    }
    expect(p.extras.barajaMano).toBe(p.duelo.numeroMano);
  });

  it('sin la baraja, el descarte es el de siempre', () => {
    const p = enDescarte({});
    const r = jugarJugador(p, { tipo: 'descartar', lado: 'jugador', cartas: [p.duelo.cartas.jugador[0]!] });
    expect(r.partida.extras.eligeCarta ?? null).toBeNull();
    expect(r.novedades.eventos.some((e) => e.tipo === 'descarte')).toBe(true);
  });
});
