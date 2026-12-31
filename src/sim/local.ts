// Le labo du chapitre 2 : des briques qui s'emboîtent, étage par étage. Ce qu'une brique fabrique
// passe tout seul à l'étage suivant.
import { LOCAL, MACHINES } from './donnees'
import { capacite } from './bonus'
import { bride } from './regulateur'
import { stockTotal } from './camion'
import type { Etat, Local, Machine, Parfum, Stade, TypeMachine } from './types'

export const nouveauLocal = (): Local => ({ version: 3, machines: [], prochainId: 1, reserve: {}, tampons: {} })

export const nombreDe = (l: Local, type: TypeMachine) => l.machines.filter(m => m.type === type).length

export function duree(e: Etat, type: TypeMachine): number {
  if (type === 'turbine' && e.competences.includes('labo1')) return 3
  if (type === 'cuve' && e.competences.includes('labo2')) return 2
  if (type === 'pasteurisateur' && e.ameliorations.melangeur) return 1
  if (type === 'froid' && e.ameliorations.refroidisseur) return 1
  return MACHINES[type].duree
}

/** Combien d'unités sortent d'un cycle. */
export const quantite = (e: Etat, type: TypeMachine) =>
  MACHINES[type].quantite + (type === 'turbine' && e.competences.includes('labo4') ? 1 : 0)

/** Ce que coûte une unité sortie d'un arrivage. */
export function coutArrivage(e: Etat, m: Machine): number {
  const remise = 1 - 0.25 * (e.ameliorations.fournisseur ?? 0)
  if (m.type === 'lait') return Math.round(LOCAL.prixLait * remise)
  if (m.type === 'sucre') return Math.round(LOCAL.prixSucre * remise)
  if (m.type !== 'arome') return 0
  return Math.round(LOCAL.prixArome[m.recette] * (e.competences.includes('labo3') ? 0.75 : 1))
}

/** Place entre deux étages : deux cycles d'avance pour chaque brique qui s'en sert. */
const place = (l: Local, stade: Stade) =>
  l.machines.reduce((s, m) => s + (MACHINES[m.type].entrees[stade] ?? 0) * 2, 0)

/** Ce qui est fini descend à l'étage suivant, tant qu'il y a de la place. */
function livrer(e: Etat, l: Local, m: Machine) {
  const stade = MACHINES[m.type].produit
  if (!stade) return
  const tampon = (l.tampons[stade] ??= [])
  while (m.sortie.length && tampon.length < place(l, stade)) tampon.push(m.sortie.shift()!)
}

/** La vitrine met les boules en stock, tant qu'il en reste la place. */
function servirVitrine(e: Etat, l: Local) {
  if (!nombreDe(l, 'vitrine')) return
  const bacs = (l.tampons.bac ??= [])
  while (bacs.length && stockTotal(e) < capacite(e, 2)) e.stock[bacs.shift()!]++
}

/** Lance un cycle si les ingrédients sont là et que la sortie n'est pas encombrée. */
function lancer(e: Etat, l: Local, m: Machine): void {
  const { entrees, produit } = MACHINES[m.type]
  if (!produit || m.enCours || m.sortie.length >= quantite(e, m.type)) return
  if (m.type === 'arome' && bride(e, l, m.recette)) return
  const besoins = Object.entries(entrees) as [Stade, number][]
  const cout = coutArrivage(e, m)
  if (besoins.some(([s, n]) => (l.tampons[s]?.length ?? 0) < n) || e.argent < cout) return
  e.argent -= cout
  let parfum: Parfum = m.recette
  for (const [s, n] of besoins) {
    const pris = l.tampons[s]!.splice(0, n)
    if (s === 'arome' || s === 'glace') parfum = pris[0] // ce qui donne son goût au produit
  }
  m.enCours = parfum
  m.reste = duree(e, m.type)
}

/** Avance le labo d'UNE minute. Ordre fixe : fins de cycle, livraisons, nouveaux cycles. */
export function minuteLocal(e: Etat, l: Local): void {
  for (const m of l.machines) {
    if (m.panne > 0) { m.panne--; continue }
    if (!m.enCours) continue
    m.reste--
    if (m.reste > 0) continue
    for (let i = 0; i < quantite(e, m.type); i++) m.sortie.push(m.enCours)
    m.enCours = null
    m.reste = 0
  }
  for (const m of l.machines) livrer(e, l, m)
  servirVitrine(e, l)
  for (const m of l.machines) {
    if (m.panne === 0) lancer(e, l, m)
    if (MACHINES[m.type].produit) m.rendement += ((m.enCours ? 1 : 0) - m.rendement) / 30
  }
}
