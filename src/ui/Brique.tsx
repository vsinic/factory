import { useFiche } from '../etat/fiche'
import type { Etat, Machine } from '../sim/types'
import { cadences } from './recette'
import { majuscule } from './format'

const COURT: Record<Machine['type'], string> = {
  lait: 'Lait', sucre: 'Sucre', arome: 'Arôme', pasteurisateur: 'Pasteuri\u00adsateur', cuve: 'Cuve', turbine: 'Turbine', froid: 'Froid', vitrine: 'Vitrine',
}
export const NOM_COURT = COURT

export function Brique({ etat, m }: { etat: Etat; m: Machine }) {
  const souci = m.panne > 0 || m.alerte
  return (
    <button className={`brique b-${m.type}${souci ? ' souci' : ''}`} onClick={() => useFiche.setState({ machine: m.id })}>
      <b>{m.type === 'arome' ? majuscule(m.recette) : COURT[m.type]}</b>
      <small>{m.panne > 0 ? 'En panne' : m.alerte ? 'À entretenir !' : m.type === 'vitrine' ? 'en stock' : cadences(etat, m.type).sort}</small>
      {m.type !== 'vitrine' && <i style={{ width: `${Math.round(m.rendement * 100)}%` }} />}
    </button>
  )
}
