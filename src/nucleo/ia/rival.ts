import { IA } from '../../datos/ia';
import type { Reglas } from '../../datos/reglas';
import { animoDe, parametrosEnLaMano, type ParametrosRival, type PerfilRival } from '../../datos/rivales';
import type { EstadoEnvite } from '../apuestas';
import type { Azar } from '../azar';
import type { Carta } from '../carta';
import { otroLado, type Lado, type PorLado } from '../comun';
import { limitesEnvite, type AccionDuelo, type EstadoDuelo, type Fase } from '../duelo';
import type { Lance } from '../lances';
import { decidirEnvite, type DecisionEnvite } from './decisiones';
import { calcularFuerza, type Fuerza } from './fuerza';
import { proporcionFaroles, type MemoriaRival } from './memoria';
import { decidirMus, elegirDescarte, type DecisionMus } from './mus';

/**
 * Lo que la IA puede ver del duelo: sus cartas y lo que está sobre la mesa. Nunca las
 * cartas del jugador ni el mazo; por eso las decisiones reciben esta vista y no el estado.
 */
export interface VistaRival {
  lado: Lado;
  cartas: readonly Carta[];
  quienEsMano: Lado;
  fase: Fase;
  turno: Lado | null;
  lanceActual: Lance | null;
  envite: EstadoEnvite | null;
  marcador: PorLado<number>;
  reglas: Reglas;
  numeroMano: number;
  /** Rondas de descarte ya hechas en esta mano. */
  rondasMus: number;
}

export function vistaDe(estado: EstadoDuelo, lado: Lado): VistaRival {
  return {
    lado,
    cartas: [...estado.cartas[lado]],
    quienEsMano: estado.quienEsMano,
    fase: estado.fase,
    turno: estado.turno,
    lanceActual: estado.lanceActual,
    envite: estado.envite ? structuredClone(estado.envite) : null,
    marcador: { ...estado.marcador },
    reglas: estado.reglas,
    numeroMano: estado.numeroMano,
    rondasMus: estado.rondasMus,
  };
}

export type DecisionRival =
  | { tipo: 'mus'; accion: AccionDuelo; mus: DecisionMus }
  | { tipo: 'descarte'; accion: AccionDuelo }
  | {
      tipo: 'envite';
      accion: AccionDuelo;
      envite: DecisionEnvite;
      fuerza: Fuerza;
      lance: Lance;
      /** Fuerza con la que ha decidido: la del lance, corregida si te ha visto el tic (Cara a 0). */
      fuerzaUsada: number;
    };

export interface ContextoRival {
  perfil: PerfilRival;
  memoria: MemoriaRival;
  /** Cara del jugador. */
  caraJugador: number;
  /** Ganan los empates del rival (normalmente, si es mano). */
  ganaEmpates?: boolean;
  /** Cara a 0: si al jugador se le ha notado (o no) el tic en este lance. */
  senal?: 'seNota' | 'noSeNota' | null;
  /** «Darle conversación»: en esta mano no puede tirar órdago. */
  distraido?: boolean;
  /** Su secuaz le ha avisado: Chema, arrugado hasta que se crezca; Manolo, se suelta una mano antes. */
  avisado?: boolean;
  /** La Moza le distrae: en esta mano no te lee (ni tu Cara, ni tus faroles, ni tu pulso). */
  sinLeerte?: boolean;
  /** El Dulzainero: tus órdagos le dan más miedo (se suma a su Miedo al órdago). */
  miedoExtra?: number;
}

/** Cuánto más (o menos) quiere tus envites según su ánimo: crecido te lo quiere todo; arrugado, casi nada. */
const AJUSTE_ANIMO = { crecido: 0.3, arrugado: -0.2 } as const;

/** Parámetros con los que juega ahora: Rubén y Chema crecidos farolean el doble; Chema arrugado, nada. */
export function parametrosConAnimo(
  perfil: PerfilRival,
  diferencia: number,
  avisado = false,
  numeroMano = 1,
): { parametros: ParametrosRival; ajusteAceptar: number } {
  const animo = animoDe(perfil, diferencia, avisado);
  const p = parametrosEnLaMano(perfil, numeroMano, avisado);
  if (animo === 'crecido') {
    return { parametros: { ...p, faroleo: Math.min(10, p.faroleo * 2) }, ajusteAceptar: perfil.seVieneArriba ? AJUSTE_ANIMO.crecido : 0 };
  }
  if (animo === 'arrugado') return { parametros: { ...p, faroleo: 0 }, ajusteAceptar: AJUSTE_ANIMO.arrugado };
  return { parametros: p, ajusteAceptar: 0 };
}

export function decidirRival(vista: VistaRival, ctx: ContextoRival, azar: Azar): DecisionRival {
  const { lado } = vista;
  if (vista.turno !== lado) throw new Error('No le toca al rival');
  const modo = vista.reglas.modoReyes;

  switch (vista.fase) {
    case 'mus': {
      if (ctx.perfil.pideMusSiempre && vista.rondasMus === 0) {
        return { tipo: 'mus', accion: { tipo: 'mus', lado }, mus: { corta: false, motivo: 'siempre' } };
      }
      if (ctx.perfil.cortaSiempre) {
        return { tipo: 'mus', accion: { tipo: 'corto', lado }, mus: { corta: true, motivo: 'siempre' } };
      }
      const mus = decidirMus(ctx.perfil.mus, vista.cartas, modo, azar);
      return { tipo: 'mus', accion: { tipo: mus.corta ? 'corto' : 'mus', lado }, mus };
    }
    case 'descarte':
      return { tipo: 'descarte', accion: { tipo: 'descartar', lado, cartas: elegirDescarte(ctx.perfil.mus, vista.cartas, modo) } };
    case 'envite': {
      const lance = vista.lanceActual;
      if (!lance || !vista.envite) throw new Error('Fase de envites sin lance');
      const fuerza = calcularFuerza(vista.cartas, ctx.ganaEmpates ?? vista.quienEsMano === lado, modo);
      const senal = ctx.sinLeerte ? null : ctx.senal;
      const ajuste = senal === 'seNota' ? IA.exposicion.ajusteSiSeNota : senal === 'noSeNota' ? IA.exposicion.ajusteSiNo : 0;
      const fuerzaUsada = Math.max(0, Math.min(1, fuerza[lance] + ajuste));
      const diferencia = vista.marcador[lado] - vista.marcador[otroLado(lado)];
      const conAnimo = parametrosConAnimo(ctx.perfil, diferencia, ctx.avisado, vista.numeroMano);
      const { ajusteAceptar } = conAnimo;
      const parametros = ctx.miedoExtra
        ? { ...conAnimo.parametros, miedoOrdago: Math.min(10, conAnimo.parametros.miedoOrdago + ctx.miedoExtra) }
        : conAnimo.parametros;
      const envite = decidirEnvite(
        {
          F: fuerzaUsada,
          envite: vista.envite,
          limites: limitesEnvite(vista.reglas),
          diferencia,
          // En una mano suelta no hay principio ni final que esperar.
          avance: vista.reglas.unaSolaMano ? 1 : Math.max(vista.marcador[lado], vista.marcador[otroLado(lado)]) / vista.reglas.piedrasParaGanar,
          // Distraído por la Moza, te juzga como a cualquiera: Cara normal y faroles los de siempre.
          caraJugador: ctx.sinLeerte ? IA.aceptar.caraNeutra : ctx.caraJugador,
          tFarol: ctx.sinLeerte ? IA.aceptar.farolesEsperados : proporcionFaroles(ctx.memoria),
          aceptaTodo: ctx.memoria.manosEnfadado > 0,
          numeroMano: vista.numeroMano,
          ordagoDesdeMano: ctx.perfil.ordagoDesdeMano,
          siempreEnvida: ctx.perfil.siempreEnvidaA?.includes(lance) ?? false,
          ajusteAceptar,
          distraido: ctx.distraido ?? false,
        },
        parametros,
        azar,
      );
      return { tipo: 'envite', accion: { ...envite.accion, lado } as AccionDuelo, envite, fuerza, lance, fuerzaUsada };
    }
    default:
      throw new Error(`El rival no actúa en la fase ${vista.fase}`);
  }
}
