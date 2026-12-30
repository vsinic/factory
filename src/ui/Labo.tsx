import { ouvrirChantier, useChantier } from '../etat/chantier'
import { usePartie } from '../etat/magasin'
import { NOM_MACHINE } from '../etat/noms'
import { analyser, CHAINE } from '../sim/analyse'
import { capacite } from '../sim/bonus'
import { stockTotal } from '../sim/camion'
import { LOCAL } from '../sim/donnees'
import { duree } from '../sim/local'
import type { Machine, TypeMachine } from '../sim/types'
import { majuscule } from './format'

const ROLE: Record<TypeMachine, string> = {
  pasteurisateur: 'Prépare le mélange', cuve: 'Le laisse reposer', turbine: 'En fait de la glace molle',
  froid: 'La durcit', vitrine: 'Ajoute 20 boules au stock',
}

function situation(m: Machine, ouvert: boolean): string {
  if (m.panne > 0) return `En panne, encore ${m.panne} min`
  if (m.alerte) return 'Bruit bizarre : à entretenir !'
  if (m.type === 'vitrine') return ROLE.vitrine
  if (m.enCours) return `${majuscule(m.enCours.parfum)}, encore ${m.reste} min`
  if (m.sortie) return 'Lot fini, attend un tapis libre'
  return ouvert ? 'Attend du travail' : ROLE[m.type]
}

export function Labo({ aide }: { aide: () => void }) {
  const { etat, local } = usePartie()
  const { malReliees, boulesParHeure, goulot } = analyser(etat, local)
  const ouvert = etat.phase === 'journee'
  const plein = stockTotal(etat) + LOCAL.boulesParLot > capacite(etat, 2)
  return (
    <>
      <div className="ligne"><h2>Le labo</h2><button className="lien" onClick={aide}>Comment ça marche ?</button></div>
      <p>{goulot
        ? <>Il peut faire environ <b>{boulesParHeure} boules par heure</b>. L’étape la plus lente : <b>{NOM_MACHINE[goulot].toLowerCase()}</b>.</>
        : <b>{local.machines.some(m => m.panne > 0) ? 'Une machine est en panne : aucune glace ne sort en attendant.' : 'La chaîne est coupée : aucune glace ne sort.'}</b>}</p>
      {plein && <p className="alerte">Le stock est plein : la vitrine n’accepte plus rien. Vends, ou agrandis la glacière à l’atelier.</p>}
      {!ouvert && <p className="note">Le labo travaille seulement quand la boutique est ouverte.</p>}
      <ol className="chaine">
        {CHAINE.map(type => {
          const machines = local.machines.filter(m => m.type === type)
          return (
            <li key={type} className={type === goulot ? 'lente' : ''}>
              <div><b>{NOM_MACHINE[type]}</b>{type !== 'vitrine' && <small>{duree(etat, type)} min par lot{type === goulot && ', la plus lente'}</small>}</div>
              <div className="machines">
                {machines.length === 0 && <small className="moins">Il en manque une</small>}
                {machines.map(m => (
                  <button key={m.id} className={m.panne > 0 || m.alerte || malReliees.includes(m) ? 'souci' : m.enCours ? 'active' : ''} onClick={() => useChantier.setState({ machine: m.id })}>
                    {malReliees.includes(m) ? 'Mal reliée : vérifie ses tapis' : situation(m, ouvert)}
                  </button>
                ))}
              </div>
            </li>
          )
        })}
      </ol>
      {(etat.phase === 'matin' || ouvert) && <button className="secondaire" onClick={ouvrirChantier}>Aménager le labo</button>}
    </>
  )
}
