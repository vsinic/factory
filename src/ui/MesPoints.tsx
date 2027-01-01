import { useMagasin, usePartie } from '../etat/magasin'
import { NOM_LIEU } from '../etat/noms'
import { modele, placerPoint } from '../sim/points'
import type { Lieu } from '../sim/types'
import { coutPoint } from '../sim/tournee'
import { euros } from './format'

const LIEUX: Lieu[] = ['plage', 'lac', 'marche']

/** Où vont les camionnettes achetées, et quelles boutiques ouvrent. */
export function MesPoints() {
  const { etat } = usePartie()
  const agir = useMagasin(s => s.agir)
  return etat.points.map(p => {
    const m = modele(p.id)
    const choix: [Lieu | null, string][] = m.type === 'camion'
      ? [...LIEUX.map(l => [l, NOM_LIEU[l]] as [Lieu, string]), [null, 'Garage']]
      : [['boutique', 'Ouverte'], [null, 'Fermée']]
    return (
      <section key={p.id}>
        <h3>{m.nom}<small className="sous">{p.lieu ? `${euros(coutPoint(p))} aujourd’hui` : 'gratuit'}</small></h3>
        <div className="choix">
          {choix.map(([lieu, nom]) => (
            <button key={nom} className="secondaire" aria-pressed={p.lieu === lieu} onClick={() => agir(x => placerPoint(x.etat, p.id, lieu))}>{nom}</button>
          ))}
        </div>
      </section>
    )
  })
}
