import type { Etat, Machine } from '../sim/types'
import type { useGlisser } from './glisser'
import { majuscule } from './format'
import { cadences } from './recette'

export const NOM_COURT: Record<Machine['type'], string> = {
  lait: 'Lait', sucre: 'Sucre', arome: 'Arôme', pasteurisateur: 'Pasteuri\u00adsateur', cuve: 'Cuve', turbine: 'Turbine', froid: 'Froid', vitrine: 'Vitrine', regulateur: 'Régula\u00adteur',
}

type Poignee = ReturnType<ReturnType<typeof useGlisser>['poignee']>

export function Brique({ etat, m, poignee }: { etat: Etat; m: Machine; poignee: Poignee }) {
  const souci = m.panne > 0 || m.alerte
  return (
    <button className={`brique b-${m.type}${souci ? ' souci' : ''}`} {...poignee}>
      <b>{m.type === 'arome' ? majuscule(m.recette) : NOM_COURT[m.type]}</b>
      <small>{m.panne > 0 ? 'En panne' : m.alerte ? 'À entretenir !' : m.type === 'vitrine' ? 'en stock' : m.type === 'regulateur' ? 'à régler' : cadences(etat, m.type).sort}</small>
      {m.type !== 'vitrine' && m.type !== 'regulateur' && <i style={{ width: `${Math.round(m.rendement * 100)}%` }} />}
    </button>
  )
}
