import { useMagasin, usePartie } from '../etat/magasin'
import { REGLES } from '../sim/donnees'
import { lendemain } from '../sim/partie'
import { euros } from './format'

export function Soir() {
  const { etat, local } = usePartie()
  const agir = useMagasin(s => s.agir)
  const j = etat.journee
  if (!j) return null
  const lignes: [string, string | number][] = [
    ['Recette', euros(j.recette)], ['Boules vendues', j.boulesVendues],
    ['Clients servis', j.clientsServis], ['Clients perdus', j.clientsPerdus],
    ['Réputation', `${Math.round(etat.reputation)} / 100`],
  ]
  if (etat.chapitre === 2) lignes.push(['Lots fondus cet été', local.lotsFondus])
  return (
    <>
      <h2>Bilan du jour</h2>
      <dl>{lignes.map(([nom, valeur]) => <div className="ligne" key={nom}><dt>{nom}</dt><dd>{valeur}</dd></div>)}</dl>
      <p className="note">Une boule sur dix fond pendant la nuit.</p>
      <button className="principal" onClick={() => agir(lendemain)}>
        {etat.jour >= REGLES.joursParEte ? 'Fermer pour l’hiver' : 'Jour suivant'}
      </button>
    </>
  )
}
