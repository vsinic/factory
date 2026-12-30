import { usePartie } from '../etat/magasin'
import { Arbre } from './Arbre'

export function Talents() {
  const { etat } = usePartie()
  return (
    <>
      <h2>Tes talents</h2>
      <p>Tu as <b>{etat.etoiles} ★</b>. Deux objectifs du jour réussis donnent une étoile, et la fin de l’été jusqu’à sept.</p>
      <Arbre />
    </>
  )
}
