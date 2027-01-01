// Après l'achat du local, la camionnette vend ailleurs en même temps. Elle partage le stock de la boutique.
import { minuteVente, ouvrir } from './camion'
import { LOYER, REGLES } from './donnees'
import { modele, ouverts } from './points'
import type { Etat, Journee, Lieu, Point } from './types'

/** Ce que coûte la sortie d'un point acheté : charges fixes, et l'emplacement pour une camionnette. */
export const coutPoint = (p: Point) =>
  modele(p.id).charges + (modele(p.id).type === 'camion' && p.lieu ? LOYER[p.lieu] : 0)

/** Ce que coûtent les sorties du jour, en plus de la boutique. */
export const coutTournee = (e: Etat) =>
  (e.chapitre === 2 && e.tournee.lieu ? LOYER[e.tournee.lieu] + REGLES.salaireConducteur : 0)
  + ouverts(e).reduce((s, p) => s + coutPoint(p), 0)

const journeeVide = (): Journee =>
  ({ minute: 0, file: [], service: 0, clientsServis: 0, clientsPerdus: 0, boulesVendues: 0, recette: 0 })

/** Ouvre la boutique et envoie tout ce qui doit vendre aujourd'hui. */
export function ouvrirTout(e: Etat): boolean {
  const cout = coutTournee(e)
  if (!ouvrir(e)) return false
  e.argent -= cout
  if (e.chapitre === 2 && e.tournee.lieu) e.tournee.journee = journeeVide()
  for (const p of ouverts(e)) p.journee = journeeVide()
  return true
}

/** L'état vu depuis la camionnette : mêmes stock, talents et améliorations, mais l'équipe reste à la boutique. */
export const vueCamion = (e: Etat): Etat => ({
  ...e, lieu: e.tournee.lieu ?? 'plage', journee: e.tournee.journee, equipe: [], objectif: null,
})

const terminee = (lieu: Lieu, j: Journee) => j.minute >= (lieu === 'marche' ? 240 : REGLES.minutesParJour)

/** À appeler AVANT la minute de la boutique, qui ferme la journée. */
export function minuteTournee(e: Etat): void {
  const j = e.tournee.journee
  if (j && e.tournee.lieu && !terminee(e.tournee.lieu, j)) {
    const v = vueCamion(e)
    minuteVente(v)
    e.rng = v.rng
    e.argent = v.argent
    e.reputation = v.reputation
  }
  // Les points achetés : leurs vendeurs gèrent leur file, ta réputation ne bouge pas.
  for (const p of ouverts(e)) {
    if (!p.journee || !p.lieu || terminee(p.lieu, p.journee)) continue
    const v: Etat = { ...e, lieu: p.lieu, journee: p.journee, equipe: [], objectif: null }
    minuteVente(v, modele(p.id).attrait)
    e.rng = v.rng
    e.argent = v.argent
  }
}
