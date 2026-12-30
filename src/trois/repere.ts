// Passage entre les cases de la grille et le monde 3D.
import { LOCAL } from '../sim/donnees'
import type { Dir } from '../sim/types'

export type Case = [number, number]

/** Centre [X, Z] d'un objet de l × h cases dont le coin haut-gauche est (x, y). */
export const centre = (x: number, y: number, l = 1, h = 1): [number, number] => [
  x - 5.5 + (l - 1) / 2,
  y - 4.5 + (h - 1) / 2,
]

export function caseSous(px: number, pz: number): Case | null {
  const x = Math.round(px + 5.5)
  const y = Math.round(pz + 4.5)
  return x >= 0 && y >= 0 && x < LOCAL.largeur && y < LOCAL.hauteur ? [x, y] : null
}

export function direction([x1, y1]: Case, [x2, y2]: Case): Dir {
  if (Math.abs(x2 - x1) >= Math.abs(y2 - y1)) return x2 >= x1 ? 'E' : 'O'
  return y2 > y1 ? 'S' : 'N'
}

/** Cases traversées pour aller de a (exclue) à b (incluse), sans diagonale. */
export function chemin(a: Case, b: Case): Case[] {
  const cases: Case[] = []
  let [x, y] = a
  while (x !== b[0] || y !== b[1]) {
    if (x !== b[0]) x += Math.sign(b[0] - x)
    else y += Math.sign(b[1] - y)
    cases.push([x, y])
  }
  return cases
}
