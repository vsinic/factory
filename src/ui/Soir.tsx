import { useMagasin, usePartie } from '../etat/magasin'
import { perteNuit } from '../sim/bonus'
import { REGLES } from '../sim/donnees'
import { ventes } from '../sim/quotidien'
import { lendemain } from '../sim/partie'
import { modele } from '../sim/points'
import { Evenement } from './Evenement'
import { euros } from './format'
import { Objectif } from './Objectif'

export function Soir() {
  const { etat } = usePartie()
  const agir = useMagasin(s => s.agir)
  const j = etat.journee
  if (!j) return null
  const v = ventes(etat)
  const c = etat.tournee.journee
  const lignes: [string, string | number][] = [
    ['Recette', euros(v.recette)], ['Boules vendues', v.boulesVendues],
    ['Clients servis', v.clientsServis], ['Clients perdus', v.clientsPerdus],
    ['Réputation', `${Math.round(etat.reputation)} / 100`],
  ]
  const autres = etat.points.flatMap(p => (p.journee ? [[`dont ${modele(p.id).nom.toLowerCase()}`, euros(p.journee.recette)] as [string, string]] : []))
  if (c || autres.length) {
    lignes.splice(1, 0, ['dont boutique', euros(j.recette)], ...(c ? [['dont camionnette', euros(c.recette)] as [string, string]] : []), ...autres)
  }
  return (
    <>
      <h2>Bilan du jour</h2>
      <dl>{lignes.map(([nom, valeur]) => <div className="ligne" key={nom}><dt>{nom}</dt><dd>{valeur}</dd></div>)}</dl>
      <Objectif />
      <Evenement id={etat.evenementDemain} quand="Demain" />
      <p className="note">{perteNuit(etat) > 0 ? `${Math.round(perteNuit(etat) * 100)} % du stock fond pendant la nuit.` : 'Rien ne fondra cette nuit.'}</p>
      <button className="principal" onClick={() => agir(lendemain)}>
        {etat.jour >= REGLES.joursParEte ? 'Fermer pour l’hiver' : 'Jour suivant'}
      </button>
    </>
  )
}
