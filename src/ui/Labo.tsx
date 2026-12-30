import { ouvrirChantier, useChantier } from '../etat/chantier'
import { usePartie } from '../etat/magasin'
import { NOM_MACHINE } from '../etat/noms'
import { analyser, CHAINE } from '../sim/analyse'
import { capacite } from '../sim/bonus'
import { stockTotal } from '../sim/camion'
import { REGLES } from '../sim/donnees'
import type { Machine } from '../sim/types'
import { cadences, nombre, recette } from './recette'

function situation(m: Machine): string {
  if (m.panne > 0) return `En panne, ${m.panne} min`
  if (m.alerte) return 'À entretenir !'
  return `${Math.round(m.rendement * 100)} %`
}

export function Labo({ aide }: { aide: () => void }) {
  const { etat, local } = usePartie()
  const { malReliees, bouches, boulesParMinute, goulot } = analyser(etat, local)
  const ouvert = etat.phase === 'journee'
  const plein = stockTotal(etat) >= capacite(etat, 2)
  return (
    <>
      <div className="ligne"><h2>Le labo</h2><button className="lien" onClick={aide}>Comment ça marche ?</button></div>
      {goulot
        ? <p className="bilan"><b>{nombre(boulesParMinute)} boule/min</b>, soit {Math.round(boulesParMinute * REGLES.minutesParJour)} par jour.<br />Ce qui ralentit : <b>{NOM_MACHINE[goulot].toLowerCase()}</b>.</p>
        : <p><b>{local.machines.some(m => m.panne > 0) ? 'Une machine est en panne : aucune glace ne sort en attendant.' : 'La chaîne est coupée : aucune glace ne sort.'}</b></p>}
      {plein && <p className="alerte">Le stock est plein : la vitrine n’accepte plus rien. Vends, ou agrandis la glacière à l’atelier.</p>}
      {bouches && <p className="alerte">Un tapis est bouché : le produit ne peut aller nulle part. Démolis-le.</p>}
      {!ouvert && <p className="note">Le labo travaille seulement quand la boutique est ouverte. Les pourcentages disent quelle part du temps chaque machine a tourné.</p>}
      <ol className="chaine">
        {CHAINE.map(type => {
          const machines = local.machines.filter(m => m.type === type)
          const c = cadences(etat, type)
          return (
            <li key={type} className={type === goulot ? 'lente' : ''}>
              <div>
                <b>{NOM_MACHINE[type]}{machines.length > 1 && ` ×${machines.length}`}</b>
                <small>{recette(etat, type)}</small>
                {c.entre && <small>Entre : {c.entre}</small>}
                {c.sort && <small>Sort : <b>{c.sort}</b></small>}
              </div>
              <div className="machines">
                {machines.length === 0 && <small className="moins">Il en manque</small>}
                {type !== 'vitrine' && machines.map(m => (
                  <button key={m.id} className={m.panne > 0 || m.alerte || malReliees.includes(m) ? 'souci' : m.enCours ? 'active' : ''} onClick={() => useChantier.setState({ machine: m.id })}>
                    {malReliees.includes(m) ? 'Mal reliée' : situation(m)}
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
