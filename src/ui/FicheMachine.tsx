import { useChantier } from '../etat/chantier'
import { useMagasin, usePartie } from '../etat/magasin'
import { NOM_MACHINE } from '../etat/noms'
import { connus } from '../sim/camion'
import { LOCAL } from '../sim/donnees'
import { duree, entretenir } from '../sim/local'
import { peutProduire, type Partie } from '../sim/partie'
import type { Machine } from '../sim/types'
import { euros, majuscule } from './format'

function etatMachine(m: Machine): string {
  if (m.panne > 0) return `En panne encore ${m.panne} min.`
  if (m.type === 'vitrine') return 'Les bacs qui arrivent ici sont prêts à vendre.'
  if (m.enCours) return `${majuscule(m.enCours.parfum)}, encore ${m.reste} min.`
  if (m.sortie) return 'A fini, mais aucun tapis libre à côté pour poser le lot.'
  return 'Attend du travail.'
}

export function FicheMachine() {
  const id = useChantier(s => s.machine)
  const { etat, local } = usePartie()
  const agir = useMagasin(s => s.agir)
  const m = local.machines.find(x => x.id === id)
  if (!m) return null
  const surMachine = (f: (p: Partie, x: Machine) => boolean | void) =>
    agir(p => { const x = p.local.machines.find(y => y.id === id); return x ? f(p, x) : false })
  return (
    <div className="page fiche" role="dialog" aria-label={NOM_MACHINE[m.type]}>
      <h2>{NOM_MACHINE[m.type]}</h2>
      <p>{etatMachine(m)}</p>
      {m.enCours && <progress max={duree(etat, m.type)} value={duree(etat, m.type) - m.reste} />}
      {m.type === 'pasteurisateur' && (
        <>
          <h3>Parfum des prochains lots</h3>
          <div className="choix">
            {connus(etat).map(p => (
              <button key={p} className="secondaire" aria-pressed={m.recette === p} disabled={!peutProduire(etat, p)} onClick={() => surMachine((_, x) => { x.recette = p })}>
                {majuscule(p)}<small>{peutProduire(etat, p) ? `${euros(LOCAL.coutRecette[p])} le lot` : 'page tachée'}</small>
              </button>
            ))}
          </div>
        </>
      )}
      {m.alerte && (
        <>
          <p>Elle fait un bruit bizarre. Sans entretien avant ce soir, elle sera en panne demain matin.</p>
          <button className="secondaire" disabled={etat.argent < LOCAL.prixEntretien} onClick={() => surMachine((p, x) => entretenir(p.etat, x))}>
            Entretenir ({euros(LOCAL.prixEntretien)})
          </button>
        </>
      )}
      <button className="principal" onClick={() => useChantier.setState({ machine: null })}>Fermer</button>
    </div>
  )
}
