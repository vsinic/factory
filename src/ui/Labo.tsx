import { useState } from 'react'
import { useMagasin, usePartie } from '../etat/magasin'
import { NOM_MACHINE } from '../etat/noms'
import { analyser } from '../sim/analyse'
import { capacite } from '../sim/bonus'
import { ajouter, peutAjouter, ranger } from '../sim/briques'
import { stockTotal } from '../sim/camion'
import { LOCAL, MACHINES, REGLES } from '../sim/donnees'
import { nombreDe } from '../sim/local'
import type { TypeMachine } from '../sim/types'
import { Brique, NOM_COURT } from './Brique'
import { euros } from './format'
import { nombre } from './recette'

/** La chaîne, de haut en bas : chaque étage nourrit le suivant. */
const ETAGES: TypeMachine[][] = [['lait', 'sucre'], ['pasteurisateur'], ['cuve'], ['arome', 'turbine'], ['froid'], ['vitrine']]

export function Labo({ aide }: { aide: () => void }) {
  const { etat, local } = usePartie()
  const agir = useMagasin(s => s.agir)
  const [dernier, setDernier] = useState<{ id: number; paye: number } | null>(null)
  const { manque, boulesParMinute, goulot } = analyser(etat, local)
  const plein = stockTotal(etat) >= capacite(etat, 2)
  const poser = (type: TypeMachine) => agir(p => {
    const avant = p.etat.argent
    if (!ajouter(p.etat, p.local, type)) return false
    setDernier({ id: p.local.prochainId - 1, paye: avant - p.etat.argent })
  })
  const annuler = () => agir(p => {
    const m = p.local.machines.find(x => x.id === dernier?.id)
    if (!dernier || !m || !ranger(p.local, m.id)) return false
    if (dernier.paye > 0) { // achetée à l'instant : remboursée en entier
      p.local.reserve[m.type]!--
      p.etat.argent += dernier.paye
    }
    setDernier(null)
  })
  return (
    <>
      <div className="ligne"><h2>Le labo</h2><button className="lien" onClick={aide}>Comment ça marche ?</button></div>
      {goulot
        ? <p className="bilan"><b>{nombre(boulesParMinute)} boule/min</b>, soit {Math.round(boulesParMinute * REGLES.minutesParJour)} par jour. Ce qui ralentit : <b>{NOM_MACHINE[goulot].toLowerCase()}</b>.</p>
        : <p className="alerte">Aucune glace ne sort. Il manque : {manque.map(t => NOM_MACHINE[t].toLowerCase()).join(', ')}.</p>}
      {plein && <p className="alerte">Le stock est plein : vends, ou agrandis la glacière à l’atelier.</p>}
      {dernier && local.machines.some(m => m.id === dernier.id) && <button className="lien" onClick={annuler}>↶ Annuler le dernier ajout</button>}
      <div className="chaine">
        {ETAGES.map(types => (
          <div key={types[0]} className={`etage${goulot && types.includes(goulot) ? ' lente' : ''}`}>
            {types.map(type => (
              <div key={type} className="famille">
                {local.machines.filter(m => m.type === type).map(m => <Brique key={m.id} etat={etat} m={m} />)}
                {nombreDe(local, type) < LOCAL.maxParType && (
                  <button className={`brique vide b-${type}`} disabled={!peutAjouter(etat, local, type)} onClick={() => poser(type)}>
                    <b>+ {NOM_COURT[type]}</b>
                    <small>{(local.reserve[type] ?? 0) > 0 ? `${local.reserve[type]} en réserve` : euros(MACHINES[type].prix)}</small>
                  </button>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  )
}
