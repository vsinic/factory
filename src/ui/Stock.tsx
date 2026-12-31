import { useMagasin, usePartie } from '../etat/magasin'
import { capacite, prixBac } from '../sim/bonus'
import { acheterBac, basculerParfum, carte, connus, remplir, stockTotal } from '../sim/camion'
import { REGLES } from '../sim/donnees'
import { euros, majuscule } from './format'

export function Stock() {
  const { etat } = usePartie()
  const agir = useMagasin(s => s.agir)
  const plein = stockTotal(etat) + REGLES.boulesParBac > capacite(etat)
  const tropCher = etat.argent < Math.min(...carte(etat).map(p => prixBac(etat, p)))
  const impossible = plein || tropCher
  return (
    <section>
      <div className="ligne">
        <h3>Stock <small>{stockTotal(etat)} / {capacite(etat)} boules</small></h3>
        <button className="secondaire" disabled={impossible} onClick={() => agir(p => remplir(p.etat))}>Tout remplir</button>
      </div>
      <div className="bacs">
        {connus(etat).map(p => {
          const coupe = etat.parfumsCoupes.includes(p)
          const prix = prixBac(etat, p)
          return (
            <button key={p} className={`bac ${etat.stock[p] === 0 && !coupe ? 'vide' : ''} ${coupe ? 'coupe' : ''}`} disabled={coupe || plein || etat.argent < prix} onClick={() => agir(x => acheterBac(x.etat, p))}>
              <span><i className={`rond ${p}`} />{majuscule(p)}</span><b>{etat.stock[p]}</b>
              <small>{coupe ? 'Retiré de la carte' : `+ ${REGLES.boulesParBac} pour ${euros(prix)}`}</small>
            </button>
          )
        })}
      </div>
      <h4>Ta carte</h4>
      <p className="note">Touche un parfum pour le retirer ou le remettre. Moins de choix attire un peu moins de monde.</p>
      <div className="choix parfums">
        {connus(etat).map(p => (
          <button key={p} className="secondaire" aria-pressed={!etat.parfumsCoupes.includes(p)} onClick={() => agir(x => basculerParfum(x.etat, p))}>
            {majuscule(p)}
          </button>
        ))}
      </div>
      {plein ? <p className="note">Plus de place pour un bac.</p> : impossible && <p className="note">Pas assez d’argent pour un bac.</p>}
    </section>
  )
}
