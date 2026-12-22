import type { IdCompanero } from '../datos/companeros';
import type { IdArena } from '../datos/gira';
import type { IdObjeto, TipoObjeto } from '../datos/objetos';
import type { IdRival } from '../datos/rivales';
import type { MotivoCara } from '../nucleo/cara';
import type { Carta, Numero, Palo } from '../nucleo/carta';
import type { Lado } from '../nucleo/comun';
import type { Lance } from '../nucleo/lances';
import type { TipoPares } from '../nucleo/mano';
import type { ConceptoCobro } from '../nucleo/recuento';

/** Lo que dice y hace cada rival. */
export interface TextosRival {
  nombre: string;
  etiqueta: string;
  titulo: string;
  comarca: string;
  saludo: { accion: string; frase: string };
  frases: {
    mus: string[];
    corto: string[];
    descarte: string[];
    paso: string[];
    envido: string[];
    mas: string[];
    quiero: string[];
    noQuiero: string[];
    ordago: string[];
    declara: string[];
    gana: string;
    pierde: string;
    /** Reglas especiales. */
    enfado?: string;
    ofendida?: string;
    penitencia?: string;
    trato?: string;
    tratoAceptado?: string;
    tratoRechazado?: string;
    /** Manolo, cuando le cae la caña de más. */
    achispado?: string;
    /** El abuelo Pepe, cuando empieza con las señas de mentira. */
    senasFalsas?: string;
    /** Rubén y Chema, cuando se vienen arriba o se arrugan. */
    crecido?: string;
    arrugado?: string;
  };
  /** Lo que se ve cuando hace cada tic (acotación mientras no haya arte). */
  tics: Record<string, string>;
  /** Qué significa cada tic (solo en modo de depuración). */
  significadoTics: Record<string, string>;
}

const TICS_HERRERO = { rascaBarba: 'se rasca la barba', arremanga: 'se arremanga' };
const SIGNIFICADO_HERRERO = { rascaBarba: 'pares o mejor', arremanga: 'lleva 31' };
const TICS_CURA = { bebeVino: 'bebe un sorbo de vino', miraAlCielo: 'mira al cielo', juntaManos: 'junta las manos' };
const SIGNIFICADO_CURA = { bebeVino: 'lleva juego', miraAlCielo: 'está faroleando', juntaManos: 'lleva duples' };

const RIVALES: Record<IdRival, TextosRival> = {
  // ——— La partida en la calle ———
  vecino: {
    nombre: 'El vecino',
    etiqueta: 'VECINO',
    titulo: 'Un vecino',
    comarca: 'La plaza',
    saludo: { accion: 'UNA MANO', frase: '«Una manita y me voy, que tengo el pan en el horno.»' },
    frases: {
      mus: ['«Mus, hombre.»', '«Dame mus, que con estas no voy a ningún lado.»'],
      corto: ['«Corto, que tengo prisa.»', '«No, no, así me quedo.»'],
      descarte: ['«Estas, fuera.»', '«A ver si cambia la cosa.»'],
      paso: ['«Paso.»', '«Por mí, paso.»'],
      envido: ['«Envido, que hoy me siento con suerte.»', '«Te envido, a ver qué haces.»'],
      mas: ['«Más, que aquí me conocen.»', '«Subo.»'],
      quiero: ['«Lo quiero.»', '«Venga, quiero.»'],
      noQuiero: ['«Eso no lo quiero.»', '«Déjalo, déjalo.»'],
      ordago: ['«¡Órdago! Total, es una mano.»'],
      declara: ['«Esto llevo.»'],
      gana: '«Te la gano y me voy, que se me quema el pan.»',
      pierde: '«Toma, tus reales. Otro día te doy la revancha.»',
    },
    tics: {},
    significadoTics: {},
  },

  // ——— La facultad ———
  lucia: {
    nombre: 'Miguel',
    etiqueta: 'MIGUEL',
    titulo: 'Miguel, el novato',
    comarca: 'La facultad',
    saludo: { accion: 'HOLA', frase: '«¿Los treses eran reyes? Vale, vale, ya me acuerdo.»' },
    frases: {
      mus: ['«Mus, ¿no? Así se dice, ¿no?»', '«Mus, a ver si me tocan mejores.»'],
      corto: ['«¡Corto! Creo que estas son buenas.»', '«No, no, me quedo con estas.»'],
      descarte: ['«Fuera las feas.»', '«Estas fuera, que no sé ni qué son.»'],
      paso: ['«Paso, paso. Por si acaso.»', '«Yo de momento paso.»'],
      envido: ['«Envido. ¡Ay, que lo he dicho!»', '«Envido… ¿se hace así?»'],
      mas: ['«¿Y si subo? Subo.»', '«Más. Me lo ha dicho mi compañero de piso.»'],
      quiero: ['«Vale, lo quiero.»', '«Quiero. Creo.»'],
      noQuiero: ['«Uy, no, no quiero.»', '«Mejor que no.»'],
      ordago: ['«¡Órdago! Eso era todo o nada, ¿verdad?»'],
      declara: ['«Esto es lo que me ha tocado.»'],
      gana: '«¡He ganado! Se lo voy a contar a todo el grupo.»',
      pierde: '«Vale, me tengo que leer las reglas otra vez.»',
    },
    tics: { limpiaMocos: 'se limpia los mocos' },
    significadoTics: { limpiaMocos: 'pares o mejor' },
  },
  dani: {
    nombre: 'Dani',
    etiqueta: 'DANI',
    titulo: 'Dani, el Tuno',
    comarca: 'La facultad',
    saludo: { accion: 'CLAVELITOS', frase: '«Si gano, os canto una ronda. Si pierdo, también.»' },
    frases: {
      mus: ['«¡Mus! Que corra la música.»', '«Mus, que estas no suenan.»'],
      corto: ['«¡Corto! Esta copla me gusta.»', '«No hay mus: que siga la ronda.»'],
      descarte: ['«Estas, a desafinar a otra parte.»', '«Cambio de tono.»'],
      paso: ['«Paso, que me estoy afinando.»', '«De momento, paso.»'],
      envido: ['«¡Envido, y que suene la bandurria!»', '«Envido a ritmo de pasacalles.»'],
      mas: ['«¡Más! Otra estrofa.»', '«Subo, que esto se anima.»'],
      quiero: ['«Quiero, ¡y olé!»', '«Lo quiero, compañero.»'],
      noQuiero: ['«Esta no me la sé.»', '«No quiero, que desafino.»'],
      ordago: ['«¡Órdago, y que lo oiga toda la facultad!»'],
      declara: ['«Lo que diga la partitura.»'],
      gana: '«¡Esto se merece una serenata!»',
      pierde: '«Bien jugado. Te dedico la próxima canción.»',
    },
    tics: { rasgueaBandurria: 'rasguea la bandurria', colocaCintas: 'se coloca las cintas de la capa' },
    significadoTics: { rasgueaBandurria: 'lleva 31', colocaCintas: 'lleva duples' },
  },
  ruben: {
    nombre: 'Rubén',
    etiqueta: 'RUBÉN',
    titulo: 'Rubén, el colega de la cafetería',
    comarca: 'La facultad',
    saludo: { accion: '¿CLASE?', frase: '«¿Clase? ¿Qué clase?»' },
    frases: {
      mus: ['«Mus, tío.»', '«Mus, que estas no las quiere ni mi abuela.»'],
      corto: ['«Corto, corto.»', '«Ni mus ni nada, vamos.»'],
      descarte: ['«Fuera, fuera.»', '«Estas, a la papelera.»'],
      paso: ['«Paso, de momento.»', '«Paso, a ver qué haces.»'],
      envido: ['«Envido, y no me mires así.»', '«Envido. Como hace Chema.»'],
      mas: ['«Más. Venga, va.»', '«Subo, que hoy estoy fino.»'],
      quiero: ['«Lo quiero, sin miedo.»', '«Venga, quiero.»'],
      noQuiero: ['«Paso de eso.»', '«No quiero, no.»'],
      ordago: ['«¡Órdago! Se lo he visto hacer a Chema.»'],
      declara: ['«Lo que hay, tío.»'],
      gana: '«¡Toma! Esto se lo cuento a Chema.»',
      pierde: '«Bueno, me voy a por otro bocata.»',
      crecido: '«¡Hoy estoy que me salgo!»',
    },
    tics: { muerdeBocadillo: 'le da un mordisco al bocadillo', levantaPulgar: 'levanta el pulgar' },
    significadoTics: { muerdeBocadillo: 'pares o mejor', levantaPulgar: 'lleva 31' },
  },
  chema: {
    nombre: 'Chema',
    etiqueta: 'CHEMA',
    titulo: 'Chema, el Repetidor',
    comarca: 'La facultad',
    saludo: { accion: 'LA CAFETA ES MÍA', frase: '«Yo aquí he aprendido más que en clase. Bueno, en clase no he estado.»' },
    frases: {
      mus: ['«Mus. Sin prisa, que no tengo examen.»', '«Mus, que estas no aprueban.»'],
      corto: ['«Corto. Esta la tengo estudiada.»', '«No hay mus. Matrícula de honor.»'],
      descarte: ['«Estas, a septiembre.»', '«Fuera, que estas suspenden.»'],
      paso: ['«Paso, como de clase.»', '«Paso. Tengo todo el curso.»'],
      envido: ['«Envido. Ocho años de cafetería, chaval.»', '«Envido, y me pido otra lata.»'],
      mas: ['«¿Más? Más.»', '«Subo, que esto es mi carrera.»'],
      quiero: ['«Lo quiero. A ver qué traes.»', '«Quiero, novato.»'],
      noQuiero: ['«Esta te la dejo, que eres de primero.»', '«No quiero. Por esta vez.»'],
      ordago: ['«¡Órdago! Aquí se viene a jugar, no a estudiar.»', '«¡Órdago, y que lo cuelguen en el tablón!»'],
      declara: ['«Lo tengo todo controlado.»'],
      gana: '«Ocho años en la cafetería no se tiran por la ventana.»',
      pierde: '«Vaya… A lo mejor tengo que ir a clase.»',
      crecido: '«¡Esto está hecho, novato!»',
      arrugado: '«Bueno, bueno… Con calma.»',
    },
    tics: { bajaGafas: 'se baja las gafas de sol', bebeRefresco: 'le da un trago al refresco' },
    significadoTics: { bajaGafas: 'lleva una mano fuerte', bebeRefresco: 'está faroleando' },
  },

  // ——— El bar (Agustín y Aurelio están con los cinco de abajo) ———
  tono: {
    nombre: 'Toño',
    etiqueta: 'TOÑO',
    titulo: 'Toño, el Camarero',
    comarca: 'El bar',
    saludo: { accion: 'UNA RONDITA', frase: '«Echo una mano y vuelvo, que se me acumulan las cañas.»' },
    frases: {
      mus: ['«Mus, pero rapidito.»'],
      corto: ['«Corto, que tengo la barra llena.»', '«Sin mus, que se me calientan las cañas.»', '«Corto. ¡Ya voy, ya voy!»'],
      descarte: ['«Fuera, y a fregar.»'],
      paso: ['«Paso, que me llaman de la tres.»', '«Paso. Apúntamelo.»'],
      envido: ['«Envido, y marchando.»', '«Dos para la mesa y un envido para ti.»'],
      mas: ['«Más, y una de bravas.»', '«Subo. Esta invita la casa.»'],
      quiero: ['«Marchando un quiero.»', '«Lo quiero, con hielo.»'],
      noQuiero: ['«Esa no la quiero, pero te la apunto.»', '«No quiero, que me pillas con las manos llenas.»'],
      ordago: ['«¡Órdago! Y a cerrar, que son las doce.»'],
      declara: ['«Lo que hay en la vitrina.»'],
      gana: '«¿Ves? Y sin derramar ni una caña.»',
      pierde: '«Te lo apunto en la cuenta. Y ahora déjame, que me llaman.»',
    },
    tics: { panoAlHombro: 'se echa el paño al hombro' },
    significadoTics: { panoAlHombro: 'lleva una mano fuerte' },
  },
  manolo: {
    nombre: 'Manolo',
    etiqueta: 'MANOLO',
    titulo: 'Manolo, el Rey de la barra',
    comarca: 'El bar',
    saludo: { accion: 'EL REY DE LA BARRA', frase: '«Aquí, el que no quiere, paga la ronda.»' },
    frases: {
      mus: ['«Mus, que hay tiempo.»', '«Mus, tranquilo, que esto es largo.»'],
      corto: ['«Corto. Sin prisa.»', '«No hay mus, campeón.»'],
      descarte: ['«Estas, con los cacahuetes.»', '«Fuera, que están aguadas.»'],
      paso: ['«Paso. Se está bien aquí.»', '«Yo paso, que me pido otra.»'],
      envido: ['«Envido, y pon otra.»', '«Envido. Esta la pagas tú.»'],
      mas: ['«¡Más, y que corra la caña!»', '«Subo. Apúntalo en mi cuenta.»'],
      quiero: ['«Quiero, que el que no quiere paga.»', '«Lo quiero, chaval.»'],
      noQuiero: ['«No quiero. Pago la ronda, pago.»', '«Esa te la dejo. Ponle una a este.»'],
      ordago: ['«¡Órdago! ¡Y otra ronda!»', '«¡Órdago, que para eso soy el rey de esta barra!»'],
      declara: ['«Lo que hay, y a mucha honra.»'],
      achispado: '«¡Ponme otra! Que esto ya se está poniendo bueno.»',
      gana: '«El que no quiere, paga. Y tú has pagado.»',
      pierde: '«Bah. Mañana, otra. Y hoy invitas tú.»',
    },
    tics: { rascaBarriga: 'se rasca la barriga', repeina: 'se repeina los cuatro pelos', tragoCana: 'le da un trago a la caña' },
    significadoTics: { rascaBarriga: 'lleva una mano fuerte', repeina: 'está faroleando', tragoCana: 'lleva juego' },
  },

  // ——— La Montaña Palentina: la familia ———
  martina: {
    nombre: 'Martina',
    etiqueta: 'MARTINA',
    titulo: 'Martina, la niña',
    comarca: 'La Montaña Palentina',
    saludo: { accion: 'LA PEQUEÑA DE LA CASA', frase: '«¡El abuelo me ha enseñado las señas! Ay, que eso no se dice.»' },
    frases: {
      mus: ['«¡Mus, mus!»', '«Mus, que estas no me gustan.»'],
      corto: ['«Corto. ¿Se dice así, abuelo?»', '«¡No hay mus!»'],
      descarte: ['«Estas, fuera, que son feas.»', '«Dame otras, porfa.»'],
      paso: ['«Paso.»', '«Paso, que me lo ha dicho el abuelo.»'],
      envido: ['«¡Envido! Que llevo cosas.»', '«Envido, y no te digo por qué.»'],
      mas: ['«¡Más, más!»', '«Pues yo, más.»'],
      quiero: ['«¡Quiero!»', '«Vale, quiero.»'],
      noQuiero: ['«No quiero, que me ganas.»', '«Esa no, jo.»'],
      ordago: ['«¡Órdago! ¿A que no te atreves?»'],
      declara: ['«¡Mira, mira lo que llevo!»'],
      gana: '«¡Mamá, mamá, que le he ganado!»',
      pierde: '«Jo. Se lo voy a contar a mi madre.»',
    },
    tics: { guinaOjo: 'intenta guiñar un ojo y cierra los dos' },
    significadoTics: { guinaOjo: 'lleva 31' },
  },
  maria: {
    nombre: 'María',
    etiqueta: 'MARÍA',
    titulo: 'María, la madre',
    comarca: 'La Montaña Palentina',
    saludo: { accion: 'AQUÍ NO SE JUEGA LA CASA', frase: '«En esta casa se juega limpio. Casi siempre.»' },
    frases: {
      mus: ['«Mus, que no hay prisa.»', '«Mus. Y no te me despistes.»'],
      corto: ['«Corto.»', '«Sin mus, que se me pasa el guiso.»'],
      descarte: ['«Estas, al fuego.»', '«Fuera, que no valen ni para caldo.»'],
      paso: ['«Paso.»', '«Paso. Tú sabrás.»'],
      envido: ['«Envido. Y sin tonterías.»', '«Te envido, hijo.»'],
      mas: ['«Más. A mí no me toreas.»', '«Subo, que te conozco.»'],
      quiero: ['«Quiero. A ver esas cartas.»', '«Lo quiero, que ya me lo ha dicho la niña.»'],
      noQuiero: ['«No quiero. Para ti.»', '«Esa te la llevas, y gracias.»'],
      ordago: ['«Órdago. Y luego recoges la mesa.»'],
      declara: ['«Lo que hay.»'],
      gana: '«Hala. Y ahora, a cenar.»',
      pierde: '«Bien jugado. Ahora te toca con mi marido.»',
    },
    tics: { muerdeLabio: 'se muerde el labio de abajo', miraDeReojo: 'mira de reojo a la niña' },
    significadoTics: { muerdeLabio: 'lleva dos reyes o más', miraDeReojo: 'sospecha que faroleas' },
  },
  fernando: {
    nombre: 'Fernando',
    etiqueta: 'FERNANDO',
    titulo: 'Fernando, el padre',
    comarca: 'La Montaña Palentina',
    saludo: { accion: 'SEÑAS DE MENTIRA', frase: '«Mi padre me enseñó dos cosas: a callar y a envidar.»' },
    frases: {
      mus: ['«Mus.»', '«…Mus.»'],
      corto: ['«Corto.»', '«No.»'],
      descarte: ['«Fuera.»', '«Estas.»'],
      paso: ['«Paso.»', '«…»'],
      envido: ['«Envido.»', '«Envido. Y ya he hablado mucho.»'],
      mas: ['«Más.»', '«Subo.»'],
      quiero: ['«Quiero.»', '«Va.»'],
      noQuiero: ['«No.»', '«Tuya.»'],
      ordago: ['«Órdago.»'],
      declara: ['«Esto.»'],
      gana: '«Pues eso.»',
      pierde: '«Hum. Mi padre te espera junto a la lumbre.»',
    },
    tics: { levantaCejas: 'levanta las cejas', sacaLengua: 'saca la punta de la lengua' },
    significadoTics: { levantaCejas: 'lleva duples', sacaLengua: 'lleva dos ases o más' },
  },
  pepe: {
    nombre: 'Pepe',
    etiqueta: 'EL ABUELO',
    titulo: 'El abuelo Pepe',
    comarca: 'La Montaña Palentina',
    saludo: { accion: 'SEÑAS DE TODA LA VIDA', frase: '«Llevo setenta años haciendo señas. Algunas hasta son verdad.»' },
    frases: {
      mus: ['«Mus, majo, mus.»', '«Mus. A mi edad no hay prisa.»'],
      corto: ['«Corto. Con estas me apaño.»', '«Sin mus. Atiza la lumbre.»'],
      descarte: ['«Estas, para encender la chimenea.»', '«Fuera, que ya las tengo muy vistas.»'],
      paso: ['«Paso.»', '«Paso, que te veo venir.»'],
      envido: ['«Envido, chaval.»', '«Envido. Como en el cuarenta y ocho.»'],
      mas: ['«Más. Yo ya jugaba cuando tú no habías nacido.»', '«Subo, que me aburro.»'],
      quiero: ['«Quiero. A ver qué has aprendido.»', '«Lo quiero, que ya me han contado cómo juegas.»'],
      noQuiero: ['«No quiero. Esa era de verdad.»', '«Para ti. Disfrútala.»'],
      ordago: ['«¡Órdago! Y dale un golpe a la garrota.»', '«Órdago. A ver si tienes lo que hay que tener.»'],
      declara: ['«Lo de siempre.»'],
      senasFalsas: '«Ahora atento, que algunas señas son de mentira.»',
      gana: '«Setenta años, chaval. Setenta.»',
      pierde: '«Bien. Llévate la garrota, que a mí ya me pesa.»',
    },
    tics: { muerdeLabio: 'se muerde el labio de abajo', sacaLengua: 'saca la punta de la lengua', tuerceBoca: 'tuerce la boca', levantaCejas: 'levanta las cejas', guinaOjo: 'guiña un ojo' },
    significadoTics: { muerdeLabio: 'lleva dos reyes o más', sacaLengua: 'lleva dos ases o más', tuerceBoca: 'lleva medias', levantaCejas: 'lleva duples', guinaOjo: 'lleva 31' },
  },

  // ——— Las fiestas del pueblo (Doña Ignacia y Don Francisco están con los cinco de abajo) ———
  agapito: {
    nombre: 'Don Agapito',
    etiqueta: 'DON AGAPITO',
    titulo: 'Don Agapito, el Maestro',
    comarca: 'Las fiestas del pueblo',
    saludo: { accion: 'TE LEE', frase: '«Cuarenta años de maestro. Sé cuándo alguien no ha hecho los deberes.»' },
    frases: {
      mus: ['«Mus. Con orden.»', '«Mus, y atienda.»'],
      corto: ['«Corto. Apunte.»', '«No hay mus. Siéntese bien.»'],
      descarte: ['«Estas, suspendidas.»', '«Fuera. No llegan al aprobado.»'],
      paso: ['«Paso. Continúe.»', '«Paso, y le observo.»'],
      envido: ['«Envido. A ver esa lección.»', '«Envido. ¿Ha estudiado?»'],
      mas: ['«Más. Eso está mal planteado.»', '«Subo. Repítalo, por favor.»'],
      quiero: ['«Quiero. Enséñeme el cuaderno.»', '«Lo quiero. A la pizarra.»'],
      noQuiero: ['«No quiero. Aprobado, por esta vez.»', '«Esa se la apunto.»'],
      ordago: ['«¡Órdago! Y esto entra en el examen.»'],
      declara: ['«Lo que pone en el libro.»'],
      gana: '«Suspenso. Vuelva en septiembre.»',
      pierde: '«Notable. Ahora, con Arturo, no se me ponga nervioso.»',
    },
    tics: { subeGafas: 'se sube las gafas', atusaBigote: 'se atusa el bigote' },
    significadoTics: { subeGafas: 'lleva juego', atusaBigote: 'está faroleando' },
  },
  arturo: {
    nombre: 'Arturo',
    etiqueta: 'EL TÍO ARTURO',
    titulo: 'El tío Arturo, el Campeón',
    comarca: 'Las fiestas del pueblo',
    saludo: { accion: 'CARA DE PIEDRA', frase: '«Siéntate, chaval, que no muerdo. Pero te voy a ganar.»' },
    frases: {
      mus: ['«Mus.»', '«Mus, chaval.»'],
      corto: ['«Corto.»', '«Con estas voy.»'],
      descarte: ['«Fuera.»', '«Estas ya ganaron el año pasado.»'],
      paso: ['«Paso.»', '«Paso. Te estoy mirando.»'],
      envido: ['«Envido.»', '«Envido. Y no te tiemble la mano.»'],
      mas: ['«Más.»', '«Subo. Llevo noventa años subiendo.»'],
      quiero: ['«Quiero.»', '«Lo quiero. Se te ha visto.»'],
      noQuiero: ['«No.»', '«Esa es tuya, chaval.»'],
      ordago: ['«Órdago.»', '«Órdago. Como todos los años.»'],
      declara: ['«Lo justo.»'],
      gana: '«Otro año más. Ponme un anís.»',
      pierde: '«Vaya. Toma, la baraja es tuya. Yo ya me la sé.»',
    },
    tics: { mediaSonrisa: 'se le escapa media sonrisa' },
    significadoTics: { mediaSonrisa: 'lleva duples o 31' },
  },

  // ——— Los cinco que ya estaban ———
  ruperto: {
    nombre: 'Agustín',
    etiqueta: 'AGUSTÍN',
    titulo: 'Agustín, el Herrero',
    comarca: 'El bar',
    saludo: { accion: 'A GOLPES', frase: '«Aquí se juega como se forja: a golpes.»' },
    frases: {
      mus: ['«Estas no valen ni para clavos.»', '«Mus, que esto está frío.»'],
      corto: ['«Aquí hay hierro.»', '«No hay mus. A forjar.»'],
      descarte: ['«Fuera chatarra.»', '«Esto, a la fragua.»'],
      paso: ['«El hierro aún no está al rojo.»', '«De momento, paso.»'],
      envido: ['«¡A golpe de martillo!»', '«Aquí se envida como se forja.»'],
      mas: ['«¡Más leña al fuego!»', '«Y no me tiembla el pulso.»'],
      quiero: ['«A mí no me asustas.»', '«Para eso he venido.»'],
      noQuiero: ['«Esta te la dejo. Ya caerá otra.»', '«Hoy no, forastero.»'],
      ordago: ['«¡Que suene el yunque!»', '«Aquí se juega como se forja: a golpes.»'],
      declara: ['«Lo que hay es lo que hay.»'],
      enfado: '«¡Tres seguidos! ¡Ahora va en serio!»',
      gana: '«Al yunque contigo, forastero.»',
      pierde: '«Bien jugado. Mañana te hago una herradura.»',
    },
    tics: TICS_HERRERO,
    significadoTics: SIGNIFICADO_HERRERO,
  },
  engracia: {
    nombre: 'Doña Ignacia',
    etiqueta: 'DOÑA IGNACIA',
    titulo: 'Doña Ignacia, la Viuda',
    comarca: 'Las fiestas del pueblo',
    saludo: { accion: 'SIÉNTESE', frase: '«Treinta años jugando con mi difunto. A mí no me la das.»' },
    frases: {
      mus: ['«Mus, si no le importa.»', '«Estas no rezan. Mus.»'],
      corto: ['«Así está bien.»', '«Corto. Y no me mire así.»'],
      descarte: ['«Estas, al cepillo.»', '«Fuera, que no me convencen.»'],
      paso: ['«Hay que tener paciencia.»', '«Ya hablará usted.»'],
      envido: ['«Yo no hablo por hablar.»', '«Cuando yo envido, hijo, es por algo.»'],
      mas: ['«Mi difunto tampoco se arrugaba.»', '«Subo, que hoy tengo el día.»'],
      quiero: ['«Veamos qué esconde.»', '«Lo veo, a ver si es verdad.»'],
      noQuiero: ['«No me fío un pelo.»', '«Para usted. No me la juego.»'],
      ordago: ['«Y que Dios reparta suerte.»', '«A todo o nada, como en el cuarenta y siete.»'],
      declara: ['«Con lo que Dios me ha dado.»'],
      ofendida: '«¡Qué descaro! Así no se juega.»',
      gana: '«Treinta años, se lo dije.»',
      pierde: '«Vaya. Usted sabe más de lo que aparenta.»',
    },
    tics: { rosario: 'pasa las cuentas del rosario más deprisa', miraFijamente: 'te mira fijamente' },
    significadoTics: { rosario: 'mano fuerte en algún lance', miraFijamente: 'cree que faroleas: tu Cara está baja' },
  },
  anselmo: {
    nombre: 'Don Francisco',
    etiqueta: 'DON FRANCISCO',
    titulo: 'Don Francisco, el Cura',
    comarca: 'Las fiestas del pueblo',
    saludo: { accion: 'PAZ Y BIEN', frase: '«Dios lo ve todo, hijo. Yo, casi todo.»' },
    frases: {
      mus: ['«Dios aprieta pero no ahoga.»', '«Mus, hijo. Hay que tener fe.»'],
      corto: ['«Corto, que hay misa a las ocho.»', '«No hay mus. Amén.»'],
      descarte: ['«Estas, a confesar.»', '«Al purgatorio con ellas.»'],
      paso: ['«La prudencia es virtud, hijo.»', '«Paso y rezo.»'],
      envido: ['«…a la Chica, hijo. Por la gloria de Dios.»', '«Y que sea lo que Dios quiera.»'],
      mas: ['«La Providencia me acompaña.»', '«Ten caridad con este pobre cura.»'],
      quiero: ['«Las penas, con pan, son menos.»', '«Lo quiero, hijo. Lo quiero.»'],
      noQuiero: ['«No tentaré al Señor.»', '«Para ti, hijo. Ve con Dios.»'],
      ordago: ['«Que se haga Su voluntad.»', '«Y que baje un ángel a verlo.»'],
      declara: ['«Ni miento ni me confieso.»'],
      penitencia: '«Te he pillado, hijo. Tu próximo envite lleva penitencia.»',
      gana: '«Dios aprieta, hijo. Y yo también.»',
      pierde: '«Bendito seas. Esta noche rezaré por mis cartas.»',
    },
    tics: TICS_CURA,
    significadoTics: SIGNIFICADO_CURA,
  },
  fulgencio: {
    nombre: 'Aurelio',
    etiqueta: 'AURELIO',
    titulo: 'Aurelio, el Tratante',
    comarca: 'El bar',
    saludo: { accion: '¡TRATO HECHO!', frase: '«Esta mula vale lo que yo diga que vale. Y esta mano, también.»' },
    frases: {
      mus: ['«Estas no las quiere ni el matadero.»', '«Mus, y ya veremos.»'],
      corto: ['«Mercancía de primera.»', '«Ni mus ni nada: aquí hay negocio.»'],
      descarte: ['«Estas, a la feria de saldo.»', '«El ganado se cambia.»'],
      paso: ['«El buen tratante no tiene prisa.»', '«Paso… de momento.»'],
      envido: ['«Y no te lo pienses mucho.»', '«Esto vale lo suyo.»'],
      mas: ['«Que el precio sube.»', '«Lo bueno se paga.»'],
      quiero: ['«Ganado visto, ganado comprado.»', '«Me fío de mi vista.»'],
      noQuiero: ['«Ni regalado.»', '«Mal negocio.»'],
      ordago: ['«Me juego la mula.»', '«Y ni pestañeo.»'],
      declara: ['«Eso, al final, se verá.»'],
      trato: '«Retiramos los envites y a medias. Palabra de tratante.»',
      tratoAceptado: '«Trato hecho. Choca esos cinco.»',
      tratoRechazado: '«Tú te lo pierdes.»',
      gana: '«Lo dicho: vale lo que yo diga.»',
      pierde: '«Me has comprado barato. Vuelve por la feria.»',
    },
    tics: {
      dienteDeOro: 'sonríe enseñando el diente de oro',
      quitaSombrero: 'se pone serio y se quita el sombrero',
      golpeaVara: 'golpea la vara contra el suelo',
    },
    significadoTics: { dienteDeOro: 'está faroleando', quitaSombrero: 'lleva cartas muy buenas', golpeaVara: 'nada: es para despistar' },
  },
  bonifacio: {
    nombre: 'Don Rodrigo',
    etiqueta: 'DON RODRIGO',
    titulo: 'Don Rodrigo, el Cacique',
    comarca: 'El casino de la capital',
    saludo: { accion: 'LA CASA ES MANO', frase: '«En este pueblo no se mueve una carta sin que yo lo sepa.»' },
    frases: {
      mus: ['«Que corra el aire.»', '«Mus, si la casa lo permite.»'],
      corto: ['«Aquí mando yo.»', '«No hay mus en mi casino.»'],
      descarte: ['«Estas no son dignas de esta mesa.»', '«Retire esas, haga el favor.»'],
      paso: ['«Lo veo venir.»', '«Tengo todo el tiempo del mundo.»'],
      envido: ['«Apúntelo en mi cuenta.»', '«Como quien compra un pueblo.»'],
      mas: ['«A mí no se me sube nadie.»', '«La casa siempre sube.»'],
      quiero: ['«Enséñemelo, si se atreve.»', '«Ya sabía yo.»'],
      noQuiero: ['«Hoy le dejo ganar algo.»', '«Quédeselo. Calderilla.»'],
      ordago: ['«Firme aquí.»', '«Y que tome nota el notario.»'],
      declara: ['«La casa no miente. Casi nunca.»'],
      gana: '«La casa siempre gana, forastero.»',
      pierde: '«Vaya… Habrá que hablar con el alcalde.»',
    },
    tics: { ...TICS_HERRERO, ...TICS_CURA, humoPuro: 'su puro echa más humo' },
    significadoTics: { ...SIGNIFICADO_HERRERO, ...SIGNIFICADO_CURA, humoPuro: 'lleva cartas buenas' },
  },
};

/** Textos visibles del juego en español de España. */
export const ES = {
  lados: { jugador: 'Tú', rival: 'Rival' } satisfies Record<Lado, string>,
  lances: {
    grande: 'Grande',
    chica: 'Chica',
    pares: 'Pares',
    juego: 'Juego',
    punto: 'Punto',
  } satisfies Record<Lance, string>,
  numeros: {
    1: 'As', 2: 'Dos', 3: 'Tres', 4: 'Cuatro', 5: 'Cinco', 6: 'Seis', 7: 'Siete',
    10: 'Sota', 11: 'Caballo', 12: 'Rey',
  } satisfies Record<Numero, string>,
  palos: { oros: 'Oros', copas: 'Copas', espadas: 'Espadas', bastos: 'Bastos' } satisfies Record<Palo, string>,
  pares: { ninguno: 'sin pares', pareja: 'pareja', medias: 'medias', duples: 'duples' } satisfies Record<TipoPares, string>,
  acciones: {
    mus: 'Mus',
    corto: 'Corto',
    descartar: 'Descartar',
    paso: 'Paso',
    envido: 'Envido',
    mas: 'Más',
    quiero: 'Quiero',
    noQuiero: 'No quiero',
    ordago: '¡Órdago!',
    siguienteMano: 'Siguiente mano',
  },
  conceptos: {
    enPaso: 'en paso',
    envite: 'envite',
    pares: 'pares',
    juego: 'juego',
    punto: 'punto',
    trato: 'trato',
    penitencia: 'penitencia',
    veterano: 'el Veterano',
  } satisfies Record<ConceptoCobro, string>,
  /** «En juego a la Chica», «al Juego»… */
  alLance: {
    grande: 'a la Grande',
    chica: 'a la Chica',
    pares: 'a Pares',
    juego: 'al Juego',
    punto: 'al Punto',
  } satisfies Record<Lance, string>,

  mesa: {
    marcador: (piedras: number) => `A ${piedras} piedras`,
    unaMano: 'Una sola mano',
    esMano: 'mano',
    ayudaMano: 'Es mano: habla primero y gana los empates',
    tu: 'Tú',
    tuCara: 'Tu Cara',
    /** La Cara en la cabecera: qué significa ahora mismo, en pocas palabras. */
    estadoCara: {
      nota: 'se te nota todo',
      pillan: 'te pillan: no cuela nada',
      creen: 'te creen: a veces cuela',
      temen: 'te temen: tus faroles cuelan',
    },
    /** La ficha que sale al tocar «?» junto a la Cara. */
    ayudaCara: {
      boton: 'Qué es la Cara',
      titulo: (n: number) => `TU CARA · ${n}`,
      queEs: 'Lo que te creen en la mesa.',
      mueve: 'Qué la mueve',
      farolCreido: 'Te creen un farol',
      enviteCobrado: 'Ganas un envite con buena mano',
      farolPillado: 'Te pillan un farol',
      ordagoPerdido: 'Pierdes tu órdago',
      hace: 'Qué hace',
      temen: (desde: number) => `Te temen (${desde}+): tus faroles cuelan, pero tus buenas manos cobran poco.`,
      creen: (desde: number, hasta: number) => `Te creen (${desde}–${hasta}): lo normal.`,
      pillan: (hasta: number) => `Te pillan (menos de ${hasta}): te lo quieren todo; farolear no sirve.`,
      nota: 'A 0, se te nota: el rival ve tu tic.',
      entendido: 'ENTENDIDO',
    },
    /** Cabecera del acta: en qué estamos y qué hay en juego. */
    fases: { mus: 'Mus', descarte: 'Descarte', trato: 'Trato', recuento: 'Recuento' },
    enJuego: (n: number) => `${n} ${n === 1 ? 'piedra' : 'piedras'} en juego`,
    leToca: (nombre: string) => `Le toca a ${nombre}`,
    eligeCartas: 'TOCA LAS QUE TIRAS',
    verMano: 'Toda la mano',
    cerrarMano: 'Cerrar',
    botones: {
      mus: 'MUS',
      corto: 'CORTO',
      descartar: (n: number) => `TIRAR ${letras(n).toUpperCase()}`,
      paso: 'PASO',
      envido: (n: number) => `ENVIDO ${letras(n).toUpperCase()}`,
      mas: (n: number) => `${letras(n).toUpperCase()} MÁS`,
      quiero: 'QUIERO',
      noQuiero: 'NO QUIERO',
      ordago: '¡ÓRDAGO!',
      siguienteMano: 'SIGUIENTE MANO',
      revancha: 'REVANCHA',
      aceptarTrato: 'ACEPTO',
      envidoCorto: 'ENVIDO',
      masCorto: 'MÁS',
      rechazarTrato: 'NO HAY TRATO',
    },
    /** Selector de cantidad, al estilo Offsuit: dos, tres o la barra del 4 al 19. */
    envidar: (alLance: string) => `Envidar ${alLance}`,
    subir: (alLance: string) => `Subir ${alLance}`,
    menos: 'Uno menos',
    unoMas: 'Uno más',
    ayudaOrdago: '¡Órdago! Mantén pulsado un segundo para tirarlo',
    recuento: 'RECUENTO',
    susCartas: (nombre: string) => `Las cartas de ${nombre}`,
    nadaQueCobrar: 'Nada que cobrar.',
    sinCobrar: 'ya no hace falta',
    cobro: (lance: string, concepto: string) => `${lance} · ${concepto}`,
    ordagoA: (alLance: string) => `¡ÓRDAGO ${alLance.toUpperCase()}!`,
    tiraOrdago: (rival: string | null) => (rival ? `Lo tira ${rival}` : 'Lo tiras tú'),
    hasGanado: '¡HAS GANADO EL DUELO!',
    hasGanadoMano: '¡LE HAS GANADO LA MANO!',
    teGana: (nombre: string) => `${nombre.toUpperCase()} TE GANA`,
    porOrdago: 'por órdago',
    aPiedras: 'a piedras',
    aUnaMano: 'a una mano',
    girar: 'Pon el móvil en vertical para jugar',
    artePendiente: 'ARTE PENDIENTE',
    depurar: 'Depurar',
    ensayarTics: 'Tics',
    ensayarPoses: (pose: string | null) => (pose ? `Pose: ${pose}` : 'Poses'),
    /** La mesa nueva (prototipo, octubre de 2026): casillas de los lances, avisos y el acta detrás de ≡. */
    nueva: {
      casillas: 'Los lances de la mano',
      tu: 'tú',
      lleva: (rival: string | null, si: boolean, lance: string) =>
        rival ? `${rival} ${si ? 'lleva' : 'no lleva'} ${lance}` : `${si ? 'Llevas' : 'No llevas'} ${lance}`,
      ordago: '¡ÓRDAGO!',
      seJuega: 'se juega',
      enPaso: 'en paso',
      querido: 'querido',
      noQuiso: 'no quiso',
      solo: (quien: string) => `solo ${quien}`,
      noVa: 'no va',
      trato: 'trato',
      verMano: 'La mano entera',
      titulo: (n: number) => `La mano ${n}`,
      cerrar: 'CERRAR',
    },
    rival: 'Rival',
    elegirRival: 'ELIGE RIVAL',
    elegirRivalNota: 'Empieza un duelo nuevo, de cero.',
    cancelar: 'Cancelar',
    contra: 'O juega contra otro',
    tratoExplica: (nombre: string) => `Si aceptas, las piedras queridas se reparten a medias; la impar, para ${nombre}.`,
    /** Etiquetas de estado del rival junto al retrato. */
    enfadado: '¡ENFADADO!',
    ayudaEnfadado: 'Ha perdido tres lances seguidos: dos manos aceptándolo todo',
    estadoOfendida: 'OFENDIDA',
    ayudaOfendida: 'Le has echado un órdago antes de la tercera mano: no hará tics esta mano ni la siguiente',
    crecido: '¡CRECIDO!',
    achispado: '¡ACHISPADO!',
    senasFalsas: 'SEÑAS DE MENTIRA',
    teLee: 'TE LEE',
    ayudaTeLee: (cara: number) => `Con él se te nota el pulso con la Cara por debajo de ${cara}, no solo a 0`,
    ayudaSenasFalsas: (porCiento: number) => `Hace señas falsas para despistarte: no te fíes de más de ${100 - porCiento} de cada 100`,
    ayudaAchispado: 'Va achispado: farolea muchísimo, sube más y tira órdagos sin nada. Y se le notan los tics',
    ayudaCrecido: (quiereTodo: boolean) => `Va ganando de 5 o más: farolea el doble${quiereTodo ? ' y te lo quiere todo' : ''}`,
    arrugado: 'ARRUGADO',
    ayudaArrugado: 'Va perdiendo de 5 o más: no farolea y casi no quiere',
    distraido: 'DISTRAÍDO',
    ayudaDistraido: 'La Moza le ha distraído: esta mano no hace tics, pero tampoco te lee',
    /**
     * El acta narrada: lo que hace cada uno, contado. `rival` es el nombre del rival, o null si
     * lo has hecho tú. Lo del rival va en presente y sin punto (se escribe en versalitas, con su
     * frase debajo); lo tuyo, en pasado y con punto.
     */
    narra: {
      saludo: (rival: string) => `${rival} se sienta a la mesa`,
      mus: (rival: string | null, quiereMus: boolean) =>
        rival ? `${rival} ${quiereMus ? 'pide mus' : 'corta'}` : quiereMus ? 'Has pedido mus.' : 'Has cortado.',
      descarte: (rival: string | null, n: number) =>
        rival ? `${rival} pide ${letras(n)} ${n === 1 ? 'carta' : 'cartas'}` : `Has pedido ${letras(n)} ${n === 1 ? 'carta' : 'cartas'}.`,
      declara: (rival: string | null, lance: string, tiene: boolean) =>
        rival
          ? `${rival} ${tiene ? 'lleva' : 'no lleva'} ${lance.toLowerCase()}`
          : `${tiene ? 'Llevas' : 'No llevas'} ${lance.toLowerCase()}.`,
      paso: (rival: string | null) => (rival ? `${rival} pasa` : 'Has pasado.'),
      envido: (rival: string | null, n: number) => (rival ? `${rival} envida ${letras(n)}` : `Has envidado ${letras(n)}.`),
      mas: (rival: string | null, n: number) => (rival ? `${rival} sube ${letras(n)} más` : `Has subido ${letras(n)} más.`),
      quiero: (rival: string | null) => (rival ? `${rival} quiere` : 'Has querido.'),
      noQuiero: (rival: string | null) => (rival ? `${rival} no quiere` : 'No has querido.'),
      ordago: (rival: string | null) => (rival ? `¡${rival} echa un órdago!` : '¡Has echado un órdago!'),
      trato: (rival: string) => `${rival} propone un trato`,
      respuestaTrato: (acepta: boolean) => (acepta ? 'Has aceptado el trato.' : 'No has aceptado el trato.'),
      tratoHecho: (rival: string) => `${rival} cierra el trato`,
      sinTrato: (rival: string) => `${rival} se queda sin trato`,
      enfado: (rival: string) => `¡${rival} se ha enfadado!`,
      penitencia: (rival: string) => `${rival} te impone penitencia`,
      ofendida: (rival: string) => `${rival} se ofende`,
      crecido: (rival: string) => `${rival} se viene arriba`,
      achispado: (rival: string) => `${rival} pide otra caña`,
      senasFalsas: (rival: string) => `${rival} se acomoda en la silla`,
      arrugado: (rival: string) => `${rival} se arruga`,
      gana: (rival: string) => `${rival} te gana el duelo`,
      pierde: (rival: string) => `${rival} se rinde`,
    },
    /** Pestaña del acta: el lance con su artículo, como se dice en la mesa. */
    lanceConArticulo: {
      grande: 'La Grande',
      chica: 'La Chica',
      pares: 'Pares',
      juego: 'El Juego',
      punto: 'El Punto',
    } satisfies Record<Lance, string>,
    /** Ficha del acta con lo que hay en juego. */
    ficha: { enJuego: 'en juego', todo: 'TODO', elDuelo: 'el duelo' },
    /** La Cara. */
    motivosCara: {
      farolCreido: 'te han creído el farol',
      enviteCobrado: 'envite con buena mano cobrado',
      farolPillado: 'te han pillado el farol',
      ordagoPerdido: 'órdago perdido',
      descanso: 'descanso',
      orujo: 'un orujo',
    } satisfies Record<MotivoCara, string>,
    cambioCara: (delta: number) => `${delta > 0 ? '+' : ''}${delta}`,
    expuesto: 'SE TE NOTA',
    /**
     * Lo que pasa en la mesa, en el acta de la mano. `rival` es el nombre del rival, o null
     * si va por el jugador.
     */
    acta: {
      reparto: (n: number, rival: string | null, explicar: boolean) =>
        `Mano ${n}: ${rival ? `es mano ${rival}` : 'eres mano'}${explicar ? ' (habla primero y gana los empates)' : ''}`,
      soloUno: (rival: string | null, lance: string) =>
        rival ? `Solo ${rival} lleva ${lance.toLowerCase()}: no se envida` : `Solo tú llevas ${lance.toLowerCase()}: no se envida`,
      nadie: (lance: string) => `Nadie lleva ${lance.toLowerCase()}`,
      enPaso: (lance: string) => `${lance} en paso: se cobra en el recuento`,
      querido: (lance: string, n: number) => `${lance}: ${n} ${n === 1 ? 'piedra querida' : 'piedras queridas'}, se ven en el recuento`,
      deje: (rival: string | null, n: number, lance: string) =>
        rival ? `${lance}: ${rival} cobra ${n} por el «no quiero»` : `${lance}: cobras ${n} por el «no quiero»`,
      cara: (delta: number, motivo: string) => `Tu Cara ${delta > 0 ? '+' : ''}${delta}: ${motivo}`,
      enfadado: 'Durante dos manos lo aceptará todo',
      penitencia: 'Si gana él tu próximo envite, cobra una piedra más',
      ofendida: 'No hará tics esta mano ni la siguiente',
      seTeNota: 'Se te ha notado el pulso',
      crecido: (quiereTodo: boolean) => `Va ganando: farolea el doble${quiereTodo ? ' y te lo quiere todo' : ''}`,
      achispado: 'Va achispado: farolea muchísimo y se le notan los tics',
      senasFalsas: 'Desde ahora, la mitad de sus señas son de mentira',
      arrugado: 'Va perdiendo: no farolea y casi no quiere',
    },
    mano: (n: number) => `Mano ${n}`,
    depuracionTitulo: 'Pruebas',
    depuracionCartas: (nombre: string) => `Cartas de ${nombre}`,
    depuracionUltima: 'Última decisión',
    depuracionMemoria: (envites: number, faroles: number, racha: number, enfado: number) =>
      `Tus envites ${envites} · faroles vistos ${faroles} · racha perdida ${racha} · enfado ${enfado}`,
    depuracionReglas: (penitencia: boolean, trato: boolean, cambio: boolean, ofendida: number) =>
      `Penitencia ${penitencia ? 'sí' : 'no'} · trato ${trato ? 'usado' : 'no'} · cambio ${cambio ? 'hecho' : 'no'} · ofendida hasta mano ${ofendida}`,
    depuracionCara: (cara: number, expuesto: boolean) => `Tu Cara ${cara}${expuesto ? ' · se te nota (Cara a 0)' : ''}`,
    depuracionTic: (verdadero: boolean, significado: string) => `${significado} · ${verdadero ? 'verdad' : 'en falso'}`,
  },

  /** La portada: empezar o seguir la gira, el duelo suelto y la Libreta. */
  portada: {
    titulo: 'ÓRDAGO',
    /** Se turnan: cada vez que se abre el juego sale el siguiente (src/ui/lema.ts). El «\n», donde se parte la línea. */
    lemas: [
      'Hazte con Castilla a mus:\nlee sus tics y échales un órdago.',
      'Castilla se gana a mus:\npueblo a pueblo, farol a farol.',
      'Recorre Castilla a mus:\nlee a cada rival y gánale de farol.',
      'Por los pueblos de Castilla,\nel mus se juega con la cara.',
      'Cruza Castilla a golpe de mus y de farol.',
    ],
    continuar: 'SEGUIR LA GIRA',
    vasPor: (arena: string, nivel: number) => `Vas por ${arena}, nivel ${nivel} de 4`,
    nueva: 'EMPEZAR LA GIRA',
    otraGira: 'Empezar otra gira',
    confirmar: '¿Empezar otra? La gira que llevas se pierde.',
    siEmpezar: 'SÍ, OTRA',
    no: 'NO',
    dueloSuelto: 'DUELO SUELTO',
    sueltoNota: 'Contra quien quieras, sin gira: ni Honra ni reales. Lo que veas va a la Libreta.',
    volver: 'VOLVER',
    libreta: 'LIBRETA',
    sonido: (si: boolean) => `Sonido: ${si ? 'sí' : 'no'}`,
    ajustes: 'Ajustes',
    ajustesPronto: 'Nuevos ajustes, muy pronto.',
  },

  arenas: {
    facultad: { nombre: 'La facultad', donde: 'La cafetería de la universidad' },
    bar: { nombre: 'El bar', donde: 'El bar de toda la vida' },
    montana: { nombre: 'La Montaña Palentina', donde: 'Una casa de pueblo' },
    fiestas: { nombre: 'Las fiestas del pueblo', donde: 'El concurso de mus' },
    casino: { nombre: 'El casino de la capital', donde: 'Terciopelo y humo' },
  } satisfies Record<IdArena, { nombre: string; donde: string }>,

  objetos: {
    orujo: { nombre: 'Orujo', efecto: '+15 de Cara al momento.', corto: '+15 de Cara' },
    chato: { nombre: 'Chato de vino', efecto: 'El rival se va de la lengua: canta su mano. Vale para esa mano.', corto: 'el rival canta su mano' },
    conversacion: { nombre: 'Darle conversación', efecto: 'El rival se distrae: en esta mano no puede tirar órdago ni subir.', corto: 'ni órdago ni subir' },
    medalla: { nombre: 'Medalla de la Virgen', efecto: 'Cuando te pillan un farol, tu Cara no baja.', corto: 'faroles pillados, gratis' },
    boina: { nombre: 'Boina de la suerte', efecto: 'Ganas los empates aunque no seas mano.', corto: 'empates a tu favor' },
    apuntesChema: {
      nombre: 'Los Apuntes de Chema',
      efecto: 'Una vez por duelo, te explican el próximo tic del rival.',
      corto: 'te explican un tic',
    },
    copaAnis: { nombre: 'Copa de anís', efecto: 'En esta mano ganas los empates, aunque no seas mano.', corto: 'empates, esta mano' },
    cafePuchero: { nombre: 'Café de puchero', efecto: 'Una ronda de mus más en esta mano. Hay que tomárselo antes de la Grande.', corto: 'una ronda más de mus' },
    invitarRonda: { nombre: 'Invitar a una ronda', efecto: 'El rival rechaza tu próximo envite, lleve lo que lleve.', corto: 'rechaza tu envite' },
    pelota: { nombre: 'Hacerle la pelota', efecto: 'Se confía: durante dos manos te quiere más los envites, como si tu Cara estuviera 30 puntos más baja.', corto: 'te quiere más' },
    ristra: { nombre: 'Ristra de ajos', efecto: 'Los rivales no hacen tics que no significan nada: Aurelio deja de golpear la vara, y en la familia nadie hace señas de mentira.', corto: 'sin tics de mentira' },
    yesquero: { nombre: 'Yesquero', articulo: 'el', efecto: 'Cuando tiras un órdago y no te lo quieren, cobras 2 piedras más.', corto: 'órdago rechazado, +2' },
    hucha: { nombre: 'Hucha de barro', efecto: 'Al acabar cada arena, 1 real por cada 5 que tengas ahorrados (hasta 5).', corto: 'intereses por arena' },
    navaja: { nombre: 'Navaja de Albacete', efecto: 'Si ganas un duelo con un órdago, recuperas 1 de Honra (hasta 3).', corto: 'órdago ganado, +1 de Honra' },
    jarraManolo: { nombre: 'La Jarra de Manolo', efecto: 'Cuando el rival te dice «no quiero», cobras 1 piedra más.', corto: '«no quiero», +1' },
    barajaConcurso: {
      nombre: 'La Baraja del concurso',
      efecto: 'Una vez por mano, al descartarte, ves dos cartas del mazo y eliges cuál te quedas. Va en su propio hueco.',
      corto: 'eliges entre dos cartas',
    },
    garrota: {
      nombre: 'La Garrota del abuelo',
      efecto: 'Una vez por duelo, das un golpe con ella y el rival, del susto, hace la seña de lo mejor que lleva. Esa no miente.',
      corto: 'la seña de lo mejor que lleva',
    },
  } satisfies Record<IdObjeto, { nombre: string; efecto: string; corto: string; articulo?: 'el' }>,
  tiposObjeto: { bebida: 'BEBIDA', jugarreta: 'JUGARRETA', amuleto: 'AMULETO', raro: 'OBJETO RARO', baraja: 'BARAJA' } satisfies Record<TipoObjeto, string>,

  /**
   * Los compañeros. `cuando`: en qué momento se puede usar la seña; `desbloqueo`: qué hay que
   * hacer para tenerlo (los dos del principio no lo necesitan).
   */
  companeros: {
    lazarillo: {
      nombre: 'El Lazarillo',
      pasiva: 'La Libreta se rellena el doble de rápido.',
      sena: 'Te enseña una carta del rival.',
      corto: 'te enseña una carta',
      cuando: 'En cualquier momento de la mano.',
      desbloqueo: 'Desde el principio.',
    },
    recaudadora: {
      nombre: 'La Recaudadora',
      pasiva: '+2 reales por cada duelo que ganes.',
      sena: 'Si ganas el próximo órdago, cobras el triple de reales.',
      corto: 'órdago al triple',
      cuando: 'Antes de echar o de querer un órdago.',
      desbloqueo: 'Desde el principio.',
    },
    tahur: {
      nombre: 'El Tahúr',
      pasiva: 'Una ronda de mus más en cada mano.',
      sena: 'Cambias en secreto una carta tuya por un rey del mazo. Si el rival tiene buen ojo y te pilla, la mano se anula y él se lleva 5 piedras.',
      corto: 'una carta por un rey',
      cuando: 'Antes de la Grande, mientras se habla de mus o se descarta.',
      desbloqueo: 'Que te crean 3 faroles en un mismo duelo.',
    },
    jubilado: {
      nombre: 'El Jubilado',
      pasiva: 'Los faroles que te pillan te bajan la mitad de Cara.',
      sena: '«Ya me lo sé»: te dice si el rival lleva juego.',
      corto: 'te dice si lleva juego',
      cuando: 'En cualquier momento de la mano.',
      desbloqueo: 'Llegar a la Montaña Palentina: ganar a Manolo, el jefe del bar.',
    },
    moza: {
      nombre: 'La Moza',
      pasiva: 'Empiezas cada duelo con 2 piedras.',
      sena: 'Distrae al rival una mano: no hace tics, pero tampoco te lee a ti (ni tu Cara ni tus faroles).',
      corto: 'distrae al rival',
      cuando: 'Durante una mano, o entre dos manos para la siguiente.',
      desbloqueo: 'Ganar un duelo sin que el rival se lleve ningún lance.',
    },
    monaguillo: {
      nombre: 'El Monaguillo',
      pasiva: 'Cuando el rival va a farolear, su retrato se oscurece un instante. Acierta 6 de cada 10 veces.',
      sena: 'Pide que se reparta otra vez: cartas nuevas para los dos.',
      corto: 'se reparte otra vez',
      cuando: 'Antes del primer descarte.',
      desbloqueo: 'Ganar a Don Francisco, el Cura. De momento solo está en el duelo suelto.',
    },
    veterano: {
      nombre: 'El Veterano',
      pasiva: 'Tus envites queridos y ganados te dan 1 piedra más.',
      sena: '«A la Grande, y sin rechistar»: si llevas dos reyes (los treses son reyes), envidas 3 a la Grande y el rival no puede ni rechazarlo ni subirlo.',
      corto: 'envite a la Grande sin rechazo',
      cuando: 'En la Grande, cuando te toca hablar y llevas dos reyes.',
      desbloqueo: 'Ganar 10 órdagos, sumando todas tus partidas.',
    },
    afilador: {
      nombre: 'El Afilador',
      pasiva: 'Tu Cara nunca baja de 30.',
      sena: 'Cuando el rival te quiere un órdago, eliges en qué lance se juega.',
      corto: 'cambia el lance del órdago',
      cuando: 'Sale sola cuando el rival te quiere un órdago.',
      desbloqueo: 'Completar una gira.',
    },
    maruja: {
      nombre: 'La Maruja',
      pasiva: 'Al empezar cada duelo te cuenta un tic del rival y te lo apunta en la Libreta.',
      sena: '«¿Te has enterado?»: le cuenta al rival un chisme sobre ti y se olvida de los faroles que te ha pillado.',
      corto: 'olvida tus faroles',
      cuando: 'Cuando te hayan pillado algún farol en el duelo.',
      desbloqueo: 'Apuntar 10 tics distintos en la Libreta.',
    },
    militar: {
      nombre: 'El Militar',
      pasiva: 'Delante de él no hay trampas: si Don Rodrigo cambia una carta, le pillas siempre y te llevas 5 piedras.',
      sena: '«¡Alto ahí!»: en esta mano el rival no puede subir ni tirar órdago.',
      corto: 'ni órdago ni subir',
      cuando: 'En cualquier momento de la mano.',
      desbloqueo: 'Ganar a Aurelio sin aceptarle ningún trato.',
    },
    dulzainero: {
      nombre: 'El Dulzainero',
      pasiva: 'Tus órdagos van con redoble: al rival le dan más miedo y te los quiere menos.',
      sena: '«Una jota»: en esta mano, los tics del rival salen siempre que tienen motivo.',
      corto: 'tics seguros, una mano',
      cuando: 'Durante una mano, o entre dos manos para la siguiente.',
      desbloqueo: 'Ganar 3 órdagos en una misma gira.',
    },
  } satisfies Record<IdCompanero, { nombre: string; pasiva: string; sena: string; corto: string; cuando: string; desbloqueo: string }>,

  /** Cuando se consigue un compañero nuevo. */
  desbloqueo: {
    titulo: (n: number) => (n === 1 ? '¡Compañero nuevo!' : '¡Compañeros nuevos!'),
    nota: 'Ya puedes llevarlo al empezar una gira, y saldrá en la taberna.',
  },

  libreta: {
    titulo: 'LA LIBRETA',
    nota: 'Lo que has visto de cada rival. Se queda de una gira a otra.',
    vacia: 'Todavía no has apuntado nada. Fíjate en sus gestos y espera a ver sus cartas en el recuento.',
    nivel1: (gesto: string) => `${gesto}… ¿qué querrá decir?`,
    nivel2: (gesto: string, significado: string) => `${gesto}… ¿${significado}?`,
    nivel3: (gesto: string, significado: string, deCadaDiez: number) => `${gesto}: ${significado} (acierta ${deCadaDiez} de cada 10)`,
    cerrar: 'CERRAR',
  },

  gira: {
    hud: { honra: 'Honra', reales: 'Reales', cara: 'Cara' },
    reales: (n: number) => `${n} r.`,

    elegir: {
      titulo: '¿Con quién vas?',
      nota: 'Te acompaña en la gira. En la taberna se puede cambiar.',
      siempre: 'Siempre',
      sena: (n: number) => `Su seña · ${n} por duelo`,
      porDesbloquear: (n: number) => `Por desbloquear · ${n}`,
      todos: 'Los tienes todos.',
      empezar: 'EMPEZAR LA GIRA',
    },

    mapa: {
      arena: (n: number, nombre: string) => `ARENA ${n} · ${nombre.toUpperCase()}`,
      cerrada: (jefe: string) => `Gana a ${jefe} para entrar`,
      aquiEstas: 'AQUÍ ESTÁS',
      jefe: 'JEFE',
      nivel: (n: number) => `Nivel ${n} de 4`,
      aPiedras: (piedras: number) => `a ${piedras} piedras`,
      gana: (reales: number) => `da ${reales} reales`,
      otraVez: 'otra vez',
      aLaMesa: '¡A LA MESA!',
      libreta: 'Libreta',
      salir: 'Salir',
      /** El rótulo del bar, en su fachada. */
      rotuloBar: 'BAR',
      reglas: { chema: 'Se viene arriba', manolo: 'Una caña más', pepe: 'Señas de toda la vida', arturo: 'Cara de piedra' } as Partial<Record<IdRival, string>>,
      sabido: (faroles: number) => `Aquí todo se cuenta: ya saben que te han pillado ${faroles} ${faroles === 1 ? 'farol' : 'faroles'}.`,
      ayudaRegla: {
        ruben: 'Si le ganas de 10 o más, Chema empezará arrugado.',
        chema: 'Si va ganando de 5 se crece y farolea; si va perdiendo, se arruga.',
        tono: 'Corta siempre: con él no hay mus.',
        ruperto: 'Si pierde 3 lances seguidos se enfada y te lo quiere todo.',
        fulgencio: 'Si le ganas, le paga una ronda a Manolo, que se soltará antes.',
        manolo: 'Dos manos de calma. Desde la tercera, achispado: farolea muchísimo y se le notan los tics.',
        martina: 'En esta casa todo se cuenta: los faroles que te pille los sabrá su madre.',
        maria: 'No te quiere un órdago en la primera mano.',
        fernando: 'Una de cada cuatro señas que hace es de mentira.',
        pepe: 'Hace las cinco señas. Desde que alguien llega a 10 piedras, la mitad son de mentira.',
        engracia: 'No te quiere un órdago antes de la tercera mano, y si se lo echas se ofende.',
        anselmo: 'Envida siempre a la Chica. Si te pilla un farol, te pone penitencia.',
        agapito: 'Te lee: con él se te nota con la Cara por debajo de 10. Y se lo cuenta al tío Arturo.',
        arturo: 'Un solo tic, y solo con lo mejor. Con él se te nota con la Cara por debajo de 20.',
      } as Partial<Record<IdRival, string>>,
    },

    /** La Baraja del concurso: elegir entre dos cartas al descartarse. */
    baraja: {
      titulo: 'LA BARAJA DEL CONCURSO',
      texto: 'Te la sabes de memoria: estas son las dos de arriba del mazo. Toca la que te quedas.',
      quedarse: (carta: string) => `Quedarte ${carta}`,
    },

    /** Las señas del mus de parejas (la Garrota del abuelo): el gesto y lo que quiere decir. */
    senas: {
      treintaYUna: { gesto: 'guiña un ojo', lleva: 'lleva 31' },
      duples: { gesto: 'levanta las cejas', lleva: 'lleva duples' },
      medias: { gesto: 'tuerce la boca', lleva: 'lleva medias' },
      dosReyes: { gesto: 'se muerde el labio', lleva: 'lleva dos reyes o más' },
      dosAses: { gesto: 'saca la punta de la lengua', lleva: 'lleva dos ases o más' },
    },

    /** Lo que un secuaz le cuenta a su jefe, en cada sitio donde se ve. */
    avisos: {
      rubenAvisa: {
        resultado: 'Rubén se va corriendo a contárselo a Chema. Chema empezará arrugado.',
        mapa: 'Rubén le ha avisado: empieza arrugado.',
        mesa: 'Rubén le ha avisado: arrugado hasta que te saque 5 piedras.',
      },
      aurelioInvita: {
        resultado: 'Aurelio, para consolarse, le paga una ronda a Manolo. Manolo se soltará una mano antes.',
        mapa: 'Aurelio le ha invitado: se suelta una mano antes.',
        mesa: 'Aurelio le ha pagado una ronda: Manolo se suelta desde la segunda mano.',
      },
      agapitoCuenta: {
        resultado: 'A Don Agapito no se le ha escapado que se te nota. Se lo cuenta al tío Arturo: empezarás con 10 menos de Cara.',
        mapa: 'Don Agapito le ha contado que se te nota: empiezas con 10 menos de Cara.',
        mesa: 'Don Agapito se lo ha contado: empiezas con 10 menos de Cara.',
      },
    },

    mesa: {
      salir: 'SALIR',
      salirAyuda: 'Salir a la portada. Se guarda al final de cada mano.',
      portada: 'PORTADA',
    },

    bolsa: {
      boton: 'BOLSA',
      titulo: 'Tu bolsa',
      cerrar: 'Cerrar',
      sena: 'SEÑA',
      usar: 'USAR',
      senaDe: (nombre: string, quedan: number, total: number) => `${nombre} · seña ${quedan} de ${total}`,
      vacia: 'No llevas nada que usar. En la taberna venden bebidas y jugarretas.',
      puesto: 'siempre puesto',
    },

    /** Lo que se cuenta en el acta al usar algo de la bolsa. */
    narra: {
      orujo: 'Te has tomado un orujo.',
      chato: (rival: string) => `${rival} se va de la lengua: canta su mano`,
      conversacion: (rival: string) => `Le das conversación a ${rival}: esta mano no tirará órdago ni subirá`,
      apuntes: 'Abres los Apuntes de Chema: el próximo tic te lo explican.',
      garrota: (rival: string, gesto: string, lleva: string) => `¡Garrotazo en el suelo! Del susto, ${rival} ${gesto}: ${lleva}.`,
      garrotaNada: (rival: string) => `¡Garrotazo en el suelo! ${rival} da un respingo, pero no hace ninguna seña: no lleva nada que señalar.`,
      baraja: (carta: string) => `La Baraja del concurso: te quedas ${carta}.`,
      teCala: (rival: string) => `${rival} te ha calado: desde ahora se te nota el pulso.`,
      sabido: (rival: string, faroles: number) => `${rival} ya sabe que te han pillado ${faroles} ${faroles === 1 ? 'farol' : 'faroles'} en esta casa.`,
      lazarillo: (rival: string, carta: string) => `El Lazarillo te enseña una carta de ${rival}: ${carta}.`,
      recaudadora: 'La Recaudadora apunta: si ganas el próximo órdago, cobras el triple.',
      medalla: 'La Medalla de la Virgen te salva: este farol no te baja la Cara.',
      explicado: (significado: string) => `Los Apuntes dicen: ${significado}`,
      copaAnis: 'Una copa de anís: esta mano ganas los empates.',
      cafePuchero: 'Un café de puchero: esta mano tienes una ronda más de mus.',
      invitarRonda: (rival: string) => `Invitas a ${rival} a una ronda: no querrá tu próximo envite`,
      pelota: (rival: string) => `Le haces la pelota a ${rival}: dos manos queriéndote más los envites`,
      tahur: (sale: string, entra: string) => `El Tahúr te cambia ${sale} por ${entra}. Nadie se ha dado cuenta.`,
      tahurPillado: (rival: string, piedras: number) => `¡${rival} te ha pillado el cambio! Mano anulada: se lleva ${piedras} piedras.`,
      jubilado: (rival: string, tieneJuego: boolean) => `El Jubilado: «${rival} ${tieneJuego ? 'lleva juego' : 'no lleva juego'}. Ya me lo sé.»`,
      moza: (rival: string, estaMano: boolean) => `La Moza distrae a ${rival}: ${estaMano ? 'esta mano' : 'la próxima mano'} no hará tics, pero tampoco te leerá`,
      monaguillo: 'El Monaguillo pide que se reparta otra vez.',
      veterano: (rival: string) => `El Veterano: «¡Tres a la Grande, y sin rechistar!». ${rival} no lo puede rechazar`,
      afilador: (alLance: string) => `El Afilador cambia el lance: el órdago se juega ${alLance}.`,
      maruja: (rival: string) => `La Maruja le cuenta un chisme a ${rival}: se olvida de los faroles que te ha pillado`,
      militar: (rival: string) => `El Militar: «¡Alto ahí!». ${rival} no podrá subir ni tirar órdago esta mano`,
      militarPilla: (rival: string, piedras: number) => `El Militar ha visto a ${rival} cambiar una carta. Mano anulada: te llevas ${piedras} piedras.`,
      dulzainero: (estaMano: boolean) => `El Dulzainero se arranca con una jota: ${estaMano ? 'esta mano' : 'la próxima mano'} los tics del rival saldrán siempre que tengan motivo`,
      /** La Maruja, al empezar el duelo. */
      chisme: (rival: string, gesto: string, significado: string) => `La Maruja te cuenta: «Cuando ${rival} ${gesto}, ${significado}». Te lo apunta en la Libreta.`,
      chismeNada: (rival: string) => `La Maruja: «De ${rival} ya sabes tú más que yo».`,
      /** El Monaguillo ve que el rival va a farolear. */
      sombra: (rival: string) => `El Monaguillo ve que a ${rival} se le oscurece la cara: ¿va de farol?`,
    },
    /** La seña del Tahúr: hay que elegir la carta; la del Afilador: el lance. */
    tahurElige: 'El Tahúr: toca la carta que cambias por un rey',
    afilador: {
      titulo: '¡TE LO HA QUERIDO!',
      texto: (alLance: string) => `El Afilador: «Lo has echado ${alLance}. ¿A qué lance lo jugamos?»`,
      igual: (alLance: string) => `ASÍ, ${alLance.toUpperCase()}`,
      cambiar: (alLance: string) => alLance.toUpperCase(),
      juegoOPunto: 'al Juego (o al Punto)',
    },
    sombra: '¿FAROL?',

    finDuelo: 'SEGUIR',

    resultado: {
      gana: (rival: string) => `¡HAS GANADO A ${rival.toUpperCase()}!`,
      pierde: (rival: string) => `${rival.toUpperCase()} TE HA GANADO`,
      tanteo: (tu: number, el: number) => `${tu} a ${el}`,
      cobras: 'Lo que cobras',
      lineas: {
        duelo: (nivel: number) => `Duelo ganado (nivel ${nivel})`,
        consolacion: 'Duelo perdido: consolación',
        envites: (n: number) => `Envites aceptados y ganados · ${n}`,
        faroles: (n: number) => (n === 1 ? 'Un farol que coló' : `Faroles que colaron · ${n}`),
        ordagos: (n: number) => (n === 1 ? 'Órdago ganado' : `Órdagos ganados · ${n}`),
        triple: 'Órdago al triple (la Recaudadora)',
        recaudadora: 'La Recaudadora',
        forastero: (ganada: boolean) => (ganada ? 'Apuesta del forastero: ganada' : 'Apuesta del forastero: perdida'),
        hucha: 'La Hucha de barro',
      },
      total: 'Total',
      totalReales: (n: number) => `+${n} ${n === 1 ? 'real' : 'reales'}`,
      reales: 'Reales',
      honra: 'Honra',
      cara: 'Tu Cara',
      pierdeHonra: 'Pierdes 1 de Honra',
      ganaHonra: 'Recuperas 1 de Honra',
      libreta: 'Apuntado en la Libreta',
      aviso: 'Corre la voz',
      ahora: '¿Y ahora, adónde?',
      ahoraArena: (arena: string) => `Te espera ${arena}. ¿Adónde vas antes?`,
      paradas: {
        taberna: { nombre: 'La taberna', texto: 'Comprar bebidas, jugarretas, amuletos o un compañero' },
        plaza: { nombre: 'La plaza', texto: 'Algo pasa: una apuesta, un timador… o una monja' },
        era: { nombre: 'La era', texto: 'Descansas: +20 de Cara' },
      },
      despues: (rival: string, nivel: number) => `Después: ${rival} · nivel ${nivel} de 4`,
      otraVez: (rival: string) => `Después: otra vez ${rival}`,
      premio: 'ELEGIR PREMIO',
      sinHonra: 'VER CÓMO HA IDO',
    },

    taberna: {
      titulo: 'LA TABERNA',
      frase: '«¿Qué va a ser, forastero? Aquí se fía… pero poco.»',
      tabernera: 'TABERNERA',
      deUnUso: 'De un uso · bebidas y jugarretas',
      gira: 'Para toda la gira · amuletos y compañeros',
      comprar: (precio: number) => `COMPRAR · ${precio} r.`,
      vender: (precio: number) => `VENDER · ${precio} r.`,
      otraRonda: (precio: number) => `OTRA RONDA · ${precio} r.`,
      salir: 'SALIR',
      bolsa: 'Tu bolsa',
      huecos: { unUso: 'De un uso', amuletos: 'Amuletos', baraja: 'Baraja', companero: 'Compañero' },
      vendida: 'VENDIDO',
      sinDinero: 'No te llega',
      sinHueco: 'No te cabe: vende algo antes',
      toca: 'Toca algo de las baldas para ver qué hace, o algo de tu bolsa para venderlo.',
      companero: 'COMPAÑERO',
      cambiaCompanero: (viejo: string, devuelve: number) => `${viejo} se despide y te deja ${devuelve} r.`,
      tuyo: 'Lo llevas tú',
    },

    plaza: {
      titulo: 'LA PLAZA',
      seguir: 'SEGUIR',
      no: 'NO, GRACIAS',
      /** Lo que pone en el dibujo provisional de cada suceso. */
      marca: { forastero: 'FORASTERO', fiesta: 'FIESTA', timador: 'TIMADOR', monja: 'MONJA', calle: 'VECINO' },
      forastero: {
        titulo: 'Un forastero apuesta contigo',
        texto: (apuesta: number, premio: number) =>
          `Se juega ${apuesta} reales a que no ganas el próximo duelo sin perder ni un lance de Grande. Si lo consigues, cobras ${premio}.`,
        aceptar: (apuesta: number) => `APUESTO · ${apuesta} r.`,
        sinDinero: 'No llevas reales para apostar.',
        aceptada: 'Hecho. Se verá en el próximo duelo.',
        rechazada: 'El forastero se encoge de hombros y se va.',
      },
      fiesta: {
        titulo: '¡Fiesta patronal!',
        texto: (piedras: number) => `En el próximo duelo los dos empezáis con ${piedras} piedras. Duelo más corto y más loco.`,
        aceptar: 'A LA FIESTA',
        hecho: 'Que suene la charanga.',
      },
      timador: {
        titulo: 'Un timador',
        texto: (objeto: string, precio: number) => `Te ofrece ${objeto} a mitad de precio: ${precio} reales. Jura que es auténtico.`,
        aceptar: (precio: number) => `COMPRAR · ${precio} r.`,
        no: 'NO ME FÍO',
        falso: (objeto: string) => `¡Era falso! ${objeto} se rompe en cuanto te lo da.`,
        bueno: (objeto: string) => `Pues era de verdad: ${objeto} a tu bolsa.`,
        rechazado: 'El timador busca a otro.',
        sinHueco: 'No te cabe: llevas los dos huecos de amuletos llenos.',
        sinDinero: 'No te llega.',
      },
      monja: {
        titulo: 'Una monja te bendice',
        texto: 'Te para en la plaza, te bendice y te desea suerte.',
        aceptar: 'AMÉN',
        hecho: 'Ganas 1 de Honra.',
      },
      calle: {
        titulo: 'Una partida en la calle',
        texto: (premio: number) => `Un vecino te reta a una mano, en un banco de la plaza. Si se la ganas, ${premio} reales; si la pierdes, no pasa nada.`,
        aceptar: 'UNA MANO',
        no: 'AHORA NO',
        ganada: (premio: number) => `Se la has ganado: ${premio} reales a tu bolsillo.`,
        perdida: 'Te la ha ganado. Te da una palmada en la espalda y se va.',
        rechazada: 'El vecino se encoge de hombros y busca a otro.',
      },
    },

    era: {
      titulo: 'LA ERA',
      texto: 'Te tumbas en la paja un rato y se te pasan los nervios.',
      cara: (antes: number, despues: number) => `Tu Cara: ${antes} → ${despues}`,
      seguir: 'SEGUIR',
    },

    premio: {
      titulo: (jefe: string) => `¡HAS GANADO A ${jefe.toUpperCase()}!`,
      elige: 'Elige tu premio',
      companero: 'Un compañero nuevo',
      cambia: (viejo: string, devuelve: number) => `${viejo} se despide y te deja ${devuelve} r.`,
      raro: 'Su objeto raro',
      honra: '+1 de Honra',
      honraTexto: 'Recuperas una vida.',
      honraLlena: 'Ya tienes toda la Honra.',
      sinHueco: 'No te cabe: llevas los dos huecos de amuletos llenos.',
      yaLoTienes: 'Ya lo llevas.',
      elegir: 'ELEGIR',
    },

    fin: {
      victoria: (arena: string) => `¡HAS SUPERADO ${arena.toUpperCase()}!`,
      victoriaTexto: (siguiente: string) => `${siguiente} abre en la próxima versión. De momento, la gira acaba aquí.`,
      derrota: 'TE HAS QUEDADO SIN HONRA',
      derrotaTexto: 'La gira se acaba. Vuelves al principio desde cero; lo que has apuntado en la Libreta se queda.',
      duelos: (ganados: number, jugados: number) => `Duelos ganados: ${ganados} de ${jugados}`,
      reales: (n: number) => `Reales ganados: ${n}`,
      otra: 'OTRA GIRA',
      portada: 'PORTADA',
    },
  },

  rivales: RIVALES,
} as const;

const LETRAS = [
  'cero', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez',
  'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte',
];

/** Número en letras para lo que se dice en la mesa: «envido dos», «cinco más». */
export function letras(n: number): string {
  return LETRAS[n] ?? String(n);
}

export function nombreCarta(carta: Carta): string {
  return `${ES.numeros[carta.numero]} de ${ES.palos[carta.palo]}`;
}

/** Forma corta para registros: «Ro» es el rey de oros y «3e» el tres de espadas. */
export function cartaCorta(carta: Carta): string {
  const figura: Partial<Record<Numero, string>> = { 1: 'A', 10: 'S', 11: 'C', 12: 'R' };
  const palo: Record<Palo, string> = { oros: 'o', copas: 'c', espadas: 'e', bastos: 'b' };
  return `${figura[carta.numero] ?? carta.numero}${palo[carta.palo]}`;
}
