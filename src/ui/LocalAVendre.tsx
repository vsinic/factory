import { useMagasin, usePartie } from '../etat/magasin'
import { REGLES } from '../sim/donnees'
import { acheterLocal } from '../sim/partie'
import { euros } from './format'

/** Le grand but de la camionnette, visible dès le premier matin. */
export function LocalAVendre() {
  const { etat } = usePartie()
  const agir = useMagasin(s => s.agir)
  if (etat.chapitre !== 1) return null
  return (
    <section className="alerte">
      <p><b>À vendre : un petit local près de la plage</b>, avec un labo pour fabriquer tes propres glaces. Tu gardes la camionnette, qui vendra en même temps.</p>
      {etat.argent < REGLES.prixLocal
        ? <><progress value={Math.max(0, etat.argent)} max={REGLES.prixLocal} /><small>{euros(etat.argent)} sur {euros(REGLES.prixLocal)}</small></>
        : <button className="secondaire" onClick={() => agir(acheterLocal)}>Acheter le local ({euros(REGLES.prixLocal)})</button>}
    </section>
  )
}
