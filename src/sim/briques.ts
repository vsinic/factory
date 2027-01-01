// Ajouter, ranger, vendre des briques. Rien à viser : chacune se met à son étage.
import { LOCAL, MACHINES } from './donnees'
import { niveau } from './bonus'
import { nombreDe } from './local'
import type { Etat, Local, TypeMachine } from './types'

/** Colonne et rangée de départ de chaque famille dans la salle 3D (12 × 10). */
const PLACES: Record<TypeMachine, [number, number]> = {
  lait: [0, 0], sucre: [0, 5], pasteurisateur: [2, 0], cuve: [5, 0],
  turbine: [8, 0], arome: [8, 5], froid: [10, 0], vitrine: [0, 9], regulateur: [10, 5],
}

/** Range la salle : les briques d'une même famille se suivent. */
export function disposer(l: Local): void {
  const rang: Partial<Record<TypeMachine, number>> = {}
  for (const m of l.machines) {
    const i = rang[m.type] ?? 0
    rang[m.type] = i + 1
    const [x, y] = PLACES[m.type]
    const { l: large, h } = MACHINES[m.type]
    Object.assign(m, m.type === 'vitrine' ? { x: x + i * large, y } : { x, y: y + i * h })
  }
}

export const abordable = (e: Etat, l: Local, type: TypeMachine) => (l.reserve[type] ?? 0) > 0 || e.argent >= MACHINES[type].prix
/** Un seul régulateur suffit. */
export const maximum = (e: Etat, type: TypeMachine) =>
  type === 'regulateur' ? 1 : LOCAL.maxParType + 4 * niveau(e, 'agrandissement')
export const peutAjouter = (e: Etat, l: Local, type: TypeMachine) => nombreDe(l, type) < maximum(e, type) && abordable(e, l, type)

/** La réserve sert d'abord. */
export function ajouter(e: Etat, l: Local, type: TypeMachine): boolean {
  if (!peutAjouter(e, l, type)) return false
  if ((l.reserve[type] ?? 0) > 0) l.reserve[type]!--
  else e.argent -= MACHINES[type].prix
  l.machines.push({ id: l.prochainId++, type, x: 0, y: 0, reste: 0, enCours: null, sortie: [], recette: 'vanille', rendement: 0, alerte: false, panne: 0 })
  disposer(l)
  return true
}

function enlever(l: Local, id: number) {
  const i = l.machines.findIndex(m => m.id === id)
  if (i < 0) return null
  const [m] = l.machines.splice(i, 1)
  disposer(l)
  return m
}

export function ranger(l: Local, id: number): boolean {
  const m = enlever(l, id)
  if (m) l.reserve[m.type] = (l.reserve[m.type] ?? 0) + 1
  return !!m
}

/** Vendre rembourse la moitié. */
export function vendre(e: Etat, l: Local, id: number): boolean {
  const m = enlever(l, id)
  if (m) e.argent += MACHINES[m.type].prix / 2
  return !!m
}

/** La ligne offerte avec le local : une brique de chaque. */
export function installerLigneDeDepart(l: Local): void {
  const argent = { argent: Number.MAX_SAFE_INTEGER, ameliorations: {} } as Etat
  for (const type of Object.keys(PLACES) as TypeMachine[]) if (type !== 'regulateur') ajouter(argent, l, type)
}
