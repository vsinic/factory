import { useMagasin, usePartie } from '../etat/magasin'
import { commencerEte } from '../sim/partie'
import { Arbre } from './Arbre'
import { euros } from './format'
import { LocalAVendre } from './LocalAVendre'

export function Hiver() {
  const { etat } = usePartie()
  const agir = useMagasin(s => s.agir)
  return (
    <>
      <h2>L’été est fini</h2>
      <p>Gagné cet été : <b>{euros(etat.argent + etat.investi - etat.argentDebutEte)}</b>. Réputation : <b>{Math.round(etat.reputation)}</b>. Étoiles à dépenser : <b>{etat.etoiles} ★</b></p>
      <LocalAVendre />
      <Arbre />
      <button className="principal" onClick={() => agir(commencerEte)}>Lancer l’été {etat.ete + 1}</button>
    </>
  )
}
