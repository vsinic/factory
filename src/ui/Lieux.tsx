import { useMagasin, usePartie } from '../etat/magasin'
import { NOM_LIEU } from '../etat/noms'
import { LOYER, REGLES } from '../sim/donnees'
import type { Lieu } from '../sim/types'
import { euros } from './format'

const LIEUX: Lieu[] = ['plage', 'lac', 'marche']

/** Choix de l'emplacement de la camionnette. Une fois le local acheté, elle peut aussi rester au garage. */
export function Lieux() {
  const { etat } = usePartie()
  const agir = useMagasin(s => s.agir)
  const tournee = etat.chapitre === 2
  const choisi = tournee ? etat.tournee.lieu : etat.lieu
  const choisir = (l: Lieu | null) => agir(({ etat: e }) => {
    if (tournee) e.tournee.lieu = l
    else if (l) e.lieu = l
  })
  return (
    <section>
      <h3>{tournee ? 'La camionnette en tournée' : 'Où aller ?'}</h3>
      {tournee && <p className="note">Elle vend en même temps que la boutique, avec le même stock.</p>}
      <div className="choix">
        {LIEUX.map(l => (
          <button key={l} className="secondaire" aria-pressed={choisi === l} onClick={() => choisir(l)}>
            {NOM_LIEU[l]}<small>{euros(LOYER[l] + (tournee ? REGLES.salaireConducteur : 0))}{l === 'marche' && ', ferme à 13 h'}</small>
          </button>
        ))}
        {tournee && <button className="secondaire" aria-pressed={choisi === null} onClick={() => choisir(null)}>Garage<small>gratuit</small></button>}
      </div>
    </section>
  )
}
