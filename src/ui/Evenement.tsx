import { EVENEMENTS } from '../sim/donnees'
import type { IdEvenement } from '../sim/types'

export function Evenement({ id, quand }: { id: IdEvenement | null; quand: string }) {
  const v = EVENEMENTS.find(x => x.id === id)
  return v ? <p className="evenement"><b>{quand} : {v.nom}.</b> {v.texte}</p> : null
}
