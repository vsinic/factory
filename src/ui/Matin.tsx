import { useMagasin, usePartie } from '../etat/magasin'
import { NOM_LIEU, NOM_METEO } from '../etat/noms'
import { loyer, salaires } from '../sim/bonus'
import { accepterCommande, facteurPrix, ouvrir, reparerCamion, stockTotal } from '../sim/camion'
import { LOYER, METEO, REGLES } from '../sim/donnees'
import type { Etat, Lieu, Meteo } from '../sim/types'
import { Evenement } from './Evenement'
import { euros, heure } from './format'
import { LocalAVendre } from './LocalAVendre'
import { Objectif } from './Objectif'
import { Stock } from './Stock'

const LIEUX: Lieu[] = ['plage', 'lac', 'marche']
const temps = (m: Meteo) => `${NOM_METEO[m]}, ${METEO[m].temperature} °C`

export function Matin() {
  const { etat } = usePartie()
  const agir = useMagasin(s => s.agir)
  const changerPrix = (d: number) => agir(({ etat: e }) => {
    e.prix = Math.max(REGLES.prixMin, Math.min(REGLES.prixMax, e.prix + d))
  })
  const modifier = (f: (e: Etat) => void) => agir(p => f(p.etat))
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
      {etat.chapitre === 1 ? (
        <section>
          <h3>Où aller ?</h3>
          <div className="choix">
            {LIEUX.map(l => (
              <button key={l} className="secondaire" aria-pressed={etat.lieu === l} onClick={() => modifier(e => { e.lieu = l })}>
                {NOM_LIEU[l]}<small>{euros(LOYER[l])}{l === 'marche' && ', ferme à 13 h'}</small>
              </button>
            ))}
          </div>
        </section>
      ) : null}
      <p className="note">À payer à l’ouverture : {euros(loyer(etat))} de loyer{salaires(etat) > 0 && ` et ${euros(salaires(etat))} de salaires`}.</p>
      <LocalAVendre />
      {stockTotal(etat) === 0 && <p className="note">Tu n’as rien à vendre pour l’instant.</p>}
      <button className="principal" onClick={() => agir(p => ouvrir(p.etat))}>Ouvrir</button>
    </>
  )
}
