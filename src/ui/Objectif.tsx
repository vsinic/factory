import { usePartie } from '../etat/magasin'
import { REGLES } from '../sim/donnees'
import { avancement } from '../sim/quotidien'
import type { Objectif as Type } from '../sim/types'
import { euros } from './format'

const phrase = (o: Type): string => ({
  servir: `Servir ${o.cible} clients`,
  recette: `Faire ${euros(o.cible)} de recette`,
  parfum: `Vendre ${o.cible} boules de ${o.parfum}`,
  perdus: `Perdre ${o.cible} clients au plus`,
}[o.type])

export function Objectif() {
  const { etat } = usePartie()
  const o = etat.objectif
  if (!o) return null
  const fait = avancement(etat)
  const valeur = o.type === 'recette' ? euros(fait) : fait
  const reste = REGLES.objectifsParEtoile - (etat.objectifsReussis % REGLES.objectifsParEtoile)
  return (
    <section className="objectif">
      <div className="ligne">
        <b>{phrase(o)}</b>
        <span>{etat.phase === 'soir' ? (o.reussi ? 'Réussi' : 'Raté') : etat.phase === 'journee' ? valeur : `+ ${euros(o.prime)}`}</span>
      </div>
      {etat.phase !== 'matin' && <progress value={Math.min(fait, o.cible)} max={o.cible} />}
      {etat.phase === 'matin' && <small>Objectif du jour. {reste === 1 ? 'Réussis-le pour gagner une étoile.' : 'Deux réussis donnent une étoile.'}</small>}
      {etat.phase === 'soir' && o.reussi && <small>+ {euros(o.prime)}{etat.objectifsReussis % REGLES.objectifsParEtoile === 0 ? ' et une étoile ★' : ', encore un pour une étoile'}</small>}
    </section>
  )
}
