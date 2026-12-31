// Lit le labo pour l'expliquer au joueur : débits, étage qui ralentit, briques manquantes.
import { MACHINES, PAR_BOULE } from './donnees'
import { duree, quantite } from './local'
import type { Etat, Local, Stade, TypeMachine } from './types'

export const CHAINE: TypeMachine[] = ['lait', 'sucre', 'arome', 'pasteurisateur', 'cuve', 'turbine', 'froid', 'vitrine']

/** Unités par minute d'une brique qui tourne sans s'arrêter. */
export function debits(e: Etat, type: TypeMachine): { entrees: [Stade, number][]; sortie: number } {
  const { entrees } = MACHINES[type]
  const d = duree(e, type)
  return { entrees: (Object.entries(entrees) as [Stade, number][]).map(([s, n]) => [s, d ? n / d : 0]), sortie: d ? quantite(e, type) / d : 0 }
}

export interface Analyse {
  /** Les familles dont aucune brique ne marche. */
  manque: TypeMachine[]
  boulesParMinute: number
  /** L'étage le plus lent ; null s'il manque quelque chose. */
  goulot: TypeMachine | null
}

export function analyser(e: Etat, l: Local): Analyse {
  const manque: TypeMachine[] = []
  let [boules, goulot] = [Infinity, null as TypeMachine | null]
  for (const type of CHAINE) {
    const n = l.machines.filter(m => m.type === type && m.panne === 0).length
    if (n === 0) { manque.push(type); continue }
    const produit = MACHINES[type].produit
    const debit = produit ? (n * debits(e, type).sortie) / PAR_BOULE[produit] : Infinity
    if (debit < boules - 1e-9) [boules, goulot] = [debit, type]
  }
  return manque.length ? { manque, boulesParMinute: 0, goulot: null } : { manque, boulesParMinute: boules, goulot }
}
