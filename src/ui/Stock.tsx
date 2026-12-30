import { useMagasin, usePartie } from '../etat/magasin'
import { acheterBac, stockTotal } from '../sim/camion'
import { PARFUMS, REGLES } from '../sim/donnees'
import { euros, majuscule } from './format'

export function Stock() {
  const { etat } = usePartie()
  const agir = useMagasin(s => s.agir)
  const max = REGLES.capaciteStock[etat.chapitre]
  const plein = stockTotal(etat) + REGLES.boulesParBac > max
  const pauvre = etat.argent < REGLES.prixBac
  return (
    <section>
      <h3>Stock <small>{stockTotal(etat)} / {max} boules</small></h3>
      {PARFUMS.map(p => (
        <div className="ligne" key={p}>
          <span><i className={`rond ${p}`} />{majuscule(p)} : <b>{etat.stock[p]}</b></span>
          <button className="secondaire" disabled={plein || pauvre} onClick={() => agir(x => acheterBac(x.etat, p))}>
            + 1 bac ({euros(REGLES.prixBac)})
          </button>
        </div>
      ))}
      {plein ? <p className="note">Plus de place pour un bac.</p> : pauvre && <p className="note">Pas assez d’argent pour un bac.</p>}
    </section>
  )
}
