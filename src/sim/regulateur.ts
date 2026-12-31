// Le régulateur : au-delà du maximum choisi pour un parfum, on arrête de livrer son arôme.
import { quantite } from './local'
import type { Etat, Local, Parfum } from './types'

export const PAS_LIMITE = 20
export const LIMITE_DEPART = 100
export const LIMITE_MAX = 400

const compter = (liste: Parfum[] | undefined, p: Parfum) => liste?.filter(x => x === p).length ?? 0

/** Boules d'un parfum en stock ou déjà en route dans le labo. */
export function enCircuit(e: Etat, l: Local, p: Parfum): number {
  const parArome = quantite(e, 'turbine')
  let boules = e.stock[p] + compter(l.tampons.glace, p) + compter(l.tampons.bac, p) + compter(l.tampons.arome, p) * parArome
  for (const m of l.machines) {
    const attend = compter(m.sortie, p)
    const fabrique = m.enCours === p ? quantite(e, m.type) : 0
    if (m.type === 'arome') boules += (attend + fabrique) * parArome
    if (m.type === 'turbine' || m.type === 'froid') boules += attend + fabrique
  }
  return boules
}

/** Vrai si le régulateur est posé et que ce parfum a atteint son maximum. */
export function bride(e: Etat, l: Local, p: Parfum): boolean {
  const limite = l.limites?.[p]
  return limite !== undefined && l.machines.some(m => m.type === 'regulateur') && enCircuit(e, l, p) >= limite
}

/** `sens` : +1 ou -1. Au-dessus du plus grand maximum, il n'y a plus de limite. */
export function reglerLimite(l: Local, p: Parfum, sens: 1 | -1): void {
  const avant = l.limites?.[p]
  const apres = avant === undefined ? (sens < 0 ? LIMITE_DEPART : undefined) : avant + sens * PAS_LIMITE
  const limites = (l.limites ??= {})
  if (apres === undefined || apres > LIMITE_MAX) delete limites[p]
  else limites[p] = Math.max(0, apres)
}
