// Lit le labo pour l'expliquer au joueur : débit, étape qui ralentit, machines mal reliées. Ne change rien.
import { LOCAL } from './donnees'
import { duree, ENTREE, machineEn, PAS, PRODUIT, tapisEn, voisines } from './local'
import type { Etat, Local, Machine, TypeMachine } from './types'

export const CHAINE: TypeMachine[] = ['pasteurisateur', 'cuve', 'turbine', 'froid', 'vitrine']

/** Machines que les tapis de `m` atteignent et qui acceptent ce qu'elle fabrique. */
export function destinations(l: Local, m: Machine): Machine[] {
  const trouvees = new Set<Machine>()
  if (m.type === 'vitrine') return []
  for (const [x0, y0] of voisines(m)) {
    let [x, y] = [x0, y0]
    for (let pas = 0; pas < LOCAL.largeur * LOCAL.hauteur; pas++) {
      const t = tapisEn(l, x, y)
      if (!t) break
      const [dx, dy] = PAS[t.dir]
      const arrivee = machineEn(l, x + dx, y + dy)
      if (arrivee) {
        if (arrivee !== m && ENTREE[arrivee.type] === PRODUIT[m.type]) trouvees.add(arrivee)
        break
      }
      ;[x, y] = [x + dx, y + dy]
    }
  }
  return [...trouvees]
}

export interface Analyse {
  /** Machines qui ne reçoivent rien, ou dont le produit n'arrive nulle part. */
  malReliees: Machine[]
  boulesParHeure: number
  /** L'étape la plus lente ; null si la chaîne est coupée. */
  goulot: TypeMachine | null
}

export function analyser(e: Etat, l: Local): Analyse {
  const recoivent = new Set(l.machines.flatMap(m => destinations(l, m)))
  const reliee = (m: Machine) =>
    (m.type === 'pasteurisateur' || recoivent.has(m)) && (m.type === 'vitrine' || destinations(l, m).length > 0)
  const malReliees = l.machines.filter(m => !reliee(m))
  let [lots, goulot] = [Infinity, null as TypeMachine | null]
  for (const type of CHAINE) {
    const n = l.machines.filter(m => m.type === type && m.panne === 0 && reliee(m)).length
    if (n === 0) return { malReliees, boulesParHeure: 0, goulot: null }
    const debit = type === 'vitrine' ? Infinity : (n * 60) / duree(e, type)
    if (debit < lots) [lots, goulot] = [debit, type]
  }
  return { malReliees, boulesParHeure: Math.round(lots * LOCAL.boulesParLot), goulot }
}
