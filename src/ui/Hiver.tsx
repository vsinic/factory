import { useMagasin, usePartie } from '../etat/magasin'
import { REGLES } from '../sim/donnees'
import { acheterLocal, commencerEte } from '../sim/partie'
import { Arbre } from './Arbre'
import { euros } from './format'

export function Hiver() {
  const { etat } = usePartie()
  const agir = useMagasin(s => s.agir)
  return (
    <>
      <h2>L’été est fini</h2>
      <p>Gagné cet été : <b>{euros(etat.argent - etat.argentDebutEte)}</b>. Réputation : <b>{Math.round(etat.reputation)}</b>. Étoiles à dépenser : <b>{etat.etoiles} ★</b></p>
      {etat.chapitre === 1 && (
        <section className="alerte">
          <p>Un petit local est à vendre près de la plage, avec un labo de base pour faire tes propres glaces.</p>
          <button className="secondaire" disabled={etat.argent < REGLES.prixLocal} onClick={() => agir(acheterLocal)}>
            Acheter le local ({euros(REGLES.prixLocal)})
          </button>
        </section>
      )}
      <Arbre />
      <button className="principal" onClick={() => agir(commencerEte)}>Lancer l’été {etat.ete + 1}</button>
    </>
  )
}
