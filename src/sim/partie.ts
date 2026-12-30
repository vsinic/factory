// Ce que l'interface appelle : relie la vente (camion.ts) et le labo (local.ts).
import { acheterBac, eteSuivant, jourSuivant, minuteVente, nouvellePartie, peutProduire } from './camion'
import { COMPETENCES, REGLES } from './donnees'
import { installerLigneDeDepart, minuteLocal, nouveauLocal, tirerPannes } from './local'
import type { Etat, Local } from './types'

export interface Partie { etat: Etat; local: Local }

export const creerPartie = (graine: number): Partie => ({ etat: nouvellePartie(graine), local: nouveauLocal() })

export function minute({ etat, local }: Partie): void {
  if (etat.phase !== 'journee') return
  if (etat.chapitre === 2) minuteLocal(etat, local)
  minuteVente(etat)
}

export function lendemain({ etat, local }: Partie): void {
  if (etat.phase !== 'soir') return
  if (etat.chapitre === 2) tirerPannes(etat, local)
  jourSuivant(etat)
}

export function acheterCompetence(e: Etat, id: string): boolean {
  const c = COMPETENCES.find(x => x.id === id)
  if (!c || e.phase !== 'hiver' || e.competences.includes(id) || e.etoiles < c.cout) return false
  if (c.requiert && !e.competences.includes(c.requiert)) return false
  e.etoiles -= c.cout
  e.competences.push(id)
  return true
}

export function acheterLocal({ etat, local }: Partie): boolean {
  if (etat.phase !== 'hiver' || etat.chapitre !== 1 || etat.argent < REGLES.prixLocal) return false
  etat.argent -= REGLES.prixLocal
  etat.chapitre = 2
  etat.lieu = 'boutique'
  installerLigneDeDepart(etat, local)
  return true
}

export function commencerEte({ etat, local }: Partie): void {
  if (etat.phase !== 'hiver') return
  for (const m of local.machines) Object.assign(m, { reste: 0, enCours: null, sortie: null, alerte: false, panne: 0 })
  for (const t of local.tapis) t.lot = null
  local.lotsFondus = 0
  eteSuivant(etat)
}

export { acheterBac, peutProduire }
