import { useMagasin, usePartie } from '../etat/magasin'
import { niveau } from '../sim/bonus'
import { AMELIORATIONS } from '../sim/donnees'
import { ameliorer, prixAmelioration } from '../sim/gestion'
import { Agrandir } from './Agrandir'
import { euros } from './format'

export function Atelier() {
  const { etat } = usePartie()
  const agir = useMagasin(s => s.agir)
  return (
    <>
      <h2>L’atelier</h2>
      {etat.chapitre === 2 && <Agrandir />}
      {([['labo', 'Ton labo'], ['stand', 'Ton point de vente'], ['carte', 'Ta carte']] as const).filter(([g]) => g !== 'labo' || etat.chapitre === 2).map(([groupe, titre]) => (
        <section key={groupe} className="liste">
          <h3>{titre}</h3>
          {AMELIORATIONS.filter(a => a.groupe === groupe).map(a => {
            const prix = prixAmelioration(etat, a.id)
            const n = niveau(etat, a.id)
            return (
              <div className="achat" key={a.id}>
                <div>
                  <b>{a.nom}</b>
                  {a.prix.length > 1 && <span className="niveaux" aria-label={`Niveau ${n} sur ${a.prix.length}`}>{a.prix.map((_, i) => <i key={i} className={i < n ? 'plein' : ''} />)}</span>}
                  <small>{a.effet}</small>
                </div>
                <button className="secondaire" disabled={prix === null || etat.argent < prix} onClick={() => agir(p => ameliorer(p.etat, a.id))}>
                  {prix === null ? 'Fait' : euros(prix)}
                </button>
              </div>
            )
          })}
        </section>
      ))}
    </>
  )
}
