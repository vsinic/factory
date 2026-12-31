// Comment les produits circulent sur les tapis, répartiteurs et fusions compris.
import { PAS, machineEn, tapisEn, voisines } from './local'
import type { Local, Machine, Tapis } from './types'

const suivante = (t: Tapis): [number, number] => [t.x + PAS[t.dir][0], t.y + PAS[t.dir][1]]
const vise = (t: Tapis, x: number, y: number) => suivante(t)[0] === x && suivante(t)[1] === y

/** Les tapis qui alimentent cette case. Un répartiteur ne « vise » personne : voir `sorties`. */
export const entrees = (l: Local, c: Tapis) => l.tapis.filter(a => a.sorte !== 'repartiteur' && vise(a, c.x, c.y))

/**
 * Les tapis voisins qui partent d'un répartiteur : pas ceux qui l'alimentent, ni ceux qui ne font
 * que le longer (alimentés par un autre, et pas tournés vers l'extérieur).
 */
export function sorties(l: Local, r: Tapis): Tapis[] {
  return Object.values(PAS).flatMap(([dx, dy]) => {
    const t = tapisEn(l, r.x + dx, r.y + dy)
    if (!t || vise(t, r.x, r.y)) return []
    const dehors = t.x + PAS[t.dir][0] - r.x === 2 * dx && t.y + PAS[t.dir][1] - r.y === 2 * dy
    return dehors || entrees(l, t).length === 0 ? [t] : []
  })
}

/** Les tapis qui partent d'une machine : à côté d'elle, avec la même règle. */
export function departs(l: Local, m: Machine): Tapis[] {
  const trouves: Tapis[] = []
  for (const [x, y] of voisines(m)) {
    const t = tapisEn(l, x, y)
    if (!t || machineEn(l, ...suivante(t)) === m) continue
    const dehors = machineEn(l, x - PAS[t.dir][0], y - PAS[t.dir][1]) === m
    if (dehors || entrees(l, t).length === 0) trouves.push(t)
  }
  return trouves
}
