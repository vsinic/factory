import { useMagasin, usePartie } from '../etat/magasin'
import { COMPETENCES } from '../sim/donnees'
import { acheterCompetence } from '../sim/partie'

const BRANCHES = [['vente', 'Vente'], ['labo', 'Labo'], ['carnet', 'Carnet']] as const

export function Arbre() {
  const { etat } = usePartie()
  const agir = useMagasin(s => s.agir)
  return (
    <div className="arbre">
      {BRANCHES.map(([cle, nom]) => (
        <section key={cle}>
          <h3>{nom}{etat.chapitre === 1 && cle !== 'vente' && <small className="sous">Servira au petit local</small>}</h3>
          {COMPETENCES.filter(c => c.id.startsWith(cle)).map(c => {
            const acquise = etat.competences.includes(c.id)
            const ouverte = !c.requiert || etat.competences.includes(c.requiert)
            return (
              <button
                key={c.id} className={`competence ${acquise ? 'acquise' : ''}`}
                disabled={acquise || !ouverte || etat.etoiles < c.cout}
                onClick={() => agir(p => acheterCompetence(p.etat, c.id))}
              >
                <b>{c.nom}</b><small>{c.effet}</small><span>{acquise ? 'Acquise' : `${c.cout} ★`}</span>
              </button>
            )
          })}
        </section>
      ))}
    </div>
  )
}
