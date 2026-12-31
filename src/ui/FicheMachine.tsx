import { useChantier } from '../etat/chantier'
import { useMagasin, usePartie } from '../etat/magasin'
import { NOM_MACHINE, NOM_PRODUIT } from '../etat/noms'
import { connus } from '../sim/camion'
import { LOCAL, MACHINES } from '../sim/donnees'
import { duree } from '../sim/local'
import { departs } from '../sim/transport'
import { entretenir } from '../sim/pannes'
import { peutProduire, type Partie } from '../sim/partie'
import type { Machine, Stade } from '../sim/types'
import { euros, majuscule } from './format'
import { cadences, recette } from './recette'

function etatMachine(m: Machine, relie: boolean): string {
  if (m.sortie.length && !m.enCours) return relie ? 'En pause, tout va bien : son tapis est plein, la suite a assez d’avance.' : 'Aucun tapis ne part d’elle : relie-la.'
  if (m.panne > 0) return `En panne encore ${m.panne} min.`
  if (m.type === 'vitrine') return 'Les bacs qui arrivent ici sont prêts à vendre.'
  if (m.enCours) return `En train de fabriquer, encore ${m.reste} min.`
  return 'Attend ses ingrédients.'
}

export function FicheMachine() {
  const id = useChantier(s => s.machine)
  const { etat, local } = usePartie()
  const agir = useMagasin(s => s.agir)
  const m = local.machines.find(x => x.id === id)
  if (!m) return null
  const surMachine = (f: (p: Partie, x: Machine) => boolean | void) =>
    agir(p => { const x = p.local.machines.find(y => y.id === id); return x ? f(p, x) : false })
  const c = cadences(etat, m.type)
  const attente = (Object.keys(MACHINES[m.type].entrees) as Stade[]).map(s => `${m.entrees[s] ?? 0} ${NOM_PRODUIT[s]}`).join(', ')
  return (
    <div className="page fiche" role="dialog" aria-label={NOM_MACHINE[m.type]}>
      <h2>{NOM_MACHINE[m.type]}</h2>
      <p><b>{recette(etat, m.type)}</b></p>
      {m.type === 'arome' && <p className="note">Coût : {euros(LOCAL.prixArome[m.recette])} par arôme de {m.recette}.</p>}
      {c.entre && <p className="note">Entre : {c.entre}</p>}
      {c.sort && <p className="note">Sort : {c.sort}. Rendement : {Math.round(m.rendement * 100)} %</p>}
      <p>{etatMachine(m, departs(local, m).length > 0)}</p>
      {attente && <p className="note">En attente : {attente}</p>}
      {m.enCours && <progress max={duree(etat, m.type)} value={duree(etat, m.type) - m.reste} />}
      {m.type === 'arome' && (
        <>
          <h3>Parfum livré</h3>
          <div className="choix parfums">
            {connus(etat).map(p => (
              <button key={p} className="secondaire" aria-pressed={m.recette === p} disabled={!peutProduire(etat, p)} onClick={() => surMachine((_, x) => { x.recette = p })}>
                {majuscule(p)}<small>{peutProduire(etat, p) ? `${etat.stock[p]} en stock` : 'page tachée'}</small>
              </button>
            ))}
          </div>
          <p className="note">Le nouveau parfum arrive après les arômes déjà en route.</p>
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
