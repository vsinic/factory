// Les machines font parfois du bruit : sans entretien avant le soir, panne le lendemain.
import { LOCAL } from './donnees'
import { tirer } from './rng'
import type { Etat, Local, Machine } from './types'

/** À appeler une fois par soir. */
export function tirerPannes(e: Etat, l: Local): void {
  for (const m of l.machines) {
    if (m.alerte) m.panne = LOCAL.dureePanne
    m.alerte = !e.ameliorations.entretien && (m.type === 'turbine' || m.type === 'froid') && tirer(e) < LOCAL.chanceAlerte
  }
}

export function entretenir(e: Etat, m: Machine): boolean {
  if (!m.alerte || e.argent < LOCAL.prixEntretien) return false
  e.argent -= LOCAL.prixEntretien
  m.alerte = false
  return true
}
