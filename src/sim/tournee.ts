// Après l'achat du local, la camionnette vend ailleurs en même temps. Elle partage le stock de la boutique.
import { minuteVente, ouvrir } from './camion'
import { LOYER, REGLES } from './donnees'
import type { Etat } from './types'

/** Ce que coûte la sortie du jour : emplacement et conducteur. */
export const coutTournee = (e: Etat) =>
  e.chapitre === 2 && e.tournee.lieu ? LOYER[e.tournee.lieu] + REGLES.salaireConducteur : 0

/** Ouvre la boutique et, si elle sort, envoie la camionnette. */
export function ouvrirTout(e: Etat): boolean {
  const cout = coutTournee(e)
  if (!ouvrir(e)) return false
  if (!cout) return true
  e.argent -= cout
  e.tournee.journee = { minute: 0, file: [], service: 0, clientsServis: 0, clientsPerdus: 0, boulesVendues: 0, recette: 0 }
  return true
}

/** L'état vu depuis la camionnette : mêmes stock, talents et améliorations, mais l'équipe reste à la boutique. */
export const vueCamion = (e: Etat): Etat => ({
  ...e, lieu: e.tournee.lieu ?? 'plage', journee: e.tournee.journee, equipe: [], objectif: null,
})

/** À appeler AVANT la minute de la boutique, qui ferme la journée. */
export function minuteTournee(e: Etat): void {
  const j = e.tournee.journee
  if (!j || !e.tournee.lieu || j.minute >= (e.tournee.lieu === 'marche' ? 240 : REGLES.minutesParJour)) return
  const v = vueCamion(e)
  minuteVente(v)
  e.rng = v.rng
  e.argent = v.argent
  e.reputation = v.reputation
}
