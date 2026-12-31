// Ce que l'interface appelle : relie la vente (camion.ts) et le labo (local.ts).
import { acheterBac, eteSuivant, jourSuivant, minuteVente, nouvellePartie, peutProduire } from './camion'
import { present } from './bonus'
import { COMPETENCES, REGLES } from './donnees'
import { minuteLocal, nouveauLocal } from './local'
import { installerLigneDeDepart } from './depart'
import { tirerPannes } from './pannes'
import { minuteTournee } from './tournee'
import type { Etat, Local } from './types'

export interface Partie { etat: Etat; local: Local }

export const creerPartie = (graine: number): Partie => ({ etat: nouvellePartie(graine), local: nouveauLocal() })

export function minute({ etat, local }: Partie): void {
  if (etat.phase !== 'journee') return
  if (etat.chapitre === 2) {
    minuteLocal(etat, local)
    minuteTournee(etat)
  }
  minuteVente(etat)
}

export function lendemain({ etat, local }: Partie): void {
  if (etat.phase !== 'soir') return
  if (etat.chapitre === 2) tirerPannes(etat, local)
  if (present(etat, 'gerard')) for (const m of local.machines) Object.assign(m, { alerte: false, panne: 0 })
  jourSuivant(etat)
}

export function acheterCompetence(e: Etat, id: string): boolean {
  const c = COMPETENCES.find(x => x.id === id)
  if (!c || e.competences.includes(id) || e.etoiles < c.cout) return false
  if (c.requiert && !e.competences.includes(c.requiert)) return false
  e.etoiles -= c.cout
  e.competences.push(id)
  return true
}

/** Dès que l'argent est là : le matin, ou pendant l'hiver. */
export function acheterLocal({ etat, local }: Partie): boolean {
  if ((etat.phase !== 'hiver' && etat.phase !== 'matin') || etat.chapitre !== 1 || etat.argent < REGLES.prixLocal) return false
  etat.argent -= REGLES.prixLocal
  etat.investi += REGLES.prixLocal
  etat.panneCamion = false
  etat.chapitre = 2
  etat.lieu = 'boutique'
  installerLigneDeDepart(etat, local)
  return true
}

export function commencerEte({ etat, local }: Partie): void {
  if (etat.phase !== 'hiver') return
  for (const m of local.machines) Object.assign(m, { entrees: {}, aromes: [], reste: 0, enCours: null, sortie: [], rendement: 0, alerte: false, panne: 0 })
  for (const t of local.tapis) t.lot = null
  eteSuivant(etat)
}

export { acheterBac, peutProduire }
