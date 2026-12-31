// Répartiteurs et fusions : des cases de tapis un peu spéciales.
import { libre, tapisEn } from './local'
import { abordable, payer, prix } from './reserve'
import type { Etat, Local, Sorte } from './types'

/** Pose un répartiteur ou une fusion, sur le sol ou à la place d'un tapis (qui part en réserve). */
export function poserSorte(e: Etat, l: Local, sorte: Sorte, x: number, y: number): boolean {
  if (!peutPoserSorte(l, x, y) || !abordable(e, l, sorte)) return false
  const ancien = tapisEn(l, x, y)
  if (ancien) {
    l.tapis.splice(l.tapis.indexOf(ancien), 1)
    l.reserve = { ...l.reserve, tapis: (l.reserve?.tapis ?? 0) + 1 }
  }
  payer(e, l, sorte, prix(sorte))
  l.tapis.push({ x, y, dir: ancien?.dir ?? 'E', lot: null, sorte })
  return true
}

export const peutPoserSorte = (l: Local, x: number, y: number) => {
  const t = tapisEn(l, x, y)
  return t ? !t.sorte : libre(l, x, y, 1, 1)
}
