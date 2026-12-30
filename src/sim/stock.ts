// Ce qu'on vend et ce qu'on a en réserve.
import { capacite, niveau, prixBac, talent } from './bonus'
import { PARFUMS, REGLES, SUPPLEMENT_PARFUM } from './donnees'
import type { Etat, IdAmelioration, Parfum } from './types'

export function peutProduire(e: Etat, p: Parfum): boolean {
  if (p === 'fraise') return talent(e, 'carnet1')
  if (p === 'chocolat') return talent(e, 'carnet2')
  return SUPPLEMENT_PARFUM[p] === undefined || niveau(e, p as IdAmelioration) > 0
}

/** Parfums qu'on peut acheter en bacs. */
export const connus = (e: Etat) => PARFUMS.filter(p => SUPPLEMENT_PARFUM[p] === undefined || niveau(e, p as IdAmelioration) > 0)

/** Parfums que les clients peuvent demander. Au local : ceux qu'on sait faire ou qu'on a en stock. */
export function carte(e: Etat): Parfum[] {
  return e.chapitre === 1 ? connus(e) : connus(e).filter(p => peutProduire(e, p) || e.stock[p] > 0)
}

export const stockTotal = (e: Etat) => PARFUMS.reduce((s, p) => s + e.stock[p], 0)

export function acheterBac(e: Etat, p: Parfum): boolean {
  if (e.phase !== 'matin' && e.phase !== 'journee') return false
  if (!connus(e).includes(p) || e.argent < prixBac(e)) return false
  if (stockTotal(e) + REGLES.boulesParBac > capacite(e)) return false
  e.argent -= prixBac(e)
  e.stock[p] += REGLES.boulesParBac
  return true
}

/** Achète des bacs, toujours du parfum le plus rare, tant qu'il y a de la place et de l'argent. */
export function remplir(e: Etat): boolean {
  let achats = 0
  const choix = e.chapitre === 1 ? connus(e) : carte(e)
  while (acheterBac(e, choix.reduce((a, b) => (e.stock[a] <= e.stock[b] ? a : b)))) achats++
  return achats > 0
}

export function reparerCamion(e: Etat): boolean {
  if (!e.panneCamion || e.argent < REGLES.reparationCamion) return false
  e.argent -= REGLES.reparationCamion
  e.panneCamion = false
  return true
}

export function accepterCommande(e: Etat): boolean {
  const c = e.commande
  if (!c || e.stock[c.parfum] < c.boules) return false
  e.stock[c.parfum] -= c.boules
  e.argent += c.prixTotal
  e.commande = null
  return true
}
