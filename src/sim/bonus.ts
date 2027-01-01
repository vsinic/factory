// Tout ce que l'équipe, l'atelier, les talents et les événements changent aux règles de vente.
import {
  EVENEMENTS, LOYER, PARFUMS, PART_PROMO, PRIX_BAC, REGLES, SALARIES, SUPPLEMENT_PARFUM,
} from './donnees'
import type { Client, Etat, IdAmelioration, IdSalarie, Parfum } from './types'

export const talent = (e: Etat, id: string) => e.competences.includes(id)
export const niveau = (e: Etat, id: IdAmelioration) => e.ameliorations[id] ?? 0

/** Engagé ET au travail aujourd'hui. */
export function present(e: Etat, id: IdSalarie): boolean {
  if (!e.equipe.includes(id)) return false
  if (id === 'leo') return e.evenement !== 'vagues'
  if (id === 'ines') return e.jour <= 8
  return true
}

export const capacite = (e: Etat, chapitre = e.chapitre) =>
  REGLES.capaciteStock[chapitre] + 80 * niveau(e, 'glaciere') + (chapitre === 2 ? 800 * niveau(e, 'agrandissement') : 0)
export const fileMax = (e: Etat) => (talent(e, 'vente2') ? 9 : REGLES.fileMax) + 2 * niveau(e, 'comptoir')
export const prixBac = (e: Etat, p: Parfum) => Math.round(PRIX_BAC[p] * (e.evenement === 'promo' ? PART_PROMO : 1))
export const loyer = (e: Etat) => Math.round(LOYER[e.lieu] * (present(e, 'kevin') ? 0.5 : 1))
export const salaires = (e: Etat) => SALARIES.reduce((s, x) => s + (present(e, x.id) ? x.salaire : 0), 0)

export function dureeService(e: Etat): number {
  if ((e.journee?.coupDeFeu ?? 0) > 0) return 1
  const base = talent(e, 'vente1') ? 2 : REGLES.dureeService
  return Math.max(1, base - niveau(e, 'cuilleres') - (present(e, 'sam') ? 1 : 0) + (present(e, 'maite') ? 1 : 0))
}

export function patience(e: Etat): number {
  return (talent(e, 'vente3') ? 25 : REGLES.patience) + 5 * niveau(e, 'parasols')
    + (present(e, 'gerard') ? 5 : 0) - (e.evenement === 'guepes' ? 5 : 0)
}

export function perteNuit(e: Etat): number {
  if (present(e, 'ines')) return 0
  return Math.max(0, REGLES.perteNuit * (1 - 0.5 * niveau(e, 'isolation')) + (present(e, 'kevin') ? 0.05 : 0))
}

/** Multiplie le nombre de clients. */
export function affluence(e: Etat, minute: number): number {
  const parfumsEnPlus = PARFUMS.filter(p => SUPPLEMENT_PARFUM[p] !== undefined && niveau(e, p as IdAmelioration) > 0 && !e.parfumsCoupes.includes(p)).length
  const v = EVENEMENTS.find(x => x.id === e.evenement)
  const actif = v && (!v.heures || (minute >= v.heures[0] && minute < v.heures[1]))
  return (1 + 0.1 * niveau(e, 'enseigne')) * (1 + 0.05 * parfumsEnPlus)
    * (present(e, 'leo') ? 1.2 : 1) * (talent(e, 'vente4') ? 1.15 : 1) * (present(e, 'gerard') ? 0.95 : 1) * ((actif && v.lieux[e.lieu]) || 1)
}

/** Ce que paie un client. */
export const addition = (e: Etat, c: Client) =>
  c.boules * (e.prix + (SUPPLEMENT_PARFUM[c.parfum] ?? 0) + (present(e, 'maite') ? 40 : 0) + 10 * niveau(e, 'pourboires') + (talent(e, 'carnet4') ? 30 : 0)) + (c.extra ?? 0)
