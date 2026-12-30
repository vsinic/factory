import { useMagasin, usePartie } from '../etat/magasin'
import { REGLES } from '../sim/donnees'
import { coupDeFeu } from '../sim/gestion'
import { ventes } from '../sim/quotidien'
import { Evenement } from './Evenement'
import { euros } from './format'
import { Objectif } from './Objectif'
import { Stock } from './Stock'
import { Vitesses } from './Vitesses'

export function Journee() {
  const { etat } = usePartie()
  const agir = useMagasin(s => s.agir)
  const j = etat.journee
  if (!j) return null
  const v = ventes(etat)
  const pret = j.coupDeFeu === undefined
  return (
    <>
      <Vitesses />
      <p className="chiffres">
        <span>Servis : <b>{v.clientsServis}</b></span>
        <span>Perdus : <b>{v.clientsPerdus}</b></span>
        <span>Recette : <b>{euros(v.recette)}</b></span>
      </p>
      <button className="coup" disabled={!pret} onClick={() => agir(p => coupDeFeu(p.etat))}>
        {pret ? 'Coup de feu !' : j.coupDeFeu ? `Coup de feu : encore ${j.coupDeFeu} min` : 'Coup de feu déjà utilisé'}
        <small>Une fois par jour : service éclair pendant {REGLES.dureeCoupDeFeu} min</small>
      </button>
      <p className="note">Un client s’impatiente ? Touche-le pour lui offrir une boule à goûter.</p>
      <Objectif />
      <Stock />
      <Evenement id={etat.evenement} quand="Aujourd’hui" />
    </>
  )
}
