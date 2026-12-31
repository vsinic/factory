// Réorganiser le labo sans rien perdre : déplacer, mettre en réserve, tourner un tapis.
import { MACHINES } from './donnees'
import { libre, machineEn, tapisEn } from './local'
import type { Dir, Local, Machine, TypeMachine } from './types'

const ajouter = (l: Local, quoi: TypeMachine | 'tapis') => {
  l.reserve ??= {}
  l.reserve[quoi] = (l.reserve[quoi] ?? 0) + 1
}

/** Met en réserve ce qui est sur la case. Les produits qu'il contenait sont perdus. */
export function ranger(l: Local, x: number, y: number): boolean {
  const t = tapisEn(l, x, y)
  if (t) { l.tapis.splice(l.tapis.indexOf(t), 1); ajouter(l, 'tapis'); return true }
  const m = machineEn(l, x, y)
  if (!m) return false
  l.machines.splice(l.machines.indexOf(m), 1)
  ajouter(l, m.type)
  return true
}

export const peutAller = (l: Local, m: Machine, x: number, y: number) => libre(l, x, y, MACHINES[m.type].l, MACHINES[m.type].h, m)

/** La machine garde tout ce qu'elle contient. */
export function deplacer(l: Local, id: number, x: number, y: number): boolean {
  const m = l.machines.find(a => a.id === id)
  if (!m || !peutAller(l, m, x, y)) return false
  Object.assign(m, { x, y })
  return true
}

const SUIVANTE: Record<Dir, Dir> = { N: 'E', E: 'S', S: 'O', O: 'N' }

export function tourner(l: Local, x: number, y: number): boolean {
  const t = tapisEn(l, x, y)
  if (t) t.dir = SUIVANTE[t.dir]
  return !!t
}
