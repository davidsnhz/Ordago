import { describe, expect, it } from 'vitest';
import { accionAleatoria } from '../src/depuracion/jugadorAleatorio';
import { COMPANEROS, COMPANEROS_INICIALES, ORDEN_COMPANEROS, type IdCompanero } from '../src/datos/companeros';
import { RIVALES, ticsActivos } from '../src/datos/rivales';
import type { Almacen } from '../src/estado/guardado';
import { chismeDeLaMaruja, libretaVacia, nivelDe, type Libreta } from '../src/estado/libreta';
import {
  jugarJugador,
  jugarRival,
  leTocaAlRival,
  nuevaPartida,
  puedeUsarSena,
  resolverOrdago,
  senasQueQuedan,
  usarSena,
  type ConQueJuegas,
  type Partida,
  type ResultadoPartida,
} from '../src/estado/partida';
import { apuntarDuelo, apuntarHito, cargarProgreso, desbloqueados, guardarProgreso, juntar, progresoVacio, ticsApuntados, type HechosDuelo } from '../src/estado/progreso';
import { Azar } from '../src/nucleo/azar';
import type { Lado } from '../src/nucleo/comun';
import { accionesValidas, type AccionDuelo } from '../src/nucleo/duelo';
import type { EventoDuelo } from '../src/nucleo/eventos';
import { prepararMano, todasLasCartas } from './ayudas';

/** Una partida con estas manos y este rival, en la fase de mus, con `mano` hablando primero. */
function partidaCon(rival: Partida['rivalId'], manos: { jugador: string; rival: string }, trae: ConQueJuegas = {}, mano: Lado = 'jugador', semilla = 'companeros'): Partida {
  const { partida } = nuevaPartida(semilla, rival, 60, trae);
  const duelo = prepararMano(partida.duelo, manos);
  duelo.quienEsMano = mano;
  duelo.turno = mano;
  return { ...partida, duelo };
}

const eventosDe = (resultados: readonly ResultadoPartida[]): EventoDuelo[] => resultados.flatMap((r) => r.novedades.eventos);

/**
 * Juega la mano hasta el final. El jugador corta, envida dos en la Grande si `envidaGrande` (y
 * quiere si le suben), no quiere los órdagos y en lo demás pasa o quiere.
 */
function jugarMano(partida: Partida, envidaGrande = false): { partida: Partida; resultados: ResultadoPartida[] } {
  let p = partida;
  const resultados: ResultadoPartida[] = [];
  for (let n = 0; n < 60 && p.duelo.fase !== 'finMano' && p.duelo.fase !== 'finDuelo'; n++) {
    let r: ResultadoPartida;
    if (leTocaAlRival(p)) {
      r = jugarRival(p);
    } else {
      const { opciones } = accionesValidas(p.duelo);
      const hay = (tipo: string) => opciones.some((o) => o.tipo === tipo);
      const yaEnvide = p.duelo.envite?.historial.some((h) => h.lado === 'jugador' && h.accion.tipo !== 'paso');
      let accion: AccionDuelo;
      if (hay('corto')) accion = { tipo: 'corto', lado: 'jugador' };
      else if (hay('trato')) accion = { tipo: 'trato', lado: 'jugador', acepta: false };
      else if (envidaGrande && p.duelo.lanceActual === 'grande' && !yaEnvide && hay('envido')) accion = { tipo: 'envido', lado: 'jugador', piedras: 2 };
      else if (p.duelo.envite?.ordago) accion = { tipo: 'noQuiero', lado: 'jugador' };
      else if (hay('quiero')) accion = { tipo: 'quiero', lado: 'jugador' };
      else accion = { tipo: 'paso', lado: 'jugador' };
      r = jugarJugador(p, accion);
    }
    resultados.push(r);
    p = r.partida;
  }
  return { partida: p, resultados };
}

/** Juega un duelo entero, el jugador al azar; `alPaso` mira la partida tras cada acción. */
function jugarDuelo(partida: Partida, semilla: string, alPaso: (p: Partida) => void = () => {}): Partida {
  const azar = Azar.conSemilla(semilla);
  let p = partida;
  for (let n = 0; p.duelo.fase !== 'finDuelo'; n++) {
    if (n > 5000) throw new Error('El duelo no termina');
    if (p.extras.ordagoEnVilo) p = resolverOrdago(p, null).partida;
    else if (leTocaAlRival(p)) p = jugarRival(p).partida;
    else p = jugarJugador(p, p.duelo.fase === 'finMano' ? { tipo: 'siguienteMano' } : accionAleatoria(p.duelo, azar)).partida;
    alPaso(p);
  }
  return p;
}

const corto: AccionDuelo = { tipo: 'corto', lado: 'jugador' };

describe('los compañeros', () => {
  it('son once; al principio solo se tienen el Lazarillo y la Recaudadora', () => {
    expect(ORDEN_COMPANEROS).toHaveLength(11);
    expect(COMPANEROS_INICIALES).toEqual(['lazarillo', 'recaudadora']);
    expect(desbloqueados([])).toEqual(['lazarillo', 'recaudadora']);
    // Siempre en el orden de la lista, aunque se desbloqueen al revés.
    expect(desbloqueados(['dulzainero', 'tahur'])).toEqual(['lazarillo', 'recaudadora', 'tahur', 'dulzainero']);
  });

  it('tienen los precios y las señas de docs/gira.md', () => {
    const tabla = Object.fromEntries(ORDEN_COMPANEROS.map((id) => [id, [COMPANEROS[id].precio, COMPANEROS[id].senas]]));
    expect(tabla).toEqual({
      lazarillo: [8, 1],
      recaudadora: [8, 1],
      tahur: [12, 2],
      jubilado: [10, 1],
      moza: [10, 2],
      monaguillo: [12, 1],
      veterano: [14, 1],
      afilador: [15, 1],
      maruja: [10, 1],
      militar: [12, 1],
      dulzainero: [11, 2],
    });
  });
});

describe('el Tahúr', () => {
  const manos = { jugador: '7 6 5 4', rival: 'C C S S' };

  it('cambia la carta que tocas por un rey del mazo, dos veces por duelo', () => {
    const p = partidaCon('lucia', manos, { companero: 'tahur' });
    expect(senasQueQuedan(p)).toBe(2);
    expect(puedeUsarSena(p)).toBe(true);
    const sale = p.duelo.cartas.jugador[0]!;
    const r = usarSena(p, { carta: sale });
    expect(r.novedades.efecto).toMatchObject({ tipo: 'tahur', sale });
    const mano = r.partida.duelo.cartas.jugador;
    expect(mano.some((c) => c.numero === sale.numero && c.palo === sale.palo)).toBe(false);
    expect(mano.filter((c) => c.numero === 12)).toHaveLength(1);
    expect(todasLasCartas(r.partida.duelo)).toHaveLength(40);
    expect(senasQueQuedan(r.partida)).toBe(1);
    expect(() => usarSena(p)).toThrow();
  });

  it('solo antes de la Grande: en los lances ya no', () => {
    const p = partidaCon('lucia', manos, { companero: 'tahur' });
    const enLaGrande = jugarJugador(p, corto).partida;
    expect(enLaGrande.duelo.fase).toBe('envite');
    expect(puedeUsarSena(enLaGrande)).toBe(false);
  });

  it('da una ronda más de mus', () => {
    const masRondas = (trae: ConQueJuegas) => {
      let maximo = 0;
      for (let s = 0; s < 30; s++) {
        let p = nuevaPartida(`tahur-${s}`, 'dani', 60, trae).partida;
        for (let n = 0; n < 40 && (p.duelo.fase === 'mus' || p.duelo.fase === 'descarte'); n++) {
          if (leTocaAlRival(p)) p = jugarRival(p).partida;
          else if (p.duelo.fase === 'mus') p = jugarJugador(p, { tipo: 'mus', lado: 'jugador' }).partida;
          else p = jugarJugador(p, { tipo: 'descartar', lado: 'jugador', cartas: [p.duelo.cartas.jugador[0]!] }).partida;
          maximo = Math.max(maximo, p.duelo.rondasMus);
        }
      }
      return maximo;
    };
    expect(masRondas({})).toBe(2);
    expect(masRondas({ companero: 'tahur' })).toBe(3);
  });

  it('si el rival le pilla, la mano no vale y el rival se lleva 5 piedras', () => {
    let pillados = 0;
    let limpios = 0;
    for (let s = 0; s < 60; s++) {
      // Don Rodrigo tiene mucho ojo (9): le pilla 7 de cada 10 veces.
      const p = partidaCon('bonifacio', manos, { companero: 'tahur' }, 'jugador', `pillado-${s}`);
      const r = usarSena(p, { carta: p.duelo.cartas.jugador[0]! });
      const anulada = r.novedades.eventos.find((e) => e.tipo === 'manoAnulada');
      if (anulada) {
        pillados++;
        expect(anulada).toMatchObject({ tramposo: 'jugador', cobra: 'rival', piedras: 5 });
        expect(r.partida.duelo.marcador).toEqual({ jugador: 0, rival: 5 });
        expect(r.partida.duelo.fase).toBe('finMano');
        // Con la mano anulada no se cobra nada más.
        expect(r.novedades.eventos.some((e) => e.tipo === 'recuento')).toBe(false);
      } else {
        limpios++;
        expect(r.novedades.efecto?.tipo).toBe('tahur');
      }
    }
    expect(pillados).toBeGreaterThan(30);
    expect(limpios).toBeGreaterThan(5);
  });
});

describe('el Jubilado', () => {
  it('su seña dice si el rival lleva juego', () => {
    const conJuego = usarSena(partidaCon('lucia', { jugador: '4 5 6 7', rival: 'R R C A' }, { companero: 'jubilado' }));
    expect(conJuego.novedades.efecto).toEqual({ tipo: 'jubilado', tieneJuego: true });
    const sinJuego = usarSena(partidaCon('lucia', { jugador: 'R R C A', rival: '4 5 6 7' }, { companero: 'jubilado' }));
    expect(sinJuego.novedades.efecto).toEqual({ tipo: 'jubilado', tieneJuego: false });
    expect(puedeUsarSena(conJuego.partida)).toBe(false);
  });

  it('un farol pillado te baja la Cara la mitad', () => {
    const manos = { jugador: '4 5 6 7', rival: 'R R R C' };
    const pillados = (trae: ConQueJuegas) =>
      jugarMano(partidaCon('ruperto', manos, trae), true)
        .resultados.flatMap((r) => r.novedades.cambiosCara)
        .filter((c) => c.motivo === 'farolPillado')
        .map((c) => c.delta);
    const sin = pillados({});
    expect(sin.length).toBeGreaterThan(0);
    expect(pillados({ companero: 'jubilado' })).toEqual(sin.map((d) => Math.trunc(d / 2)));
  });
});

describe('la Moza', () => {
  it('empiezas el duelo con 2 piedras', () => {
    expect(nuevaPartida('moza', 'dani', 60, { companero: 'moza' }).partida.duelo.marcador).toEqual({ jugador: 2, rival: 0 });
    expect(nuevaPartida('moza', 'dani').partida.duelo.marcador).toEqual({ jugador: 0, rival: 0 });
  });

  it('con su seña, en esa mano el rival no hace tics; y vale dos veces', () => {
    let conTics = 0;
    for (let s = 0; s < 25; s++) {
      const p = nuevaPartida(`moza-${s}`, 'chema', 60, { companero: 'moza' }).partida;
      const sin = jugarMano(p).resultados.flatMap((r) => r.novedades.tics);
      if (sin.length > 0) conTics++;
      const r = usarSena(p);
      expect(r.partida.extras.mozaMano).toBe(p.duelo.numeroMano);
      expect(puedeUsarSena(r.partida)).toBe(false);
      expect(jugarMano(r.partida).resultados.flatMap((x) => x.novedades.tics)).toEqual([]);
    }
    expect(conTics).toBeGreaterThan(5);
    const p = nuevaPartida('moza', 'chema', 60, { companero: 'moza' }).partida;
    expect(senasQueQuedan(usarSena(p).partida)).toBe(1);
  });

  it('entre dos manos, la seña vale para la siguiente', () => {
    const p = nuevaPartida('moza', 'chema', 60, { companero: 'moza' }).partida;
    const acabada = jugarMano(p).partida;
    expect(acabada.duelo.fase).toBe('finMano');
    const r = usarSena(acabada);
    expect(r.partida.extras.mozaMano).toBe(acabada.duelo.numeroMano + 1);
    expect(r.novedades.efecto).toEqual({ tipo: 'moza', estaMano: false });
  });
});

describe('el Monaguillo', () => {
  it('su seña reparte otra vez, solo antes del primer mus', () => {
    const p = nuevaPartida('monaguillo', 'dani', 60, { companero: 'monaguillo' }).partida;
    expect(puedeUsarSena(p)).toBe(true);
    const r = usarSena(p);
    const reparto = r.novedades.eventos.find((e) => e.tipo === 'reparto');
    expect(reparto).toMatchObject({ repetido: true, numeroMano: p.duelo.numeroMano });
    expect(r.partida.duelo.cartas).not.toEqual(p.duelo.cartas);
    expect(todasLasCartas(r.partida.duelo)).toHaveLength(40);
    expect(r.novedades.efecto).toEqual({ tipo: 'monaguillo' });
    expect(r.partida.duelo.numeroMano).toBe(p.duelo.numeroMano);
    expect(puedeUsarSena(r.partida)).toBe(false);
    // Ya en los lances, no.
    const enLaGrande = jugarJugador(partidaCon('dani', { jugador: 'R C S 7', rival: '7 6 5 4' }, { companero: 'monaguillo' }), corto).partida;
    expect(puedeUsarSena(enLaGrande)).toBe(false);
  });

  it('a veces, cuando el rival abre de farol, se le oscurece la cara', () => {
    const sombras = (trae: ConQueJuegas) => {
      let total = 0;
      let deFarol = 0;
      for (let s = 0; s < 60; s++) {
        let p = nuevaPartida(`sombra-${s}`, 'chema', 60, trae).partida;
        for (let n = 0; n < 60 && p.duelo.fase !== 'finMano' && p.duelo.fase !== 'finDuelo'; n++) {
          if (leTocaAlRival(p)) {
            const r = jugarRival(p);
            if (r.novedades.sombra) {
              total++;
              const d = r.novedades.decision;
              if (d?.tipo === 'envite' && d.envite.farol) deFarol++;
            }
            p = r.partida;
          } else {
            const { opciones } = accionesValidas(p.duelo);
            const accion: AccionDuelo = opciones.some((o) => o.tipo === 'corto')
              ? corto
              : opciones.some((o) => o.tipo === 'paso')
                ? { tipo: 'paso', lado: 'jugador' }
                : { tipo: 'noQuiero', lado: 'jugador' };
            p = jugarJugador(p, opciones.some((o) => o.tipo === 'trato') ? { tipo: 'trato', lado: 'jugador', acepta: false } : accion).partida;
          }
        }
      }
      return { total, deFarol };
    };
    const conMonaguillo = sombras({ companero: 'monaguillo' });
    expect(conMonaguillo.total).toBeGreaterThan(0);
    expect(conMonaguillo.deFarol).toBeGreaterThan(0);
    expect(sombras({ companero: 'lazarillo' }).total).toBe(0);
  });
});

describe('el Veterano', () => {
  const veterano = (rs: readonly ResultadoPartida[]) =>
    eventosDe(rs).flatMap((e) => (e.tipo === 'recuento' ? e.cobros.filter((c) => c.concepto === 'veterano') : []));

  it('cada envite que te quieren y ganas te da una piedra más', () => {
    const manos = { jugador: 'R R R R', rival: '3 3 3 C' };
    const con = jugarMano(partidaCon('ruperto', manos, { companero: 'veterano' }), true);
    // Con cuatro reyes ganas dos envites queridos: el de la Grande y el de los Pares.
    expect(veterano(con.resultados)).toEqual([
      { lance: 'grande', lado: 'jugador', piedras: 1, concepto: 'veterano' },
      { lance: 'pares', lado: 'jugador', piedras: 1, concepto: 'veterano' },
    ]);
    const sin = jugarMano(partidaCon('ruperto', manos), true);
    expect(veterano(sin.resultados)).toEqual([]);
    expect(con.partida.duelo.marcador.jugador).toBe(sin.partida.duelo.marcador.jugador + 2);
  });

  it('su seña envida 3 a la Grande y el rival no puede rechazarlo ni subirlo, si llevas dos reyes', () => {
    const p = jugarJugador(partidaCon('lucia', { jugador: 'R R 5 4', rival: '4 5 6 7' }, { companero: 'veterano' }), corto).partida;
    expect(puedeUsarSena(p)).toBe(true);
    const tirado = usarSena(p);
    expect(tirado.novedades.efecto).toEqual({ tipo: 'veterano' });
    expect(tirado.partida.duelo.envite).toMatchObject({ envidador: 'jugador', apuesta: 3 });
    expect(tirado.partida.duelo.envite?.ordago).toBeFalsy();
    const r = jugarRival(tirado.partida);
    expect(r.novedades.eventos).toContainEqual({ tipo: 'envite', lance: 'grande', lado: 'rival', accion: { tipo: 'quiero' } });
    expect(r.partida.extras.ordagoObligado).toBe(false);
    // Con la mejor mano del mundo tampoco puede subirlo.
    const fuerte = usarSena(jugarJugador(partidaCon('chema', { jugador: 'R R 5 4', rival: 'R R 3 3' }, { companero: 'veterano' }), corto).partida);
    expect(jugarRival(fuerte.partida).novedades.eventos).toContainEqual({ tipo: 'envite', lance: 'grande', lado: 'rival', accion: { tipo: 'quiero' } });
    // Con un rey solo, no.
    const unRey = jugarJugador(partidaCon('lucia', { jugador: 'R 6 5 4', rival: '4 5 6 7' }, { companero: 'veterano' }), corto).partida;
    expect(puedeUsarSena(unRey)).toBe(false);
  });
});

describe('el Afilador', () => {
  /** Le echas un órdago a la Grande con una chica de ases a quien lleva tres reyes: te lo quiere. */
  const querido = () => {
    let p = partidaCon('lucia', { jugador: 'A A 2 4', rival: 'R R 3 C' }, { companero: 'afilador' });
    p = jugarJugador(p, corto).partida;
    p = jugarJugador(p, { tipo: 'ordago', lado: 'jugador' }).partida;
    return jugarRival(p);
  };

  it('si te quieren el órdago, la mesa espera a que elijas el lance', () => {
    const r = querido();
    expect(r.partida.extras.ordagoEnVilo).toBe(true);
    expect(r.novedades.eventos).toEqual([{ tipo: 'envite', lance: 'grande', lado: 'rival', accion: { tipo: 'quiero' } }]);
    expect(leTocaAlRival(r.partida)).toBe(false);
    expect(puedeUsarSena(r.partida)).toBe(false);
    expect(r.partida.duelo.fase).toBe('envite');
  });

  it('llevarlo a la Chica gasta la seña y lo decide la Chica', () => {
    const fin = resolverOrdago(querido().partida, 'chica');
    expect(fin.novedades.eventos.find((e) => e.tipo === 'ordago')).toMatchObject({ lance: 'chica', cantado: 'grande', ganador: 'jugador' });
    expect(fin.novedades.eventos.filter((e) => e.tipo === 'envite')).toEqual([]);
    expect(fin.novedades.efecto).toEqual({ tipo: 'afilador', lance: 'chica' });
    expect(fin.partida.duelo.ganador).toBe('jugador');
    expect(fin.partida.duelo.lances.at(-1)?.ordagoA).toBe('chica');
    expect(fin.partida.extras.senasUsadas).toBe(1);
    expect(fin.partida.extras.ordagoEnVilo).toBe(false);
  });

  it('dejarlo como estaba no gasta la seña', () => {
    for (const lance of [null, 'grande'] as const) {
      const fin = resolverOrdago(querido().partida, lance);
      expect(fin.novedades.eventos.find((e) => e.tipo === 'ordago')).toMatchObject({ lance: 'grande', ganador: 'rival' });
      expect(fin.partida.extras.senasUsadas).toBe(0);
      expect(fin.novedades.efecto).toBeNull();
    }
  });

  it('sin órdago esperando no se puede resolver', () => {
    expect(() => resolverOrdago(nuevaPartida('afilador', 'dani', 60, { companero: 'afilador' }).partida, 'chica')).toThrow();
  });

  it('tu Cara no baja de 30', () => {
    const minimo = (trae: ConQueJuegas) => {
      let menor = 100;
      for (let s = 0; s < 12; s++) {
        jugarDuelo(nuevaPartida(`cara-${s}`, 'engracia', 60, trae).partida, `cara-${s}`, (p) => (menor = Math.min(menor, p.caraJugador)));
      }
      return menor;
    };
    expect(minimo({})).toBeLessThan(30);
    expect(minimo({ companero: 'afilador' })).toBeGreaterThanOrEqual(30);
  });
});

describe('la Maruja', () => {
  it('antes de cada duelo te cuenta un tic: el que menos conoces sube de nivel', () => {
    let libreta: Libreta = libretaVacia();
    const tics = ticsActivos(RIVALES.chema, 0);
    const vistos: (string | null)[] = [];
    for (let i = 0; i < tics.length * 2 + 1; i++) {
      const r = chismeDeLaMaruja(libreta, 'chema');
      vistos.push(r.tic);
      if (r.tic) expect(r.cambios).toHaveLength(1);
      libreta = r.libreta;
    }
    // Primero todos a nivel 2, luego a nivel 3; después ya no queda nada que contar.
    expect(vistos.slice(0, tics.length * 2).every(Boolean)).toBe(true);
    expect(vistos.at(-1)).toBeNull();
    for (const tic of tics) expect(nivelDe(libreta.rivales.chema?.[tic.id])).toBe(3);
  });

  it('cuenta la verdad del tic: los aciertos van con su fiabilidad, y los de adorno no aciertan', () => {
    const { libreta } = chismeDeLaMaruja(libretaVacia(), 'engracia');
    const [[id, nota]] = Object.entries(libreta.rivales.engracia ?? {}) as [[string, { vistos: number; aciertos: number }]];
    const tic = ticsActivos(RIVALES.engracia, 0).find((t) => t.id === id)!;
    expect(nota.vistos).toBe(4);
    expect(nota.aciertos).toBe(tic.disparador === 'ninguno' ? 0 : Math.round(4 * tic.fiabilidad));
  });

  it('su seña hace que el rival se olvide de tus faroles', () => {
    const p = nuevaPartida('maruja', 'engracia', 60, { companero: 'maruja' }).partida;
    expect(puedeUsarSena(p)).toBe(false);
    const pillado = { ...p, memoria: { ...p.memoria, farolesDescubiertos: 2, penitencia: true } };
    expect(puedeUsarSena(pillado)).toBe(true);
    const r = usarSena(pillado);
    expect(r.partida.memoria.farolesDescubiertos).toBe(0);
    expect(r.partida.memoria.penitencia).toBe(false);
    expect(r.novedades.efecto).toEqual({ tipo: 'maruja' });
  });
});

describe('el Militar', () => {
  /** Don Rodrigo, con mano floja, cambia una carta al empezar la Grande. */
  const manos = { jugador: 'R C S 7', rival: '7 6 5 4' };

  it('pilla el cambio de Don Rodrigo: la mano no vale y te llevas 5 piedras', () => {
    const r = jugarJugador(partidaCon('bonifacio', manos, { companero: 'militar' }), corto);
    expect(r.novedades.eventos.find((e) => e.tipo === 'manoAnulada')).toMatchObject({ tramposo: 'rival', cobra: 'jugador', piedras: 5 });
    expect(r.partida.duelo.marcador).toEqual({ jugador: 5, rival: 0 });
    expect(r.partida.duelo.fase).toBe('finMano');
    // Sin el Militar, cambia sin que nadie se entere.
    const sin = jugarJugador(partidaCon('bonifacio', manos), corto);
    expect(sin.novedades.eventos.some((e) => e.tipo === 'cartaCambiada')).toBe(true);
    expect(sin.novedades.eventos.some((e) => e.tipo === 'manoAnulada')).toBe(false);
  });

  it('su «¡Alto ahí!»: en esa mano el rival ni tira órdago ni sube', () => {
    const p = nuevaPartida('militar', 'chema', 60, { companero: 'militar' }).partida;
    const r = usarSena(p);
    expect(r.partida.extras.sinOrdagoMano).toBe(p.duelo.numeroMano);
    expect(r.novedades.efecto).toEqual({ tipo: 'militar' });
    expect(puedeUsarSena(r.partida)).toBe(false);
  });
});

describe('el Dulzainero', () => {
  it('su jota: en esa mano, los tics con motivo salen siempre', () => {
    const contar = (conJota: boolean) => {
      let verdaderos = 0;
      for (let s = 0; s < 40; s++) {
        let p = nuevaPartida(`jota-${s}`, 'chema', 60, { companero: 'dulzainero' }).partida;
        if (conJota) p = usarSena(p).partida;
        verdaderos += jugarMano(p).resultados.flatMap((r) => r.novedades.tics).filter((t) => t.verdadero).length;
      }
      return verdaderos;
    };
    expect(contar(true)).toBeGreaterThan(contar(false));
  });

  it('dos jotas por duelo, una por mano', () => {
    const p = nuevaPartida('jota', 'chema', 60, { companero: 'dulzainero' }).partida;
    const r = usarSena(p);
    expect(r.partida.extras.jotaMano).toBe(p.duelo.numeroMano);
    expect(puedeUsarSena(r.partida)).toBe(false);
    expect(senasQueQuedan(r.partida)).toBe(1);
  });

  it('al rival le dan más miedo tus órdagos: te los quiere menos', () => {
    const quiere = (trae: ConQueJuegas) => {
      let veces = 0;
      for (let s = 0; s < 60; s++) {
        // Manolo, con una Grande regular: sin redoble te lo quiere casi siempre.
        let p = partidaCon('manolo', { jugador: '4 5 6 7', rival: 'R C 7 6' }, trae, 'jugador', `miedo-${s}`);
        p = jugarJugador(p, corto).partida;
        p = jugarJugador(p, { tipo: 'ordago', lado: 'jugador' }).partida;
        const r = jugarRival(p);
        if (r.novedades.eventos.some((e) => e.tipo === 'envite' && e.lado === 'rival' && e.accion.tipo === 'quiero')) veces++;
      }
      return veces;
    };
    expect(quiere({ companero: 'dulzainero' })).toBeLessThan(quiere({}));
  });
});

describe('desbloquear compañeros', () => {
  const hechos = (h: Partial<HechosDuelo> = {}): HechosDuelo => ({
    rival: 'dani',
    ganado: false,
    farolesCreidos: 0,
    ordagosGanados: 0,
    lancesPerdidos: 3,
    tratosAceptados: 0,
    ...h,
  });
  const nuevosCon = (h: Partial<HechosDuelo>, libreta = libretaVacia()) => apuntarDuelo(progresoVacio(), hechos(h), libreta).nuevos;

  it('cada uno con lo suyo', () => {
    expect(nuevosCon({})).toEqual([]);
    expect(nuevosCon({ farolesCreidos: 3 })).toEqual(['tahur']);
    expect(nuevosCon({ farolesCreidos: 2 })).toEqual([]);
    expect(nuevosCon({ ganado: true, lancesPerdidos: 0 })).toEqual(['moza']);
    expect(nuevosCon({ ganado: false, lancesPerdidos: 0 })).toEqual([]);
    expect(nuevosCon({ ganado: true, rival: 'anselmo' })).toEqual(['monaguillo']);
    expect(nuevosCon({ ganado: true, rival: 'fulgencio' })).toEqual(['militar']);
    expect(nuevosCon({ ganado: true, rival: 'fulgencio', tratosAceptados: 1 })).toEqual([]);
    expect(nuevosCon({ ordagosEnLaGira: 3 })).toEqual(['dulzainero']);
    expect(apuntarHito(progresoVacio(), { tipo: 'arena', arena: 1 }).nuevos).toEqual([]);
    expect(apuntarHito(progresoVacio(), { tipo: 'arena', arena: 2 }).nuevos).toEqual(['jubilado']);
    expect(apuntarHito(progresoVacio(), { tipo: 'giraCompleta' }).nuevos).toEqual(['afilador']);
  });

  it('el Veterano: 10 órdagos ganados en total, sumando duelos', () => {
    let progreso = progresoVacio();
    const nuevos: IdCompanero[] = [];
    for (let i = 0; i < 4; i++) {
      const r = apuntarDuelo(progreso, hechos({ ordagosGanados: 3 }), libretaVacia());
      progreso = r.progreso;
      nuevos.push(...r.nuevos);
    }
    expect(progreso.ordagosGanados).toBe(12);
    expect(nuevos).toEqual(['veterano']);
  });

  it('la Maruja: 10 tics distintos apuntados en la Libreta, de cualquier rival', () => {
    const libreta: Libreta = { rivales: {} };
    const rivales = ['lucia', 'dani', 'ruben', 'chema', 'tono', 'manolo'] as const;
    let n = 0;
    for (const rival of rivales) {
      for (const tic of ticsActivos(RIVALES[rival], 0)) {
        if (n >= 9) break;
        libreta.rivales[rival] = { ...libreta.rivales[rival], [tic.id]: { vistos: 1, aciertos: 1 } };
        n++;
      }
    }
    expect(ticsApuntados(libreta)).toBe(9);
    expect(nuevosCon({}, libreta)).toEqual([]);
    libreta.rivales.engracia = { [ticsActivos(RIVALES.engracia, 0)[0]!.id]: { vistos: 1, aciertos: 0 } };
    expect(nuevosCon({}, libreta)).toEqual(['maruja']);
  });

  it('lo desbloqueado no se repite', () => {
    const una = apuntarDuelo(progresoVacio(), hechos({ farolesCreidos: 3 }), libretaVacia());
    const otra = apuntarDuelo(una.progreso, hechos({ farolesCreidos: 5 }), libretaVacia());
    expect(otra.nuevos).toEqual([]);
    expect(otra.progreso.companeros).toEqual(['tahur']);
    expect(juntar(una.progreso, ['tahur', 'lazarillo'])).toBe(una.progreso);
  });

  it('se guarda entre giras, y lo que ya no existe se olvida', () => {
    const datos = new Map<string, string>();
    const almacen: Almacen = { getItem: (k) => datos.get(k) ?? null, setItem: (k, v) => void datos.set(k, v), removeItem: (k) => void datos.delete(k) };
    expect(cargarProgreso(almacen)).toEqual(progresoVacio());
    guardarProgreso({ companeros: ['tahur', 'moza'], ordagosGanados: 4 }, almacen);
    expect(cargarProgreso(almacen)).toEqual({ companeros: ['tahur', 'moza'], ordagosGanados: 4 });
    guardarProgreso({ companeros: ['tahur', 'pregonero' as IdCompanero], ordagosGanados: 4 }, almacen);
    expect(cargarProgreso(almacen).companeros).toEqual(['tahur']);
  });
});
