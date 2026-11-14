import { describe, expect, it } from 'vitest';
import { ARENAS, GIRA } from '../src/datos/gira';
import { haceSenasDeMentira, RIVALES, ticsEnJuego } from '../src/datos/rivales';
import { elegirCompanero, elegirParada, elegirPremio, empezarDuelo, nuevaGira, rivalActual, seguirDesdeResultado, terminarDuelo, volverAlMapa, type Gira, type Momento } from '../src/estado/gira';
import { libretaVacia } from '../src/estado/libreta';
import { aplicarNovedades, mesaInicial } from '../src/estado/mesa';
import { jugarJugador, jugarRival, leTocaAlRival, nuevaPartida, puedeUsarObjeto, usarObjeto, type ConQueJuegas, type Partida } from '../src/estado/partida';
import type { Lado } from '../src/nucleo/comun';
import { cumpleConLasCartas, mejorSena } from '../src/nucleo/ia/tics';
import { cartas, prepararMano } from './ayudas';

const partidaDe = (gira: Gira) => (gira.momento as Extract<Momento, { tipo: 'duelo' }>).partida;
/** Una gira en la Montaña Palentina, en el nivel que se pida. */
const enLaMontana = (nivel = 0, semilla = 'montana'): Gira => ({ ...elegirCompanero(nuevaGira(semilla), 'lazarillo'), arena: 2, nivel, resultados: [null, null, null, null] });
/** Acaba el duelo en curso a mano, con lo que el rival recuerda de ti. */
function acabar(gira: Gira, gana: boolean, memoria: { faroles: number; envites: number }) {
  const p = structuredClone(partidaDe(gira));
  p.duelo.fase = 'finDuelo';
  p.duelo.ganador = gana ? 'jugador' : 'rival';
  p.duelo.marcador = gana ? { jugador: 25, rival: 9 } : { jugador: 9, rival: 25 };
  p.memoria.farolesDescubiertos = memoria.faroles;
  p.memoria.envitesJugador = memoria.envites;
  return terminarDuelo(gira, p, libretaVacia()).gira;
}
function partidaCon(rival: Partida['rivalId'], manos: { jugador: string; rival: string }, trae: ConQueJuegas = {}, mano: Lado = 'jugador'): Partida {
  const { partida } = nuevaPartida('montana', rival, 60, trae);
  const duelo = prepararMano(partida.duelo, manos);
  duelo.quienEsMano = mano;
  duelo.turno = mano;
  return { ...partida, duelo };
}

describe('la Montaña Palentina', () => {
  it('es la tercera arena: Martina, María, Fernando y el abuelo Pepe, a las piedras de siempre', () => {
    expect(ARENAS[2]).toMatchObject({ id: 'montana', niveles: ['martina', 'maria', 'fernando', 'pepe'], raro: 'garrota', todoSeCuenta: true });
    for (let nivel = 0; nivel < 4; nivel++) {
      const g = empezarDuelo(enLaMontana(nivel)).gira;
      expect(partidaDe(g).rivalId).toBe(ARENAS[2]!.niveles![nivel]);
      expect(partidaDe(g).duelo.reglas.piedrasParaGanar).toBe(GIRA.piedrasPorNivel[nivel]);
    }
  });

  it('los parámetros son los de docs/gira.md (María y Fernando, con un punto más de agresividad tras medirlos)', () => {
    const p = (id: 'martina' | 'maria' | 'fernando' | 'pepe') => Object.values(RIVALES[id].parametros);
    expect(p('martina')).toEqual([4, 0, 3, 3, 2]);
    expect(p('maria')).toEqual([5, 2, 6, 5, 5]);
    expect(p('fernando')).toEqual([6, 4, 5, 6, 6]);
    expect(p('pepe')).toEqual([6, 5, 6, 9, 7]);
  });

  it('el premio del abuelo es su Garrota', () => {
    const conDuelo = empezarDuelo(enLaMontana(3)).gira;
    const g = seguirDesdeResultado(acabar(conDuelo, true, { faroles: 0, envites: 0 }));
    expect(elegirPremio(g, 'raro').bolsa.amuletos).toContain('garrota');
  });
});

describe('«En esta casa todo se cuenta»', () => {
  it('los faroles que te pilla uno los sabe el siguiente al empezar', () => {
    const conMartina = empezarDuelo(enLaMontana(0)).gira;
    expect(partidaDe(conMartina).memoria).toMatchObject({ farolesDescubiertos: 0, envitesJugador: 0 });
    const tras = acabar(conMartina, true, { faroles: 2, envites: 5 });
    expect(tras.familia).toEqual({ faroles: 2, envites: 5 });
    expect(rivalActual(tras)).toBe('maria');
    const { gira: conMaria, inicio } = empezarDuelo(volverAlMapa(elegirParada(tras, 'era')));
    expect(partidaDe(conMaria).memoria).toMatchObject({ farolesDescubiertos: 2, envitesJugador: 5 });
    expect(inicio.novedades.sabido).toBe(2);
    // Y se va sumando: lo que María añada lo sabrá Fernando.
    const trasMaria = acabar(conMaria, true, { faroles: 3, envites: 9 });
    expect(partidaDe(empezarDuelo(volverAlMapa(elegirParada(trasMaria, 'era'))).gira).memoria.farolesDescubiertos).toBe(3);
  });

  it('si no te han pillado ninguno, no se avisa de nada', () => {
    const tras = acabar(empezarDuelo(enLaMontana(0)).gira, true, { faroles: 0, envites: 4 });
    expect(empezarDuelo(volverAlMapa(elegirParada(tras, 'era'))).inicio.novedades.sabido).toBeNull();
  });

  it('fuera de la familia no se cuenta nada', () => {
    const enElBar: Gira = { ...enLaMontana(0), arena: 1 };
    const tras = acabar(empezarDuelo(enElBar).gira, true, { faroles: 4, envites: 6 });
    expect(tras.familia).toBeNull();
    expect(partidaDe(empezarDuelo(volverAlMapa(elegirParada(tras, 'era'))).gira).memoria.farolesDescubiertos).toBe(0);
  });

  it('la revancha contra el abuelo también lo recuerda', () => {
    const conPepe = empezarDuelo({ ...enLaMontana(3), familia: { faroles: 1, envites: 3 } }).gira;
    const perdido = acabar(conPepe, false, { faroles: 4, envites: 8 });
    expect(rivalActual(perdido)).toBe('pepe');
    expect(partidaDe(empezarDuelo(volverAlMapa(elegirParada(perdido, 'era'))).gira).memoria.farolesDescubiertos).toBe(4);
  });
});

describe('las señas de la familia', () => {
  const con = (notacion: string) => cartas(notacion);

  it('cada seña dice lo que dice', () => {
    expect(cumpleConLasCartas('dosReyes', con('R 3 5 4'), 8)).toBe(true); // el tres es rey
    expect(cumpleConLasCartas('dosReyes', con('R C 5 4'), 8)).toBe(false);
    expect(cumpleConLasCartas('dosAses', con('A 2 5 7'), 8)).toBe(true); // el dos es as
    expect(cumpleConLasCartas('dosAses', con('A 4 5 7'), 8)).toBe(false);
    expect(cumpleConLasCartas('medias', con('C C C 5'), 8)).toBe(true);
    expect(cumpleConLasCartas('medias', con('C C 5 5'), 8)).toBe(false);
  });

  it('Martina hace una, María dos, Fernando dos y el abuelo las cinco', () => {
    const ids = (id: 'martina' | 'maria' | 'fernando' | 'pepe') => RIVALES[id].tics.map((t) => t.id);
    expect(ids('martina')).toEqual(['guinaOjo']);
    expect(ids('maria')).toEqual(['muerdeLabio', 'miraDeReojo']);
    expect(ids('fernando')).toEqual(['levantaCejas', 'sacaLengua']);
    expect(ids('pepe')).toEqual(['muerdeLabio', 'sacaLengua', 'tuerceBoca', 'levantaCejas', 'guinaOjo']);
  });

  it('Fernando: una de cada cuatro señas es de mentira (no acierta más de 3 de cada 4)', () => {
    expect(haceSenasDeMentira(RIVALES.fernando, 0)).toBe(true);
    expect(ticsEnJuego(RIVALES.fernando, 0).map((t) => t.fiabilidad)).toEqual([0.75, 0.7]);
    // Con la Ristra de ajos, ninguna.
    expect(ticsEnJuego(RIVALES.fernando, 0, true).map((t) => t.fiabilidad)).toEqual([0.8, 0.7]);
  });

  it('el abuelo: desde que alguien llega a 10 piedras, la mitad de sus señas son de mentira', () => {
    expect(haceSenasDeMentira(RIVALES.pepe, 9)).toBe(false);
    expect(ticsEnJuego(RIVALES.pepe, 9).every((t) => t.fiabilidad === 0.8)).toBe(true);
    expect(haceSenasDeMentira(RIVALES.pepe, 10)).toBe(true);
    expect(ticsEnJuego(RIVALES.pepe, 10).every((t) => t.fiabilidad === 0.5)).toBe(true);
    expect(ticsEnJuego(RIVALES.pepe, 30, true).every((t) => t.fiabilidad === 0.8)).toBe(true);
  });

  it('Martina y María no hacen señas de mentira', () => {
    expect(haceSenasDeMentira(RIVALES.maria, 40)).toBe(false);
    expect(haceSenasDeMentira(RIVALES.martina, 40)).toBe(false);
  });

  it('cuando el abuelo empieza a mentir, la mesa lo avisa, y solo una vez', () => {
    const avisos = (trae: ConQueJuegas) => {
      let veces = 0;
      for (let s = 0; s < 6; s++) {
        let p = nuevaPartida(`mentira-${s}`, 'pepe', 60, { ...trae, reglas: { piedrasParaGanar: 40 } }).partida;
        let estaVez = 0;
        for (let n = 0; n < 3000 && p.duelo.fase !== 'finDuelo'; n++) {
          const r = leTocaAlRival(p)
            ? jugarRival(p)
            : jugarJugador(
                p,
                p.duelo.fase === 'finMano'
                  ? { tipo: 'siguienteMano' }
                  : p.duelo.fase === 'mus'
                    ? { tipo: 'corto', lado: 'jugador' }
                    : p.duelo.envite?.envidador === 'rival'
                      ? { tipo: 'noQuiero', lado: 'jugador' }
                      : { tipo: 'paso', lado: 'jugador' },
              );
          if (r.novedades.senasFalsas) estaVez++;
          p = r.partida;
        }
        expect(estaVez).toBeLessThanOrEqual(1);
        veces += estaVez;
      }
      return veces;
    };
    expect(avisos({})).toBeGreaterThan(3);
    expect(avisos({ amuletos: ['ristra'] })).toBe(0);
  });
});

describe('María: «Aquí no se juega la casa»', () => {
  it('no te quiere un órdago en la primera mano, lleve lo que lleve', () => {
    let p = partidaCon('maria', { jugador: '4 5 6 7', rival: 'R R R R' });
    p = jugarJugador(p, { tipo: 'corto', lado: 'jugador' }).partida;
    p = jugarJugador(p, { tipo: 'ordago', lado: 'jugador' }).partida;
    expect(jugarRival(p).novedades.eventos).toContainEqual({ tipo: 'envite', lance: 'grande', lado: 'rival', accion: { tipo: 'noQuiero' } });
  });
});

describe('la Garrota del abuelo', () => {
  it('el rival hace la seña de lo mejor que lleva, una vez por duelo', () => {
    const p = partidaCon('chema', { jugador: '4 5 6 7', rival: 'R R C C' }, { amuletos: ['garrota'] });
    expect(puedeUsarObjeto(p, 'garrota')).toBe(true);
    const r = usarObjeto(p, 'garrota');
    expect(r.novedades.efecto).toEqual({ tipo: 'garrota', sena: 'duples' });
    expect(puedeUsarObjeto(r.partida, 'garrota')).toBe(false);
    expect(puedeUsarObjeto(partidaCon('chema', { jugador: '4 5 6 7', rival: 'R R C C' }), 'garrota')).toBe(false);
  });

  it('señala lo que más vale: 31, duples, medias, dos reyes, dos ases; y nada si no lleva nada', () => {
    const sena = (mano: string) => mejorSena(cartas(mano), 8);
    expect(sena('R C S A')).toBe('treintaYUna');
    expect(sena('R R C C')).toBe('duples');
    expect(sena('C C C 5')).toBe('medias');
    expect(sena('R R 5 4')).toBe('dosReyes');
    expect(sena('A A 6 5')).toBe('dosAses');
    expect(sena('C 7 6 4')).toBeNull();
  });

  it('la mesa lo cuenta', () => {
    const p = partidaCon('chema', { jugador: '4 5 6 7', rival: 'C 7 6 4' }, { amuletos: ['garrota'] });
    const r = usarObjeto(p, 'garrota');
    const mesa = aplicarNovedades(mesaInicial(p), r);
    expect(JSON.stringify(mesa)).toContain('no lleva nada que señalar');
  });
});
