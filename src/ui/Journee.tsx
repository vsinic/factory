import { usePartie } from '../etat/magasin'
import { euros } from './format'
import { Stock } from './Stock'
import { Vitesses } from './Vitesses'

export function Journee() {
  const { etat } = usePartie()
  const j = etat.journee
  if (!j) return null
  return (
    <>
      <Vitesses />
      <p className="chiffres">
        <span>Servis : <b>{j.clientsServis}</b></span>
        <span>Perdus : <b>{j.clientsPerdus}</b></span>
        <span>Recette : <b>{euros(j.recette)}</b></span>
      </p>
      <Stock />
    </>
  )
}
