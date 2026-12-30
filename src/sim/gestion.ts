// Les décisions du joueur : atelier, équipe, coup de main pendant la journée.
import { niveau } from './bonus'
import { AMELIORATIONS, PARFUMS, PLACES_EQUIPE, REGLES, SALARIES, type Salarie } from './donnees'
import type { Etat, IdAmelioration, IdSalarie } from './types'

export const prixAmelioration = (e: Etat, id: IdAmelioration): number | null =>
  AMELIORATIONS.find(a => a.id === id)?.prix[niveau(e, id)] ?? null

export function ameliorer(e: Etat, id: IdAmelioration): boolean {
  const prix = prixAmelioration(e, id)
  if (prix === null || e.argent < prix) return false
  e.argent -= prix
  e.investi += prix
  e.ameliorations[id] = niveau(e, id) + 1
  return true
}

export const disponible = (e: Etat, s: Salarie) => e.chapitre >= s.chapitre && (e.ete > 1 || e.jour >= s.des)

/** L'équipe se change quand la boutique est fermée. */
export function engager(e: Etat, id: IdSalarie): boolean {
  const s = SALARIES.find(x => x.id === id)
  if (!s || e.phase === 'journee' || !disponible(e, s) || e.equipe.includes(id)) return false
  if (e.equipe.length >= PLACES_EQUIPE[e.chapitre]) return false
  e.equipe.push(id)
  return true
}

export function remercier(e: Etat, id: IdSalarie): boolean {
  if (e.phase === 'journee' || !e.equipe.includes(id)) return false
  e.equipe = e.equipe.filter(x => x !== id)
  return true
}

/** Une fois par jour : tout le monde est servi en une minute. */
export function coupDeFeu(e: Etat): boolean {
  const j = e.journee
  if (e.phase !== 'journee' || !j || j.coupDeFeu !== undefined) return false
  j.coupDeFeu = REGLES.dureeCoupDeFeu
  j.service = Math.min(j.service, 1)
  return true
}

/** Une boule offerte à un client qui attend : il reprend patience. Une fois par client. */
export function offrirGouter(e: Etat, client: number): boolean {
  const j = e.journee
  const c = j?.file.find(x => x.id === client)
  if (e.phase !== 'journee' || !j || !c || c.goute || (j.service > 0 && j.file[0] === c)) return false
  const parfum = PARFUMS.reduce((a, b) => (e.stock[a] >= e.stock[b] ? a : b))
  if (e.stock[parfum] < 1) return false
  e.stock[parfum]--
  c.goute = true
  c.attente = 0
  return true
}
