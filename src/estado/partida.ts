import { CARA } from '../datos/cara';
import type { IdCompanero } from '../datos/companeros';
import { COMPANEROS, EFECTOS_COMPANEROS } from '../datos/companeros';
import { piedrasDeFiesta, type IdAviso } from '../datos/gira';
import { IA } from '../datos/ia';
import type { IdObjeto } from '../datos/objetos';
import { REGLAS_BASE, type Reglas } from '../datos/reglas';
import {
  animoDe,
  estaAchispado,
  haceSenasDeMentira,
  manoDeLaCana,
  parametrosEnLaMano,
  RIVALES,
  ticsEnJuego,
  type AnimoRival,
  type DefinicionTic,
  type IdRival,
  type PerfilRival,
} from '../datos/rivales';
import { Azar, estadoDesdeSemilla, type EstadoAzar } from '../nucleo/azar';
import { aplicarCambiosDeCara, cambiosDeCara, type CambioCara } from '../nucleo/cara';
import { mismaCarta, rango, type Carta } from '../nucleo/carta';
import { ErrorJugada } from '../nucleo/comun';
import { accionesValidas, anularMano, aplicarAccion, cambiarCarta, crearDuelo, repartirOtraVez, type AccionDuelo, type EstadoDuelo } from '../nucleo/duelo';
import type { EventoDuelo } from '../nucleo/eventos';
import { calcularFuerza } from '../nucleo/ia/fuerza';
import { memoriaInicial, recordar, type MemoriaRival } from '../nucleo/ia/memoria';
import { decidirRival, vistaDe, type DecisionRival } from '../nucleo/ia/rival';
import { mejorSena, seTeNota, sortearTics, type ContextoTic, type MomentoTic, type SenaFamilia, type TicDisparado } from '../nucleo/ia/tics';
import { LANCES, type Lance } from '../nucleo/lances';
import { tieneJuego, tienePares } from '../nucleo/mano';
import type { Modificador } from '../nucleo/modificadores';
import type { Cobro, CobrosDeLaMano } from '../nucleo/recuento';

/**
 * Un duelo contra un rival con IA: el estado del motor, lo que el rival recuerda, su azar
 * con semilla y la Cara del jugador. En la gira lleva además el compañero, los amuletos y los
 * efectos de lo que se usa de la bolsa. Todo es JSON, así que se guarda tal cual.
 */

export const VERSION_PARTIDA = 3;

/** Lo que trae el jugador de la gira y los efectos de lo que va usando en el duelo. */
export interface ExtrasPartida {
  companero: IdCompanero | null;
  /** Señas del compañero ya usadas en este duelo. */
  senasUsadas: number;
  /** Amuletos y objetos raros que lleva (pasivos). */
  amuletos: IdObjeto[];
  /** Fiesta patronal: los dos empezaron con piedras. */
  fiesta: boolean;
  /** Chato de vino: en esta mano el rival canta su mano (0 si no). */
  cartasVistasMano: number;
  /** Darle conversación: en esta mano el rival no puede tirar órdago ni subir (0 si no). */
  sinOrdagoMano: number;
  /** Copa de anís: en esta mano ganas los empates (0 si no). */
  anisMano: number;
  /** Café de puchero: en esta mano hay una ronda más de mus (0 si no). */
  cafeMano: number;
  /** Invitar a una ronda: rechaza tu próximo envite, lleve lo que lleve. */
  invitado: boolean;
  /** Hacerle la pelota: hasta esta mano te quiere más los envites (0 si no). */
  pelotaHastaMano: number;
  /** Los Apuntes de Chema: el próximo tic se explica. */
  explicarTic: boolean;
  apuntesUsados: boolean;
  /** La Garrota del abuelo ya se ha usado en este duelo. Las partidas de antes no lo traen. */
  garrotaUsada?: boolean;
  /** La Baraja del concurso: la mano en que ya has elegido carta (0 si no). */
  barajaMano?: number;
  /** La Baraja del concurso: vas a descartar estas y eliges cuál de las dos del mazo te quedas. */
  eligeCarta?: { descartes: Carta[]; opciones: [Carta, Carta] } | null;
  /** El Lazarillo te ha enseñado esta carta del rival en esta mano. */
  cartaEnsenada: { mano: number; carta: Carta } | null;
  /** La Recaudadora: si ganas el próximo órdago, cobras el triple. */
  triplicaOrdago: boolean;
  /** Su secuaz le ha avisado de cómo juegas: arrugado hasta que se crezca. */
  aviso?: IdAviso | null;
  // Las señas de los compañeros que se desbloquean (noviembre de 2026). Opcionales: las
  // partidas guardadas de antes no las traen.
  /** La Moza: en esta mano el rival ni hace tics ni te lee (0 si no). */
  mozaMano?: number;
  /** El Dulzainero: en esta mano los tics del rival salen siempre que tienen motivo (0 si no). */
  jotaMano?: number;
  /** El Veterano: tu órdago a la Grande no se puede rechazar. */
  ordagoObligado?: boolean;
  /** El Afilador: el rival ha querido tu órdago y falta decir a qué lance se juega. */
  ordagoEnVilo?: boolean;
}

/** Un tic que se vio y luego se vieron las cartas: va a la Libreta. */
export interface TicObservado {
  id: string;
  verdadero: boolean;
}

/** Lo que cuenta para los reales, la plaza y la Libreta al acabar el duelo. */
export interface Estadisticas {
  /** Envites queridos que ganaste. */
  envitesGanados: number;
  /** Faroles tuyos que el rival no quiso. */
  farolesCreidos: number;
  ordagosGanados: number;
  /** Órdagos ganados con la seña de la Recaudadora. */
  ordagosTriplicados: number;
  /** Lances de Grande que se llevó el rival (para la apuesta del forastero). */
  grandesPerdidas: number;
  observaciones: TicObservado[];
  /** Lances que ha cobrado el rival (para desbloquear a la Moza). Las partidas de antes no lo traen. */
  lancesPerdidos?: number;
  /** Tratos de Aurelio que has aceptado (para desbloquear al Militar). */
  tratosAceptados?: number;
  /** Se te ha notado el pulso en este duelo (lo que Don Agapito le cuenta al tío Arturo). */
  seTeNoto?: boolean;
}

export interface Partida {
  version: typeof VERSION_PARTIDA;
  semilla: string;
  rivalId: IdRival;
  duelo: EstadoDuelo;
  memoria: MemoriaRival;
  azarIA: EstadoAzar;
  /** Cara del jugador (0–100). Pasa de un duelo al siguiente. */
  caraJugador: number;
  /** Cara a 0: durante este duelo el rival te ve el tic. */
  expuesto: boolean;
  extras: ExtrasPartida;
  estadisticas: Estadisticas;
  /** Tics de la mano en curso, hasta que se vean las cartas. */
  ticsDeLaMano: TicObservado[];
}

/** Lo que se acaba de usar de la bolsa, para contarlo en el acta. */
export type EfectoUsado =
  | { tipo: 'orujo' | 'chato' | 'conversacion' | 'apuntes' | 'recaudadora' | 'copaAnis' | 'cafePuchero' | 'invitarRonda' | 'pelota' }
  | { tipo: 'lazarillo'; carta: Carta }
  /** El Tahúr ha cambiado la carta sin que le pillen (si le pillan, lo cuenta el evento `manoAnulada`). */
  | { tipo: 'tahur'; sale: Carta; entra: Carta }
  | { tipo: 'jubilado'; tieneJuego: boolean }
  /** `estaMano`: vale para la mano en curso (si no, para la siguiente). */
  | { tipo: 'moza' | 'dulzainero'; estaMano: boolean }
  | { tipo: 'monaguillo' | 'veterano' | 'maruja' | 'militar' }
  | { tipo: 'afilador'; lance: Lance }
  /** La Garrota del abuelo: la seña de lo mejor que lleva el rival (`null`: nada que señalar). */
  | { tipo: 'garrota'; sena: SenaFamilia | null }
  /** La Baraja del concurso: la carta que te has quedado. */
  | { tipo: 'baraja'; carta: Carta };

/** Lo que ha pasado con una acción, para que la interfaz lo enseñe. */
export interface Novedades {
  eventos: EventoDuelo[];
  tics: TicDisparado[];
  /** Decisión del rival, si la acción era suya (modo de depuración). */
  decision: DecisionRival | null;
  seEnfada: boolean;
  imponePenitencia: boolean;
  cambiosCara: CambioCara[];
  /** Cara a 0: al jugador se le ha notado el tic. */
  seTeNota: boolean;
  /** Doña Ignacia se ha dado cuenta de que la mirabas. */
  seOfende: boolean;
  /** Rubén o Chema cambian de ánimo con el marcador. */
  animo: { antes: AnimoRival; despues: AnimoRival } | null;
  /** Algo de la bolsa que se acaba de usar. */
  efecto: EfectoUsado | null;
  /** La Medalla de la Virgen acaba de librar un farol pillado. */
  medalla: boolean;
  /** El duelo empieza con el jefe avisado. */
  aviso: IdAviso | null;
  /** Manolo se acaba de achispar. */
  seAchispa: boolean;
  /** El Monaguillo: al rival se le oscurece la cara (¿va de farol?). */
  sombra: boolean;
  /** La Maruja, al empezar el duelo: el tic que te ha contado (`null` en `tic` si ya lo sabías todo). */
  chisme: { tic: string | null } | null;
  /** El abuelo empieza a hacer señas de mentira (alguien ha llegado a 10 piedras). */
  senasFalsas: boolean;
  /** La familia, al empezar el duelo: cuántos faroles tuyos sabe ya. */
  sabido: number | null;
  /** El rival te acaba de calar (Don Agapito, el tío Arturo): desde ahora se te nota. */
  teCala: boolean;
}

export interface ResultadoPartida {
  partida: Partida;
  novedades: Novedades;
}

const sinNovedades = (): Novedades => ({
  eventos: [],
  tics: [],
  decision: null,
  seEnfada: false,
  imponePenitencia: false,
  cambiosCara: [],
  seTeNota: false,
  seOfende: false,
  animo: null,
  efecto: null,
  medalla: false,
  aviso: null,
  seAchispa: false,
  sombra: false,
  chisme: null,
  senasFalsas: false,
  sabido: null,
  teCala: false,
});

/** Si con este rival ya se te nota el pulso: con la Cara a 0, o antes con los que te leen. */
export function seTeVe(rival: IdRival, cara: number): boolean {
  const { teLee } = RIVALES[rival];
  return cara <= CARA.minimo || (teLee !== undefined && cara < teLee.caraPorDebajoDe);
}

export function extrasVacios(): ExtrasPartida {
  return {
    companero: null,
    senasUsadas: 0,
    amuletos: [],
    fiesta: false,
    cartasVistasMano: 0,
    sinOrdagoMano: 0,
    anisMano: 0,
    cafeMano: 0,
    invitado: false,
    pelotaHastaMano: 0,
    explicarTic: false,
    apuntesUsados: false,
    cartaEnsenada: null,
    triplicaOrdago: false,
    mozaMano: 0,
    jotaMano: 0,
    ordagoObligado: false,
    ordagoEnVilo: false,
  };
}

export function estadisticasVacias(): Estadisticas {
  return {
    envitesGanados: 0,
    farolesCreidos: 0,
    ordagosGanados: 0,
    ordagosTriplicados: 0,
    grandesPerdidas: 0,
    observaciones: [],
    lancesPerdidos: 0,
    tratosAceptados: 0,
  };
}

/** Lo que el jugador trae a un duelo de la gira. */
export interface ConQueJuegas {
  companero?: IdCompanero | null;
  amuletos?: readonly IdObjeto[];
  /** Fiesta patronal: los dos empiezan con piedras. */
  fiesta?: boolean;
  /** Lo que cambian las reglas en este duelo: a cuántas piedras, una sola mano… */
  reglas?: Partial<Reglas>;
  /** Su secuaz le ha avisado de cómo juegas. */
  aviso?: IdAviso | null;
  /** La familia: lo que ya saben de ti los de antes (tus envites y los faroles que te han pillado). */
  sabido?: { faroles: number; envites: number } | null;
}

export function nuevaPartida(
  semilla: string,
  rivalId: IdRival = 'ruperto',
  cara: number = CARA.inicial,
  trae: ConQueJuegas = {},
): ResultadoPartida {
  const perfil = RIVALES[rivalId];
  const extras: ExtrasPartida = {
    ...extrasVacios(),
    companero: trae.companero ?? null,
    amuletos: [...(trae.amuletos ?? [])],
    fiesta: trae.fiesta ?? false,
    aviso: trae.aviso ?? null,
  };
  const enFiesta = piedrasDeFiesta(trae.reglas?.piedrasParaGanar ?? REGLAS_BASE.piedrasParaGanar);
  const modificadores: Modificador[] = extras.fiesta ? [{ id: 'fiesta', piedrasIniciales: () => enFiesta }] : [];
  // La Moza: empiezas con piedras.
  if (extras.companero === 'moza') {
    modificadores.push({ id: 'moza', piedrasIniciales: (lado) => (lado === 'jugador' ? EFECTOS_COMPANEROS.moza.piedrasIniciales : 0) });
  }
  // La Casa: Don Rodrigo es mano en el primer reparto.
  const { estado, eventos } = crearDuelo({
    semilla,
    quienEsMano: perfil.casa ? 'rival' : undefined,
    modificadores,
    ...(trae.reglas ? { reglas: trae.reglas } : {}),
  });
  const partida: Partida = {
    version: VERSION_PARTIDA,
    semilla,
    rivalId,
    duelo: estado,
    // «En esta casa todo se cuenta»: empieza sabiendo lo que te pillaron los anteriores.
    memoria: { ...memoriaInicial(), envitesJugador: trae.sabido?.envites ?? 0, farolesDescubiertos: trae.sabido?.faroles ?? 0 },
    azarIA: estadoDesdeSemilla(`${semilla}/ia`),
    caraJugador: cara,
    expuesto: seTeVe(rivalId, cara),
    extras,
    estadisticas: estadisticasVacias(),
    ticsDeLaMano: [],
  };
  const inicio = procesar(partida, eventos, new Azar(partida.azarIA), {});
  return { ...inicio, novedades: { ...inicio.novedades, aviso: extras.aviso ?? null, sabido: trae.sabido?.faroles ? trae.sabido.faroles : null } };
}

/** Le toca al rival (salvo si ha querido tu órdago y el Afilador está eligiendo el lance). */
export function leTocaAlRival(partida: Partida): boolean {
  return partida.duelo.fase !== 'finDuelo' && partida.duelo.turno === 'rival' && !partida.extras.ordagoEnVilo && !partida.extras.eligeCarta;
}

export function jugarJugador(partida: Partida, accion: AccionDuelo): ResultadoPartida {
  if ('lado' in accion && accion.lado !== 'jugador') throw new ErrorJugada('El jugador solo puede jugar por sí mismo');
  if (partida.extras.eligeCarta) throw new ErrorJugada('Antes hay que elegir la carta de la Baraja del concurso');
  // La Baraja del concurso: una vez por mano, al descartarte, ves dos cartas del mazo y eliges una.
  if (accion.tipo === 'descartar' && puedeElegirCarta(partida, accion.cartas.length)) {
    const [una, otra] = partida.duelo.mazo.cartas;
    return {
      partida: { ...partida, extras: { ...partida.extras, eligeCarta: { descartes: [...accion.cartas], opciones: [una!, otra!] } } },
      novedades: sinNovedades(),
    };
  }
  const azar = new Azar(partida.azarIA);
  const { estado, eventos } = aplicarAccion(partida.duelo, accion, modificadoresDe(partida, azar.siguiente()));
  return ofendePorOrdagoTemprano(partida, accion, procesar({ ...partida, duelo: estado }, eventos, azar, { marcadorAntes: partida.duelo.marcador }));
}

/**
 * Doña Ignacia: un órdago antes de la mano en que empieza a aceptarlos le parece una falta de
 * respeto. Se ofende siempre (no hay que pillarlo: se ve) y no hace tics en lo que queda de mano
 * ni en la siguiente.
 */
function ofendePorOrdagoTemprano(antes: Partida, accion: AccionDuelo, resultado: ResultadoPartida): ResultadoPartida {
  const perfil = RIVALES[antes.rivalId];
  const { numeroMano } = antes.duelo;
  if (accion.tipo !== 'ordago' || !perfil.ofendeOrdagoTemprano || !perfil.ordagoDesdeMano || numeroMano >= perfil.ordagoDesdeMano) {
    return resultado;
  }
  const memoria = { ...resultado.partida.memoria, ofendidaHastaMano: numeroMano + perfil.ofendeOrdagoTemprano.manos };
  return { partida: { ...resultado.partida, memoria }, novedades: { ...resultado.novedades, tics: [], seOfende: true } };
}

/** El rival decide y juega su acción. */
export function jugarRival(partida: Partida): ResultadoPartida {
  const perfil = RIVALES[partida.rivalId];
  const { duelo } = partida;
  const azar = new Azar(partida.azarIA);
  const tiradaTrato = azar.siguiente();

  // Cara a 0: el rival te ve el tic en el lance que se juega.
  let senal: 'seNota' | 'noSeNota' | null = null;
  if (partida.expuesto && duelo.fase === 'envite' && duelo.lanceActual) {
    const fuerzaJugador = calcularFuerza(duelo.cartas.jugador, duelo.quienEsMano === 'jugador', duelo.reglas.modoReyes);
    senal = seTeNota(fuerzaJugador[duelo.lanceActual], azar).seNota ? 'seNota' : 'noSeNota';
  }

  const vista = vistaDe(duelo, 'rival');
  const { extras: x } = partida;
  // Darle conversación o el «¡Alto ahí!» del Militar: ni órdago ni subir.
  const distraido = x.sinOrdagoMano === duelo.numeroMano;
  // Con la pelota hecha, te quiere como si tu Cara estuviera más baja.
  const caraQueVe = x.pelotaHastaMano >= duelo.numeroMano ? Math.max(CARA.minimo, partida.caraJugador - CARA.pelota) : partida.caraJugador;
  const decidida = decidirRival(
    vista,
    {
      perfil,
      memoria: partida.memoria,
      caraJugador: caraQueVe,
      senal,
      distraido,
      avisado: Boolean(x.aviso),
      sinLeerte: x.mozaMano === duelo.numeroMano,
      miedoExtra: x.companero === 'dulzainero' ? EFECTOS_COMPANEROS.dulzainero.miedoOrdago : 0,
    },
    azar,
  );
  const tuOrdago = Boolean(vista.envite?.ordago) && vista.envite?.envidador === 'jugador';
  // El Veterano: su envite a la Grande no se puede rechazar (ni subir).
  const obligado = Boolean(x.ordagoObligado) && vista.envite?.envidador === 'jugador' && duelo.lanceActual === 'grande' && decidida.tipo === 'envite';
  // Le has invitado a una ronda: rechaza tu próximo envite, lleve lo que lleve.
  const rechaza = !obligado && x.invitado && decidida.tipo === 'envite' && vista.envite?.envidador === 'jugador';
  const decision: DecisionRival = obligado
    ? { ...decidida, accion: { tipo: 'quiero', lado: 'rival' } }
    : rechaza
      ? { ...decidida, accion: { tipo: 'noQuiero', lado: 'rival' } }
      : decidida;

  // El Monaguillo: cuando el rival abre de farol, a veces se le oscurece la cara (y a veces en falso).
  const sombra =
    x.companero === 'monaguillo' && decision.tipo === 'envite' && vista.envite && !vista.envite.envidador
      ? sortearTics([SOMBRA_DEL_MONAGUILLO], {
          cartas: duelo.cartas.rival,
          modo: duelo.reglas.modoReyes,
          momento: { tipo: 'envite', lance: decision.lance },
          decision: { abre: true, farol: decision.envite.farol && decision.accion.tipo !== 'paso', responde: false },
          caraJugador: partida.caraJugador,
          faroleo: parametrosEnLaMano(perfil, duelo.numeroMano, Boolean(x.aviso)).faroleo,
        }, azar).length > 0
      : false;

  // Los tics pueden escaparse justo al decidir un envite.
  const ticsAlDecidir =
    decision.tipo === 'envite' && vista.envite
      ? sortearTicsDelRival(
          partida,
          { tipo: 'envite', lance: decision.lance },
          duelo.cartas.rival,
          {
            abre: !vista.envite.envidador,
            farol: decision.envite.farol && decision.accion.tipo !== 'paso',
            responde: vista.envite.envidador === 'jugador',
          },
          azar,
        )
      : [];

  // El Afilador: te han querido el órdago; antes de enseñar las cartas eliges a qué lance se juega.
  if (decision.accion.tipo === 'quiero' && tuOrdago && x.companero === 'afilador' && senasQueQuedan(partida) > 0 && duelo.lanceActual) {
    const quiere: EventoDuelo = { tipo: 'envite', lance: duelo.lanceActual, lado: 'rival', accion: { tipo: 'quiero' } };
    return {
      partida: { ...partida, azarIA: azar.estado(), extras: { ...x, ordagoEnVilo: true } },
      novedades: { ...sinNovedades(), eventos: [quiere], tics: ticsAlDecidir, decision, seTeNota: senal === 'seNota' },
    };
  }

  const { estado, eventos } = aplicarAccion(duelo, decision.accion, modificadoresDe(partida, tiradaTrato));
  const extras = rechaza ? { ...x, invitado: false } : x;
  const r = procesar({ ...partida, duelo: estado, extras }, eventos, azar, {
    decision,
    ticsPrevios: ticsAlDecidir,
    seTeNota: senal === 'seNota',
    marcadorAntes: duelo.marcador,
  });
  const conSombra = sombra ? { ...r, novedades: { ...r.novedades, sombra } } : r;
  // Si se te ha notado, queda apuntado (Don Agapito se lo cuenta al tío Arturo).
  return senal === 'seNota' ? { ...conSombra, partida: { ...conSombra.partida, estadisticas: { ...conSombra.partida.estadisticas, seTeNoto: true } } } : conSombra;
}

/** El «tic» del Monaguillo: el retrato se oscurece cuando el rival abre de farol. */
const SOMBRA_DEL_MONAGUILLO: DefinicionTic = {
  id: 'sombraMonaguillo',
  disparador: 'farol',
  fiabilidad: EFECTOS_COMPANEROS.monaguillo.fiabilidad,
  lances: LANCES,
};

/**
 * El Afilador: el rival ha querido tu órdago. Se juega en el lance que digas (`null` o el mismo:
 * como estaba, sin gastar la seña) y se enseñan las cartas.
 */
export function resolverOrdago(partida: Partida, lance: Lance | null): ResultadoPartida {
  const { duelo, extras } = partida;
  if (!extras.ordagoEnVilo || !duelo.lanceActual) throw new ErrorJugada('No hay ningún órdago esperando');
  const cantado = duelo.lanceActual;
  const mismo = (l: Lance) => l === cantado || ((l === 'juego' || l === 'punto') && (cantado === 'juego' || cantado === 'punto'));
  const cambia = lance !== null && !mismo(lance);
  const azar = new Azar(partida.azarIA);
  const mods = modificadoresDe(partida, azar.siguiente());
  if (cambia) mods.push({ id: 'afilador', lanceDelOrdago: () => lance });
  const sigue: Partida = { ...partida, extras: { ...extras, ordagoEnVilo: false, senasUsadas: extras.senasUsadas + (cambia ? 1 : 0) } };
  const { estado, eventos } = aplicarAccion(duelo, { tipo: 'quiero', lado: 'rival' }, mods);
  // El «quiero» ya se contó cuando lo dijo: no se repite.
  const sinQuiero = eventos.filter((e) => !(e.tipo === 'envite' && e.lado === 'rival' && e.accion.tipo === 'quiero'));
  const r = procesar({ ...sigue, duelo: estado }, sinQuiero, azar, { marcadorAntes: duelo.marcador });
  return cambia ? { ...r, novedades: { ...r.novedades, efecto: { tipo: 'afilador', lance } } } : r;
}

/** Si la Baraja del concurso deja elegir ahora: la llevas, no la has usado en esta mano y quedan cartas para robar sin rebarajar. */
function puedeElegirCarta(partida: Partida, descartas: number): boolean {
  const { extras, duelo } = partida;
  return (
    extras.amuletos.includes('barajaConcurso') &&
    extras.barajaMano !== duelo.numeroMano &&
    duelo.fase === 'descarte' &&
    duelo.turno === 'jugador' &&
    duelo.mazo.cartas.length >= Math.max(2, descartas + 1)
  );
}

/**
 * La Baraja del concurso: te quedas `elegida` (una de las dos que has visto) y la otra va al
 * fondo del mazo. Después se hace el descarte que habías pedido: la elegida es la primera que robas.
 */
export function resolverBaraja(partida: Partida, elegida: Carta): ResultadoPartida {
  const pendiente = partida.extras.eligeCarta;
  if (!pendiente) throw new ErrorJugada('No hay ninguna carta que elegir');
  const otra = pendiente.opciones.find((c) => !mismaCarta(c, elegida));
  if (!otra || !pendiente.opciones.some((c) => mismaCarta(c, elegida))) throw new ErrorJugada('Esa carta no es una de las dos');
  const resto = partida.duelo.mazo.cartas.filter((c) => !pendiente.opciones.some((o) => mismaCarta(o, c)));
  const duelo: EstadoDuelo = { ...partida.duelo, mazo: { ...partida.duelo.mazo, cartas: [elegida, ...resto, otra] } };
  const sigue: Partida = { ...partida, duelo, extras: { ...partida.extras, eligeCarta: null, barajaMano: duelo.numeroMano } };
  const r = jugarJugador(sigue, { tipo: 'descartar', lado: 'jugador', cartas: pendiente.descartes });
  return { ...r, novedades: { ...r.novedades, efecto: { tipo: 'baraja', carta: elegida } } };
}

/** Para probar (modo de depuración): cambia la Cara a mano. */
export function ajustarCara(partida: Partida, delta: number): Partida {
  const caraJugador = Math.max(CARA.minimo, Math.min(CARA.maximo, partida.caraJugador + delta));
  return { ...partida, caraJugador, expuesto: partida.expuesto || seTeVe(partida.rivalId, caraJugador) };
}

// ——— La bolsa: objetos y la seña del compañero ———

const manoEnCurso = (duelo: EstadoDuelo) => duelo.fase !== 'finMano' && duelo.fase !== 'finDuelo';

/** Si ahora se puede usar este objeto (los amuletos pasivos no se usan; los Apuntes, sí). */
export function puedeUsarObjeto(partida: Partida, id: IdObjeto): boolean {
  const { duelo, extras } = partida;
  if (duelo.fase === 'finDuelo') return false;
  switch (id) {
    case 'orujo':
      return partida.caraJugador < CARA.maximo;
    case 'chato':
      return manoEnCurso(duelo) && extras.cartasVistasMano !== duelo.numeroMano;
    case 'conversacion':
      return manoEnCurso(duelo) && extras.sinOrdagoMano !== duelo.numeroMano;
    case 'apuntesChema':
      return extras.amuletos.includes('apuntesChema') && !extras.apuntesUsados && !extras.explicarTic;
    case 'garrota':
      return extras.amuletos.includes('garrota') && !extras.garrotaUsada && manoEnCurso(duelo);
    case 'copaAnis':
      return manoEnCurso(duelo) && extras.anisMano !== duelo.numeroMano;
    case 'cafePuchero':
      return (duelo.fase === 'mus' || duelo.fase === 'descarte') && extras.cafeMano !== duelo.numeroMano;
    case 'invitarRonda':
      return !extras.invitado;
    case 'pelota':
      return extras.pelotaHastaMano < duelo.numeroMano;
    default:
      return false;
  }
}

/** Usa un objeto de la bolsa. Quien lo saca de la bolsa es la gira; aquí solo se aplica su efecto. */
export function usarObjeto(partida: Partida, id: IdObjeto): ResultadoPartida {
  if (!puedeUsarObjeto(partida, id)) throw new ErrorJugada(`Ahora no se puede usar ${id}`);
  const { duelo, extras } = partida;
  const novedades = sinNovedades();
  switch (id) {
    case 'orujo': {
      const cambio: CambioCara = { motivo: 'orujo', delta: CARA.orujo };
      const caraJugador = aplicarCambiosDeCara(partida.caraJugador, [cambio]);
      return { partida: { ...partida, caraJugador }, novedades: { ...novedades, cambiosCara: [cambio], efecto: { tipo: 'orujo' } } };
    }
    case 'chato':
      return {
        partida: { ...partida, extras: { ...extras, cartasVistasMano: duelo.numeroMano } },
        novedades: { ...novedades, efecto: { tipo: 'chato' } },
      };
    case 'conversacion':
      return {
        partida: { ...partida, extras: { ...extras, sinOrdagoMano: duelo.numeroMano } },
        novedades: { ...novedades, efecto: { tipo: 'conversacion' } },
      };
    case 'copaAnis':
      return { partida: { ...partida, extras: { ...extras, anisMano: duelo.numeroMano } }, novedades: { ...novedades, efecto: { tipo: 'copaAnis' } } };
    case 'cafePuchero':
      return { partida: { ...partida, extras: { ...extras, cafeMano: duelo.numeroMano } }, novedades: { ...novedades, efecto: { tipo: 'cafePuchero' } } };
    case 'invitarRonda':
      return { partida: { ...partida, extras: { ...extras, invitado: true } }, novedades: { ...novedades, efecto: { tipo: 'invitarRonda' } } };
    case 'garrota':
      return {
        partida: { ...partida, extras: { ...extras, garrotaUsada: true } },
        novedades: { ...novedades, efecto: { tipo: 'garrota', sena: mejorSena(duelo.cartas.rival, duelo.reglas.modoReyes) } },
      };
    case 'pelota': {
      // Vale para la mano en curso y la siguiente; entre manos, para las dos que vienen.
      const pelotaHastaMano = duelo.numeroMano + (manoEnCurso(duelo) ? 1 : 2);
      return { partida: { ...partida, extras: { ...extras, pelotaHastaMano } }, novedades: { ...novedades, efecto: { tipo: 'pelota' } } };
    }
    default:
      return {
        partida: { ...partida, extras: { ...extras, explicarTic: true } },
        novedades: { ...novedades, efecto: { tipo: 'apuntes' } },
      };
  }
}

export function senasQueQuedan(partida: Partida): number {
  const { companero, senasUsadas } = partida.extras;
  return companero ? Math.max(0, COMPANEROS[companero].senas - senasUsadas) : 0;
}

/** La mano en la que vale una seña que se usa ahora: la que se juega o, entre manos, la siguiente. */
const manoQueToca = (duelo: EstadoDuelo) => duelo.numeroMano + (duelo.fase === 'finMano' ? 1 : 0);

/** Los reyes del mazo que el Tahúr puede meter en tu mano (a 8 reyes, los treses también). */
export function reyesDelMazo(duelo: EstadoDuelo): Carta[] {
  const rey = rango({ numero: 12, palo: 'oros' }, duelo.reglas.modoReyes);
  // Primero los reyes de verdad y luego los treses, que cantan menos.
  return duelo.mazo.cartas.filter((c) => rango(c, duelo.reglas.modoReyes) === rey).sort((a, b) => b.numero - a.numero);
}

const reyesEnLaMano = (duelo: EstadoDuelo) => {
  const rey = rango({ numero: 12, palo: 'oros' }, duelo.reglas.modoReyes);
  return duelo.cartas.jugador.filter((c) => rango(c, duelo.reglas.modoReyes) === rey).length;
};

/** Si el Veterano puede echar ahora su envite a la Grande: te toca abrir o subir en la Grande y llevas dos reyes. */
function puedeElVeterano(duelo: EstadoDuelo): boolean {
  if (duelo.fase !== 'envite' || duelo.lanceActual !== 'grande') return false;
  const { lado, opciones } = accionesValidas(duelo);
  return lado === 'jugador' && opciones.some((o) => o.tipo === 'envido' || o.tipo === 'mas') && reyesEnLaMano(duelo) >= EFECTOS_COMPANEROS.veterano.reyesParaLaSena;
}

export function puedeUsarSena(partida: Partida): boolean {
  const { companero, triplicaOrdago } = partida.extras;
  const { duelo, extras, memoria } = partida;
  if (!companero || senasQueQuedan(partida) <= 0 || duelo.fase === 'finDuelo' || extras.ordagoEnVilo) return false;
  switch (companero) {
    case 'lazarillo':
    case 'jubilado':
      return manoEnCurso(duelo);
    case 'recaudadora':
      return !triplicaOrdago;
    case 'tahur':
      return (duelo.fase === 'mus' || duelo.fase === 'descarte') && reyesDelMazo(duelo).length > 0;
    case 'moza':
      return (extras.mozaMano ?? 0) < manoQueToca(duelo);
    case 'dulzainero':
      return (extras.jotaMano ?? 0) < manoQueToca(duelo);
    case 'monaguillo':
      return duelo.fase === 'mus' && duelo.rondasMus === 0;
    case 'veterano':
      return puedeElVeterano(duelo);
    case 'afilador':
      // Se usa al resolver el órdago (resolverOrdago), no desde la bolsa.
      return false;
    case 'maruja':
      return memoria.farolesDescubiertos > 0 || memoria.penitencia;
    case 'militar':
      return manoEnCurso(duelo) && extras.sinOrdagoMano !== duelo.numeroMano;
  }
}

/**
 * La seña del compañero (docs/gira.md, «Compañeros»). El Tahúr necesita la carta que cambia
 * (`carta`); los demás, nada. El Veterano echa su envite en el acto.
 */
export function usarSena(partida: Partida, eleccion: { carta?: Carta } = {}): ResultadoPartida {
  if (!puedeUsarSena(partida)) throw new ErrorJugada('Ahora no se puede usar la seña');
  const { extras, duelo } = partida;
  const senasUsadas = extras.senasUsadas + 1;
  const con = (cambios: Partial<ExtrasPartida>, efecto: EfectoUsado, otra: Partial<Partida> = {}): ResultadoPartida => ({
    partida: { ...partida, ...otra, extras: { ...extras, senasUsadas, ...cambios } },
    novedades: { ...sinNovedades(), efecto },
  });
  switch (extras.companero!) {
    case 'lazarillo': {
      const azar = new Azar(partida.azarIA);
      const carta = azar.elegir(duelo.cartas.rival);
      return con({ cartaEnsenada: { mano: duelo.numeroMano, carta } }, { tipo: 'lazarillo', carta }, { azarIA: azar.estado() });
    }
    case 'recaudadora':
      return con({ triplicaOrdago: true }, { tipo: 'recaudadora' });
    case 'tahur':
      return cambiaElTahur({ ...partida, extras: { ...extras, senasUsadas } }, eleccion.carta);
    case 'jubilado':
      return con({}, { tipo: 'jubilado', tieneJuego: tieneJuego(duelo.cartas.rival, duelo.reglas.modoReyes) });
    case 'moza':
      return con({ mozaMano: manoQueToca(duelo) }, { tipo: 'moza', estaMano: manoEnCurso(duelo) });
    case 'dulzainero':
      return con({ jotaMano: manoQueToca(duelo) }, { tipo: 'dulzainero', estaMano: manoEnCurso(duelo) });
    case 'militar':
      return con({ sinOrdagoMano: duelo.numeroMano }, { tipo: 'militar' });
    case 'maruja':
      // Se olvida de tus faroles: los que te ha pillado y la penitencia que te debía.
      return con({}, { tipo: 'maruja' }, { memoria: { ...partida.memoria, farolesDescubiertos: 0, penitencia: false } });
    case 'monaguillo': {
      const azar = new Azar(partida.azarIA);
      const sigue: Partida = { ...partida, extras: { ...extras, senasUsadas } };
      const { estado, eventos } = repartirOtraVez(duelo, modificadoresDe(sigue, azar.siguiente()));
      const r = procesar({ ...sigue, duelo: estado }, eventos, azar, {});
      return { ...r, novedades: { ...r.novedades, efecto: { tipo: 'monaguillo' } } };
    }
    case 'veterano': {
      // Envida (o sube, si el rival ya había envidado) las piedras del Veterano.
      const tipo = accionesValidas(duelo).opciones.some((o) => o.tipo === 'envido') ? 'envido' : 'mas';
      const piedras = EFECTOS_COMPANEROS.veterano.piedrasDeLaSena;
      const r = jugarJugador({ ...partida, extras: { ...extras, senasUsadas, ordagoObligado: true } }, { tipo, lado: 'jugador', piedras });
      return { ...r, novedades: { ...r.novedades, efecto: { tipo: 'veterano' } } };
    }
    case 'afilador':
      throw new ErrorJugada('La seña del Afilador se usa al querer el órdago');
  }
}

/**
 * El Tahúr cambia `carta` por un rey del mazo. Si el rival tiene buen ojo y le pilla (Ojo · 0,08),
 * la mano se anula y el rival se lleva 5 piedras.
 */
function cambiaElTahur(partida: Partida, carta: Carta | undefined): ResultadoPartida {
  const { duelo } = partida;
  if (!carta || !duelo.cartas.jugador.some((c) => mismaCarta(c, carta))) throw new ErrorJugada('El Tahúr necesita una carta de tu mano');
  const entra = reyesDelMazo(duelo)[0]!;
  const azar = new Azar(partida.azarIA);
  const { tahur } = EFECTOS_COMPANEROS;
  const pillado = azar.probabilidad(RIVALES[partida.rivalId].parametros.ojo * tahur.pilladoPorOjo);
  if (pillado) {
    const { estado, eventos } = anularMano(duelo, 'jugador', tahur.castigo);
    return procesar({ ...partida, duelo: estado }, eventos, azar, { marcadorAntes: duelo.marcador });
  }
  const { estado } = cambiarCarta(duelo, 'jugador', carta, entra);
  return {
    partida: { ...partida, duelo: estado, azarIA: azar.estado() },
    novedades: { ...sinNovedades(), efecto: { tipo: 'tahur', sale: carta, entra } },
  };
}

/** Cartas del rival que ves ahora: todas con el Chato, o la que te enseñó el Lazarillo si aún la lleva. */
export function cartasDelRivalALaVista(partida: Partida): Carta[] {
  const { duelo, extras } = partida;
  if (extras.cartasVistasMano === duelo.numeroMano) return [...duelo.cartas.rival];
  const ensenada = extras.cartaEnsenada;
  if (ensenada && ensenada.mano === duelo.numeroMano && duelo.cartas.rival.some((c) => mismaCarta(c, ensenada.carta))) {
    return [ensenada.carta];
  }
  return [];
}

// ——— Reglas especiales de los rivales ———

/** Modificadores del motor: la Boina, si la llevas, y las reglas especiales y la memoria del rival. */
function modificadoresDe(partida: Partida, tiradaTrato: number): Modificador[] {
  const perfil = RIVALES[partida.rivalId];
  const mods: Modificador[] = [];
  // La Boina va antes que la Casa: en la Grande de Don Rodrigo manda su casa.
  if (partida.extras.amuletos.includes('boina')) mods.push({ id: 'boina', ganaEmpate: () => 'jugador' });
  const { anisMano, cafeMano, amuletos } = partida.extras;
  if (anisMano) mods.push({ id: 'copaAnis', ganaEmpate: (lado, _lance, estado) => (estado.numeroMano === anisMano ? 'jugador' : lado) });
  if (cafeMano) mods.push({ id: 'cafePuchero', rondasMus: (rondas, estado) => (estado.numeroMano === cafeMano ? rondas + 1 : rondas) });
  if (amuletos.includes('jarraManolo')) mods.push({ id: 'jarraManolo', ajustarDeje: (piedras, ganador) => (ganador === 'jugador' ? piedras + 1 : piedras) });
  if (amuletos.includes('yesquero')) {
    mods.push({ id: 'yesquero', ajustarDeje: (piedras, ganador, ordago) => (ganador === 'jugador' && ordago ? piedras + 2 : piedras) });
  }
  // El Tahúr: una ronda de mus más. El Veterano: tus envites queridos y ganados dan una piedra más.
  const { companero } = partida.extras;
  if (companero === 'tahur') mods.push({ id: 'tahur', rondasMus: (rondas) => rondas + 1 });
  if (companero === 'veterano') mods.push({ id: 'veterano', ajustarCobros: cobrarDelVeterano });
  const { casa, penitencia } = perfil;
  if (casa) {
    mods.push({ id: 'casa', ganaEmpate: (lado, lance) => (casa.lances.includes(lance) ? 'rival' : lado) });
  }
  if (penitencia && partida.memoria.penitencia) {
    mods.push({ id: 'penitencia', ajustarCobros: (cobros, estado, ganadores) => cobrarPenitencia(cobros, estado, ganadores, penitencia.piedras) });
  }
  if (perfil.trato && !partida.memoria.tratoUsado) {
    mods.push({ id: 'trato', ofreceTrato: (estado) => (quiereTrato(estado, tiradaTrato) ? 'rival' : null) });
  }
  return mods;
}

/** El Veterano: detrás de cada envite querido que ganas (sin trato), una piedra más. */
function cobrarDelVeterano(cobros: Cobro[], estado: Readonly<EstadoDuelo>, ganadores: CobrosDeLaMano['ganadores']): Cobro[] {
  const ganados = estado.lances.filter((l) => l.envite?.resultado?.tipo === 'querido' && !l.trato && ganadores[l.lance] === 'jugador').map((l) => l.lance);
  if (ganados.length === 0) return cobros;
  const lista = [...cobros];
  for (const lance of ganados) {
    const tras = lista.findLastIndex((c) => c.lance === lance);
    const extra: Cobro = { lance, lado: 'jugador', piedras: EFECTOS_COMPANEROS.veterano.piedrasPorEnvite, concepto: 'veterano' };
    lista.splice(tras < 0 ? lista.length : tras + 1, 0, extra);
  }
  return lista;
}

/** Penitencia: en el primer lance de esta mano en que envidaste, si lo gana él, cobra de más. */
function cobrarPenitencia(
  cobros: Cobro[],
  estado: Readonly<EstadoDuelo>,
  ganadores: CobrosDeLaMano['ganadores'],
  piedras: number,
): Cobro[] {
  const envitesTuyos = new Set(['envido', 'mas', 'ordago']);
  const lance = estado.lances.find((l) => l.envite?.historial.some((p) => p.lado === 'jugador' && envitesTuyos.has(p.accion.tipo)))?.lance;
  if (!lance || ganadores[lance] !== 'rival') return cobros;
  const orden = (c: Cobro) => LANCES.indexOf(c.lance);
  const despues = cobros.findIndex((c) => orden(c) > LANCES.indexOf(lance));
  const extra: Cobro = { lance, lado: 'rival', piedras, concepto: 'penitencia' };
  return despues < 0 ? [...cobros, extra] : [...cobros.slice(0, despues), extra, ...cobros.slice(despues)];
}

/**
 * El trato de Aurelio: con sus cartas calcula lo que espera ganar de los envites queridos.
 * Si espera menos de la mitad, lo propone; si espera más, a veces también, de farol.
 */
function quiereTrato(estado: Readonly<EstadoDuelo>, tirada: number): boolean {
  const queridos = estado.lances.filter((l) => l.envite?.resultado?.tipo === 'querido');
  if (queridos.length === 0) return false;
  const fuerza = calcularFuerza(estado.cartas.rival, estado.quienEsMano === 'rival', estado.reglas.modoReyes);
  let total = 0;
  let esperado = 0;
  for (const l of queridos) {
    const resultado = l.envite!.resultado;
    if (resultado?.tipo !== 'querido') continue;
    total += resultado.piedras;
    esperado += fuerza[l.lance] * resultado.piedras;
  }
  return esperado < total / 2 || tirada < IA.trato.farol;
}

/**
 * Cartas de la casa: si su mejor lance no llega a la fuerza indicada, Don Rodrigo cambia su
 * carta más baja por un rey del mazo (o la carta más alta que quede).
 */
function elegirCambio(duelo: EstadoDuelo, fuerzaMaxima: number): { sale: Carta; entra: Carta } | null {
  const modo = duelo.reglas.modoReyes;
  const cartas = duelo.cartas.rival;
  const fuerza = calcularFuerza(cartas, duelo.quienEsMano === 'rival', modo);
  const mejor = Math.max(
    fuerza.grande,
    fuerza.chica,
    tienePares(cartas, modo) ? fuerza.pares : 0,
    tieneJuego(cartas, modo) ? fuerza.juego : fuerza.punto,
  );
  if (mejor >= fuerzaMaxima || duelo.mazo.cartas.length === 0) return null;
  const porRango = (a: Carta, b: Carta) => rango(a, modo) - rango(b, modo);
  const sale = [...cartas].sort(porRango)[0]!;
  const entra = [...duelo.mazo.cartas].sort(porRango).at(-1)!;
  return rango(entra, modo) > rango(sale, modo) ? { sale, entra } : null;
}

// ——— Después de cada acción ———

function sortearTicsDelRival(
  partida: Partida,
  momento: MomentoTic,
  cartas: readonly Carta[],
  decision: ContextoTic['decision'],
  azar: Azar,
): TicDisparado[] {
  const perfil = RIVALES[partida.rivalId];
  const { duelo, memoria } = partida;
  if (memoria.ofendidaHastaMano >= duelo.numeroMano) return [];
  // La Moza le distrae: esta mano no hace tics.
  if (partida.extras.mozaMano === duelo.numeroMano) return [];
  const avisado = Boolean(partida.extras.aviso);
  // El Dulzainero toca una jota: esta mano, los tics salen siempre que tienen motivo.
  const jota = partida.extras.jotaMano === duelo.numeroMano;
  // La Ristra de ajos: los tics que no significan nada no salen, y en la familia nadie hace señas de mentira.
  const ristra = partida.extras.amuletos.includes('ristra');
  const todos = ticsEnJuego(perfil, Math.max(duelo.marcador.jugador, duelo.marcador.rival), ristra);
  const tics = ristra ? todos.filter((t) => t.disparador !== 'ninguno') : todos;
  return sortearTics(
    tics,
    {
      cartas,
      modo: duelo.reglas.modoReyes,
      momento,
      decision,
      caraJugador: partida.caraJugador,
      faroleo: parametrosEnLaMano(perfil, duelo.numeroMano, avisado).faroleo,
      siempreConMotivo: jota || estaAchispado(perfil, duelo.numeroMano, avisado),
    },
    azar,
  );
}

const diferenciaDelRival = (marcador: EstadoDuelo['marcador']) => marcador.rival - marcador.jugador;

/** Envites ganados, faroles creídos, órdagos y Grandes perdidas: lo que cuenta al acabar el duelo. */
function contarEstadisticas(
  previas: Estadisticas,
  eventos: readonly EventoDuelo[],
  duelo: EstadoDuelo,
  cambiosCara: readonly CambioCara[],
  extras: ExtrasPartida,
): { estadisticas: Estadisticas; extras: ExtrasPartida } {
  const e: Estadisticas = { ...previas, observaciones: [...previas.observaciones] };
  let x = extras;
  e.farolesCreidos += cambiosCara.filter((c) => c.motivo === 'farolCreido').length;
  let lancesPerdidos = e.lancesPerdidos ?? 0;
  for (const evento of eventos) {
    if (evento.tipo === 'recuento') {
      for (const l of duelo.lances) {
        if (l.envite?.resultado?.tipo === 'querido' && !l.trato && evento.ganadores[l.lance] === 'jugador') e.envitesGanados++;
      }
      if (evento.ganadores.grande === 'rival') e.grandesPerdidas++;
      // Lances que cobra el rival en el recuento (los de sus «no quiero» ya se contaron con el deje).
      const yaContados = new Set(
        duelo.lances.flatMap((l) => (l.envite?.resultado?.tipo === 'noQuerido' && l.envite.resultado.ganador === 'rival' ? [l.lance] : [])),
      );
      const cobrados = new Set(evento.cobros.slice(0, evento.aplicados).filter((c) => c.lado === 'rival').map((c) => c.lance));
      lancesPerdidos += [...cobrados].filter((lance) => !yaContados.has(lance)).length;
    }
    if (evento.tipo === 'deje' && evento.lado === 'rival') lancesPerdidos++;
    if (evento.tipo === 'tratoResuelto' && evento.lado === 'jugador' && evento.acepta) e.tratosAceptados = (e.tratosAceptados ?? 0) + 1;
    if (evento.tipo === 'ordago') {
      if (evento.ganador === 'jugador') e.ordagosGanados++;
      else lancesPerdidos++;
      if (x.triplicaOrdago) {
        if (evento.ganador === 'jugador') e.ordagosTriplicados++;
        x = { ...x, triplicaOrdago: false };
      }
    }
    // El envite del Veterano ya está contestado (o la Grande, acabada).
    if (x.ordagoObligado && ((evento.tipo === 'envite' && evento.lado === 'rival') || evento.tipo === 'finLance' || evento.tipo === 'ordago')) {
      x = { ...x, ordagoObligado: false };
    }
  }
  e.lancesPerdidos = lancesPerdidos;
  return { estadisticas: e, extras: x };
}

function procesar(
  partida: Partida,
  eventos: EventoDuelo[],
  azar: Azar,
  extra: { decision?: DecisionRival; ticsPrevios?: TicDisparado[]; seTeNota?: boolean; marcadorAntes?: EstadoDuelo['marcador'] },
): ResultadoPartida {
  const perfil: PerfilRival = RIVALES[partida.rivalId];
  const modo = partida.duelo.reglas.modoReyes;
  let duelo = partida.duelo;
  const todos = [...eventos];

  // Cartas de la casa: al empezar la Grande, una vez por duelo, si su mano es floja.
  const empiezaLaGrande = eventos.some((e) => e.tipo === 'inicioLance' && e.lance === 'grande');
  if (perfil.cartasDeLaCasa && !partida.memoria.cambioUsado && empiezaLaGrande && duelo.fase !== 'finDuelo') {
    const cambio = elegirCambio(duelo, perfil.cartasDeLaCasa.fuerzaMaxima);
    if (cambio) {
      const r = cambiarCarta(duelo, 'rival', cambio.sale, cambio.entra);
      duelo = r.estado;
      todos.push(...r.eventos);
      // Delante del Militar no hay trampas: le pilla, se anula la mano y te llevas las piedras.
      if (partida.extras.companero === 'militar') {
        const pillado = anularMano(duelo, 'rival', EFECTOS_COMPANEROS.militar.piedrasPorPillarle);
        duelo = pillado.estado;
        todos.push(...pillado.eventos);
      }
    }
  }

  const conDuelo = { ...partida, duelo };
  const tics = [...(extra.ticsPrevios ?? [])];
  for (const evento of todos) {
    if (evento.tipo === 'reparto') {
      tics.push(...sortearTicsDelRival(conDuelo, { tipo: 'cartas' }, evento.cartas.rival, undefined, azar));
    } else if (evento.tipo === 'descarte' && evento.lado === 'rival') {
      tics.push(...sortearTicsDelRival(conDuelo, { tipo: 'cartas' }, duelo.cartas.rival, undefined, azar));
    } else if (evento.tipo === 'declaracion' && evento.lado === 'rival') {
      tics.push(...sortearTicsDelRival(conDuelo, { tipo: 'declaracion', lance: evento.lance }, duelo.cartas.rival, undefined, azar));
    }
  }

  const { memoria, seEnfada, imponePenitencia } = recordar(partida.memoria, todos, perfil, modo);

  // La Medalla de la Virgen libra todos los faroles pillados del duelo (desde el 22-10-2026; antes, solo el primero).
  let cambiosCara = cambiosDeCara(todos, duelo);
  let extras = partida.extras;
  const medalla = extras.amuletos.includes('medalla') && cambiosCara.some((c) => c.motivo === 'farolPillado');
  if (medalla) cambiosCara = cambiosCara.filter((c) => c.motivo !== 'farolPillado');
  // El Jubilado: un farol pillado te baja la mitad.
  if (extras.companero === 'jubilado') {
    const { divideFarolPillado } = EFECTOS_COMPANEROS.jubilado;
    cambiosCara = cambiosCara.map((c) => (c.motivo === 'farolPillado' ? { ...c, delta: Math.trunc(c.delta / divideFarolPillado) } : c));
  }
  let caraJugador = aplicarCambiosDeCara(partida.caraJugador, cambiosCara);
  // El Afilador: tu Cara no baja de 30 (si ya estaba por debajo, de ahí no baja).
  if (extras.companero === 'afilador') caraJugador = Math.max(caraJugador, Math.min(partida.caraJugador, EFECTOS_COMPANEROS.afilador.caraMinima));

  const contadas = contarEstadisticas(partida.estadisticas, todos, duelo, cambiosCara, extras);
  extras = contadas.extras;
  const estadisticas = contadas.estadisticas;

  // Los tics de la mano esperan a que se vean las cartas para ir a la Libreta.
  let ticsDeLaMano = todos.some((e) => e.tipo === 'reparto') ? [] : [...partida.ticsDeLaMano];
  ticsDeLaMano.push(...tics.map((t) => ({ id: t.id, verdadero: t.verdadero })));
  if (todos.some((e) => e.tipo === 'recuento' || e.tipo === 'ordago')) {
    estadisticas.observaciones.push(...ticsDeLaMano);
    ticsDeLaMano = [];
  }

  // El aviso se le pasa en cuanto se crece.
  const avisadoAntes = Boolean(extras.aviso);
  if (extras.aviso && animoDe(perfil, diferenciaDelRival(duelo.marcador)) === 'crecido') extras = { ...extras, aviso: null };

  // Rubén y Chema se vienen arriba (o se arrugan) según el marcador.
  const antes = animoDe(perfil, diferenciaDelRival(extra.marcadorAntes ?? duelo.marcador), avisadoAntes);
  const despues = animoDe(perfil, diferenciaDelRival(duelo.marcador), Boolean(extras.aviso));
  const animo = antes !== despues && duelo.fase !== 'finDuelo' ? { antes, despues } : null;
  // El abuelo: en cuanto alguien llega a 10 piedras, empieza con las señas de mentira.
  const maximo = (m: EstadoDuelo['marcador']) => Math.max(m.jugador, m.rival);
  const senasFalsas =
    duelo.fase !== 'finDuelo' &&
    !extras.amuletos.includes('ristra') &&
    haceSenasDeMentira(perfil, maximo(duelo.marcador)) &&
    !haceSenasDeMentira(perfil, maximo(extra.marcadorAntes ?? duelo.marcador));
  // Manolo: con el reparto de esta mano le cae la caña de más.
  const cana = manoDeLaCana(perfil, avisadoAntes);
  const seAchispa = todos.some((e) => e.tipo === 'reparto' && e.numeroMano === cana && !e.repetido);

  return {
    partida: {
      ...partida,
      duelo,
      memoria,
      azarIA: azar.estado(),
      caraJugador,
      expuesto: partida.expuesto || seTeVe(partida.rivalId, caraJugador),
      extras,
      estadisticas,
      ticsDeLaMano,
    },
    novedades: {
      ...sinNovedades(),
      eventos: todos,
      tics,
      decision: extra.decision ?? null,
      seEnfada,
      imponePenitencia,
      cambiosCara,
      seTeNota: extra.seTeNota ?? false,
      animo,
      medalla,
      seAchispa,
      senasFalsas,
      // Te cala antes de que la Cara llegue a 0.
      teCala: !partida.expuesto && caraJugador > CARA.minimo && seTeVe(partida.rivalId, caraJugador) && duelo.fase !== 'finDuelo',
    },
  };
}
