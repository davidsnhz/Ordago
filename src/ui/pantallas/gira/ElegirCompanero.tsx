import { useState } from 'react';
import { COMPANEROS, ORDEN_COMPANEROS, type IdCompanero } from '../../../datos/companeros';
import { ES } from '../../../textos/es';
import { BotonApuesta, clases } from '../../componentes/piezas';
import { nombreCorto } from './Piezas';

const E = ES.gira.elegir;

/**
 * Al empezar la gira: con quién vas. Arriba los que tienes, para elegir; abajo los que faltan,
 * con lo que hay que hacer para conseguirlos. La lista se desliza si no cabe.
 */
export function ElegirCompanero({ disponibles, onElegir }: { disponibles: readonly IdCompanero[]; onElegir: (id: IdCompanero) => void }) {
  const [elegido, setElegido] = useState<IdCompanero>(disponibles[0] ?? 'lazarillo');
  const cerrados = ORDEN_COMPANEROS.filter((id) => !disponibles.includes(id));
  return (
    <div className="pantalla">
      <div className="elegir__cabecera">
        <h2 className="pantalla__titulo">{E.titulo}</h2>
        <p className="pantalla__nota">{E.nota}</p>
      </div>
      <div className="elegir__desliza">
        <div className="elegir__lista" role="radiogroup" aria-label={E.titulo}>
          {disponibles.map((id) => {
            const t = ES.companeros[id];
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={elegido === id}
                className={clases('compa-carta', elegido === id && 'compa-carta--elegida')}
                onClick={() => setElegido(id)}
              >
                <span className="marcador">{nombreCorto(t.nombre)}</span>
                <span>
                  <span className="compa-carta__nombre">{t.nombre}</span>
                  <span className="compa-carta__que">{E.siempre}</span>
                  <span className="compa-carta__txt">{t.pasiva}</span>
                  <span className="compa-carta__que">{E.sena(COMPANEROS[id].senas)}</span>
                  <span className="compa-carta__txt">{t.sena}</span>
                </span>
              </button>
            );
          })}
        </div>
        <div className="panel cerrados">
          <div className="rotulo">{cerrados.length > 0 ? E.porDesbloquear(cerrados.length) : E.todos}</div>
          <ul className="cerrados__lista">
            {cerrados.map((id) => (
              <li key={id} className="cerrados__uno">
                <span className="cerrados__interrogacion" aria-hidden="true">
                  ?
                </span>
                <span>
                  <b className="cerrados__nombre">{ES.companeros[id].nombre}</b>
                  <span className="cerrados__como">{ES.companeros[id].desbloqueo}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="pantalla__abajo">
        <BotonApuesta variante="gualda" onClick={() => onElegir(elegido)}>
          {E.empezar}
        </BotonApuesta>
      </div>
    </div>
  );
}
