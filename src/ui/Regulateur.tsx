import { useMagasin, usePartie } from '../etat/magasin'
import { connus } from '../sim/camion'
import { LIMITE_MAX, enCircuit, reglerLimite } from '../sim/regulateur'
import { majuscule } from './format'

/** Un maximum de boules par parfum. */
export function Regulateur() {
  const { etat, local } = usePartie()
  const agir = useMagasin(s => s.agir)
  return (
    <div className="limites">
      {connus(etat).map(p => {
        const limite = local.limites?.[p]
        return (
          <div className="ligne" key={p}>
            <span><i className={`rond ${p}`} /><b>{majuscule(p)}</b><small>{etat.stock[p]} en stock, {enCircuit(etat, local, p) - etat.stock[p]} en route</small></span>
            <span className="reglage">
              <button className="secondaire" aria-label={`Moins de ${p}`} disabled={limite === 0} onClick={() => agir(x => reglerLimite(x.local, p, -1))}>−</button>
              <b>{limite === undefined ? 'Libre' : `max ${limite}`}</b>
              <button className="secondaire" aria-label={`Plus de ${p}`} disabled={limite === undefined} onClick={() => agir(x => reglerLimite(x.local, p, 1))}>+</button>
            </span>
          </div>
        )
      })}
      <p className="note">Touche − pour fixer un maximum. Au-delà de {LIMITE_MAX}, le parfum redevient libre. L’arôme s’arrête quand le stock et ce qui est en route l’atteignent.</p>
    </div>
  )
}
