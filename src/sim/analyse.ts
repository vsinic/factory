// Lit le labo pour l'expliquer au joueur : débits, étape qui ralentit, machines mal reliées. Ne change rien.
import { LOCAL, MACHINES, PAR_BOULE } from './donnees'
import { departs, duree, machineEn, PAS, tapisEn } from './local'
import type { Etat, Local, Machine, Stade, TypeMachine } from './types'

export const CHAINE: TypeMachine[] = ['lait', 'sucre', 'arome', 'pasteurisateur', 'cuve', 'turbine', 'froid', 'vitrine']

/** Machines que les tapis de `m` atteignent et qui acceptent ce qu'elle fabrique. */
export function destinations(l: Local, m: Machine): Machine[] {
  const produit = MACHINES[m.type].produit
  const trouvees = new Set<Machine>()
  if (!produit) return []
  for (const depart of departs(l, m)) {
    let { x, y } = depart
    for (let pas = 0; pas < LOCAL.largeur * LOCAL.hauteur; pas++) {
      const t = tapisEn(l, x, y)
      if (!t) break
      const [dx, dy] = PAS[t.dir]
      const arrivee = machineEn(l, x + dx, y + dy)
      if (arrivee) {
        if (arrivee !== m && MACHINES[arrivee.type].entrees[produit]) trouvees.add(arrivee)
        break
      }
      ;[x, y] = [x + dx, y + dy]
    }
  }
  return [...trouvees]
}

/** Unités par minute d'une machine qui tourne sans s'arrêter. */
export function debits(e: Etat, type: TypeMachine): { entrees: [Stade, number][]; sortie: number } {
  const { entrees, quantite } = MACHINES[type]
  const d = duree(e, type)
  return { entrees: (Object.entries(entrees) as [Stade, number][]).map(([s, n]) => [s, d ? n / d : 0]), sortie: d ? quantite / d : 0 }
}

export interface Analyse {
  /** Machines à qui il manque un ingrédient, ou dont le produit n'arrive nulle part. */
  malReliees: Machine[]
  /** Un produit est coincé devant une machine qui n'en veut pas, ou au bout d'un tapis. */
  bouches: boolean
  boulesParMinute: number
  /** L'étape la plus lente ; null si la chaîne est coupée. */
  goulot: TypeMachine | null
}

export function analyser(e: Etat, l: Local): Analyse {
  const recu = new Map<Machine, Set<Stade>>()
  for (const m of l.machines) for (const d of destinations(l, m)) {
    recu.set(d, (recu.get(d) ?? new Set()).add(MACHINES[m.type].produit!))
  }
  const reliee = (m: Machine) =>
    Object.keys(MACHINES[m.type].entrees).every(s => recu.get(m)?.has(s as Stade)) && (m.type === 'vitrine' || destinations(l, m).length > 0)
  const malReliees = l.machines.filter(m => !reliee(m))
  const bouches = l.tapis.some(t => {
    if (!t.lot) return false
    const [dx, dy] = PAS[t.dir]
    const m = machineEn(l, t.x + dx, t.y + dy)
    return m ? !MACHINES[m.type].entrees[t.lot.stade] : !tapisEn(l, t.x + dx, t.y + dy)
  })
  let [boules, goulot] = [Infinity, null as TypeMachine | null]
  for (const type of CHAINE) {
    const n = l.machines.filter(m => m.type === type && m.panne === 0 && reliee(m)).length
    if (n === 0) return { malReliees, bouches, boulesParMinute: 0, goulot: null }
    const produit = MACHINES[type].produit
    const debit = produit ? (n * debits(e, type).sortie) / PAR_BOULE[produit] : Infinity
    if (debit < boules - 1e-9) [boules, goulot] = [debit, type]
  }
  return { malReliees, bouches, boulesParMinute: boules, goulot }
}
