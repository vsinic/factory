import { useMagasin, usePartie } from '../etat/magasin'
import { capacite, prixBac } from '../sim/bonus'
import { acheterBac, connus, remplir, stockTotal } from '../sim/camion'
import { REGLES } from '../sim/donnees'
import { euros, majuscule } from './format'

export function Stock() {
  const { etat } = usePartie()
  const agir = useMagasin(s => s.agir)
  const prix = prixBac(etat)
  const plein = stockTotal(etat) + REGLES.boulesParBac > capacite(etat)
  const impossible = plein || etat.argent < prix
  return (
    <section>
      <div className="ligne">
        <h3>Stock <small>{stockTotal(etat)} / {capacite(etat)} boules</small></h3>
        <button className="secondaire" disabled={impossible} onClick={() => agir(p => remplir(p.etat))}>Tout remplir</button>
      </div>
      <div className="bacs">
        {connus(etat).map(p => (
          <button key={p} className={`bac ${etat.stock[p] === 0 ? 'vide' : ''}`} disabled={impossible} onClick={() => agir(x => acheterBac(x.etat, p))}>
            <span><i className={`rond ${p}`} />{majuscule(p)}</span><b>{etat.stock[p]}</b>
            <small>+ {REGLES.boulesParBac} pour {euros(prix)}</small>
          </button>
        ))}
      </div>
      {plein ? <p className="note">Plus de place pour un bac.</p> : impossible && <p className="note">Pas assez d’argent pour un bac.</p>}
    </section>
  )
}
