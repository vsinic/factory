import { CHAINE } from '../sim/analyse'
import { maximum, peutAjouter } from '../sim/briques'
import { MACHINES } from '../sim/donnees'
import { nombreDe } from '../sim/local'
import type { Etat, Local, TypeMachine } from '../sim/types'
import { NOM_COURT } from './Brique'
import { euros } from './format'
import type { useGlisser } from './glisser'

type Poignee = ReturnType<typeof useGlisser>['poignee']

/** La boîte à briques : on en tire une vers la chaîne, on y ramène celles qu'on range. */
export function Boite({ etat, local, poignee, ranger }: { etat: Etat; local: Local; poignee: Poignee; ranger: boolean }) {
  const detail = (t: TypeMachine) => {
    if (nombreDe(local, t) >= maximum(etat, t)) return 'complet'
    return (local.reserve[t] ?? 0) > 0 ? `${local.reserve[t]} en réserve` : euros(MACHINES[t].prix)
  }
  return (
    <div className={`boite${ranger ? ' accueille' : ''}`}>
      {ranger && <p>Lâche ici pour la ranger</p>}
      {[...CHAINE, 'regulateur' as const].map(t => (
        <button key={t} className={`brique b-${t}`} disabled={!peutAjouter(etat, local, t)} {...poignee({ type: t })}>
          <b>{NOM_COURT[t]}</b><small>{detail(t)}</small>
        </button>
      ))}
    </div>
  )
}
