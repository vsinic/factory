import { useMagasin, usePartie } from '../etat/magasin'
import { NOM_METEO } from '../etat/noms'
import { loyer, salaires } from '../sim/bonus'
import { accepterCommande, facteurPrix, reparerCamion, stockTotal } from '../sim/camion'
import { METEO, REGLES } from '../sim/donnees'
import { coutTournee, ouvrirTout } from '../sim/tournee'
import type { Meteo } from '../sim/types'
import { Evenement } from './Evenement'
import { euros, heure } from './format'
import { Lieux } from './Lieux'
import { MesPoints } from './MesPoints'
import { LocalAVendre } from './LocalAVendre'
import { Objectif } from './Objectif'
import { Stock } from './Stock'

const temps = (m: Meteo) => `${NOM_METEO[m]}, ${METEO[m].temperature} °C`

export function Matin() {
  const { etat } = usePartie()
  const agir = useMagasin(s => s.agir)
  const changerPrix = (d: number) => agir(({ etat: e }) => {
    e.prix = Math.max(REGLES.prixMin, Math.min(REGLES.prixMax, e.prix + d))
  })
  const { commande } = etat
  return (
    <>
      <p>Aujourd’hui : <b>{temps(etat.meteo)}</b>.<br />Demain : {temps(etat.meteoDemain)}.</p>
      <Evenement id={etat.evenement} quand="Aujourd’hui" />
      <Evenement id={etat.evenementDemain} quand="Demain" />
      <Objectif />
      {etat.panneCamion && (
        <section className="alerte">
          <p>La camionnette ne démarre pas. Sans réparation, tu pars à {heure(REGLES.retardPanneCamion)}.</p>
          <button className="secondaire" disabled={etat.argent < REGLES.reparationCamion} onClick={() => agir(p => reparerCamion(p.etat))}>
            Réparer ({euros(REGLES.reparationCamion)})
          </button>
        </section>
      )}
      {commande && (
        <section className="alerte">
          <p>Commande spéciale : {commande.boules} boules de {commande.parfum} pour {euros(commande.prixTotal)}.</p>
          <button className="secondaire" disabled={etat.stock[commande.parfum] < commande.boules} onClick={() => agir(p => accepterCommande(p.etat))}>
            Livrer la commande
          </button>
        </section>
      )}
      <Stock />
      <section className="ligne">
        <h3>Prix d’une boule<small className="sous">{Math.round(facteurPrix(etat) * 100)} % des passants tentés</small></h3>
        <div className="reglage">
          <button className="secondaire" aria-label="Baisser le prix" disabled={etat.prix <= REGLES.prixMin} onClick={() => changerPrix(-REGLES.pasPrix)}>−</button>
          <b>{euros(etat.prix)}</b>
          <button className="secondaire" aria-label="Monter le prix" disabled={etat.prix >= REGLES.prixMax} onClick={() => changerPrix(REGLES.pasPrix)}>+</button>
        </div>
      </section>
      <Lieux />
      <MesPoints />
      <p className="note">À payer à l’ouverture : {euros(loyer(etat))} de loyer{salaires(etat) > 0 && ` et ${euros(salaires(etat))} de salaires`}{coutTournee(etat) > 0 && `, plus ${euros(coutTournee(etat))} pour les sorties`}.</p>
      <LocalAVendre />
      {stockTotal(etat) === 0 && <p className="note">Tu n’as rien à vendre pour l’instant.</p>}
      <button className="principal" onClick={() => agir(p => ouvrirTout(p.etat))}>Ouvrir</button>
    </>
  )
}
