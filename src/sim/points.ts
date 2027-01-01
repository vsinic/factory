// Les points de vente en plus : camionnettes et boutiques achetées. Ils vendent le même stock.
import { POINTS, type ModelePoint } from './donnees'
import type { Etat, IdPoint, Lieu, Point } from './types'

export const modele = (id: IdPoint): ModelePoint => POINTS.find(p => p.id === id)!
export const possede = (e: Etat, id: IdPoint) => e.points.some(p => p.id === id)

/** Ce qu'il faut encore acheter avant celui-ci (les camionnettes s'achètent dans l'ordre). */
export function manqueAvant(e: Etat, id: IdPoint): ModelePoint | null {
  const avant = modele(id).apres
  return avant && !possede(e, avant) ? modele(avant) : null
}

export function acheterPoint(e: Etat, id: IdPoint): boolean {
  const m = modele(id)
  if (e.chapitre !== 2 || e.phase === 'journee' || possede(e, id) || manqueAvant(e, id) || e.argent < m.prix) return false
  e.argent -= m.prix
  e.investi += m.prix
  e.points.push({ id, lieu: m.type === 'boutique' ? 'boutique' : 'lac', journee: null })
  return true
}

/** `lieu` null : la camionnette reste au garage, ou la boutique reste fermée. */
export function placerPoint(e: Etat, id: IdPoint, lieu: Lieu | null): boolean {
  const p = e.points.find(x => x.id === id)
  if (!p || e.phase === 'journee') return false
  p.lieu = modele(id).type === 'boutique' && lieu ? 'boutique' : lieu
  return true
}

export const ouverts = (e: Etat): Point[] => (e.chapitre === 2 ? e.points.filter(p => p.lieu) : [])
