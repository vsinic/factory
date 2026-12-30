// Le labo du chapitre 2 : machines et tapis sur une grille de 12 x 10.
import { LOCAL, MACHINES } from './donnees'
import { capacite } from './bonus'
import { stockTotal } from './camion'
import { tirer } from './rng'
import type { Dir, Etat, Local, Lot, Machine, Stade, Tapis, TypeMachine } from './types'

export const PAS: Record<Dir, [number, number]> = { N: [0, -1], E: [1, 0], S: [0, 1], O: [-1, 0] }
/** Ce que chaque machine accepte en entrée. null : le pasteurisateur ne prend rien sur les tapis. */
export const ENTREE: Record<TypeMachine, Stade | null> = { pasteurisateur: null, cuve: 'mix', turbine: 'mur', froid: 'molle', vitrine: 'bac' }
export const PRODUIT: Record<TypeMachine, Stade> = { pasteurisateur: 'mix', cuve: 'mur', turbine: 'molle', froid: 'bac', vitrine: 'bac' }

export const nouveauLocal = (): Local => ({ machines: [], tapis: [], prochainId: 1, lotsFondus: 0 })

export function machineEn(l: Local, x: number, y: number): Machine | undefined {
  return l.machines.find(m => x >= m.x && x < m.x + MACHINES[m.type].l && y >= m.y && y < m.y + MACHINES[m.type].h)
}
export const tapisEn = (l: Local, x: number, y: number) => l.tapis.find(t => t.x === x && t.y === y)

export function libre(l: Local, x: number, y: number, larg: number, haut: number): boolean {
  if (x < 0 || y < 0 || x + larg > LOCAL.largeur || y + haut > LOCAL.hauteur) return false
  for (let i = x; i < x + larg; i++)
    for (let j = y; j < y + haut; j++) if (machineEn(l, i, j) || tapisEn(l, i, j)) return false
  return true
}

export function poserMachine(e: Etat, l: Local, type: TypeMachine, x: number, y: number): boolean {
  const d = MACHINES[type]
  if (e.argent < d.prix || !libre(l, x, y, d.l, d.h)) return false
  e.argent -= d.prix
  l.machines.push({ id: l.prochainId++, type, x, y, reste: 0, enCours: null, sortie: null, recette: 'vanille', alerte: false, panne: 0 })
  return true
}

/** Sur une case déjà occupée par un tapis : change sa direction, gratuitement. */
export function poserTapis(e: Etat, l: Local, x: number, y: number, dir: Dir): boolean {
  const deja = tapisEn(l, x, y)
  if (deja) { deja.dir = dir; return true }
  if (e.argent < LOCAL.prixTapis || !libre(l, x, y, 1, 1)) return false
  e.argent -= LOCAL.prixTapis
  l.tapis.push({ x, y, dir, lot: null })
  return true
}

/** Démolir rembourse la moitié. Le lot présent est perdu. */
export function demolir(e: Etat, l: Local, x: number, y: number): boolean {
  const t = tapisEn(l, x, y)
  if (t) { l.tapis.splice(l.tapis.indexOf(t), 1); e.argent += LOCAL.prixTapis / 2; return true }
  const m = machineEn(l, x, y)
  if (m) { l.machines.splice(l.machines.indexOf(m), 1); e.argent += MACHINES[m.type].prix / 2; return true }
  return false
}

/** La ligne offerte avec le local : pasteurisateur → cuve → turbine → froid → vitrine. */
export function installerLigneDeDepart(e: Etat, l: Local): void {
  const argent = e.argent
  e.argent = 10_000_000
  poserMachine(e, l, 'pasteurisateur', 0, 0)
  poserTapis(e, l, 2, 0, 'E')
  poserMachine(e, l, 'cuve', 3, 0)
  poserTapis(e, l, 5, 0, 'E')
  poserMachine(e, l, 'turbine', 6, 0)
  poserTapis(e, l, 8, 0, 'E')
  poserMachine(e, l, 'froid', 9, 0)
  poserTapis(e, l, 11, 0, 'S')
  poserMachine(e, l, 'vitrine', 9, 1)
  e.argent = argent
}

export function duree(e: Etat, type: TypeMachine): number {
  if (type === 'turbine' && e.competences.includes('labo1')) return 15
  if (type === 'cuve' && e.competences.includes('labo2')) return 45
  return MACHINES[type].duree
}

/** Cases voisines d'une machine, dans un ordre fixe : haut, droite, bas, gauche. */
export function voisines(m: Machine): [number, number][] {
  const { l, h } = MACHINES[m.type]
  const c: [number, number][] = []
  for (let i = 0; i < l; i++) c.push([m.x + i, m.y - 1])
  for (let j = 0; j < h; j++) c.push([m.x + l, m.y + j])
  for (let i = 0; i < l; i++) c.push([m.x + i, m.y + h])
  for (let j = 0; j < h; j++) c.push([m.x - 1, m.y + j])
  return c
}

function accepte(e: Etat, m: Machine, lot: Lot): boolean {
  if (ENTREE[m.type] !== lot.stade || m.panne > 0) return false
  if (m.type === 'vitrine') return stockTotal(e) + LOCAL.boulesParLot <= capacite(e, 2)
  return !m.enCours && !m.sortie
}

function donner(e: Etat, m: Machine, lot: Lot) {
  if (m.type === 'vitrine') { e.stock[lot.parfum] += LOCAL.boulesParLot; return }
  m.enCours = lot
  m.reste = duree(e, m.type)
}

/** Avance le labo d'UNE minute. Ordre fixe : machines, sorties, fraîcheur, tapis. */
export function minuteLocal(e: Etat, l: Local): void {
  // 1. les machines travaillent
  for (const m of l.machines) {
    if (m.panne > 0) { m.panne--; continue }
    if (m.enCours) {
      m.reste--
      if (m.reste <= 0) {
        m.sortie = { stade: PRODUIT[m.type], parfum: m.enCours.parfum, fraicheur: LOCAL.fraicheur[e.meteo], age: 0 }
        m.enCours = null
        m.reste = 0
      }
    } else if (m.type === 'pasteurisateur' && !m.sortie && e.argent >= LOCAL.coutRecette[m.recette]) {
      e.argent -= LOCAL.coutRecette[m.recette]
      m.enCours = { stade: 'mix', parfum: m.recette, fraicheur: 0, age: 0 }
      m.reste = duree(e, m.type)
    }
  }
  // 2. les produits finis montent sur un tapis voisin qui ne revient pas vers la machine
  for (const m of l.machines) {
    if (!m.sortie) continue
    for (const [x, y] of voisines(m)) {
      const t = tapisEn(l, x, y)
      if (!t || t.lot) continue
      const [dx, dy] = PAS[t.dir]
      if (machineEn(l, x + dx, y + dy) === m) continue
      t.lot = m.sortie
      m.sortie = null
      break
    }
  }
  // 3. seule la glace molle fond (sur un tapis ou en attente de tapis)
  const fondre = (lot: Lot | null): Lot | null => {
    if (!lot || lot.stade !== 'molle') return lot
    lot.fraicheur--
    if (lot.fraicheur > 0) return lot
    l.lotsFondus++
    return null
  }
  for (const m of l.machines) m.sortie = fondre(m.sortie)
  for (const t of l.tapis) t.lot = fondre(t.lot)
  // 4. les tapis avancent
  const delai = e.competences.includes('labo3') ? 1 : LOCAL.minutesParCase
  const recus = new Set<Tapis>()
  for (const t of l.tapis) {
    if (!t.lot || recus.has(t)) continue
    t.lot.age++
    if (t.lot.age < delai) continue
    const [dx, dy] = PAS[t.dir]
    const m = machineEn(l, t.x + dx, t.y + dy)
    if (m) {
      if (accepte(e, m, t.lot)) { donner(e, m, t.lot); t.lot = null }
      continue
    }
    const suivant = tapisEn(l, t.x + dx, t.y + dy)
    if (suivant && !suivant.lot) {
      suivant.lot = { ...t.lot, age: 0 }
      t.lot = null
      recus.add(suivant)
    }
  }
}

/** À appeler une fois par soir. */
export function tirerPannes(e: Etat, l: Local): void {
  for (const m of l.machines) {
    if (m.alerte) m.panne = LOCAL.dureePanne
    m.alerte = (m.type === 'turbine' || m.type === 'froid') && tirer(e) < LOCAL.chanceAlerte
  }
}

export function entretenir(e: Etat, m: Machine): boolean {
  if (!m.alerte || e.argent < LOCAL.prixEntretien) return false
  e.argent -= LOCAL.prixEntretien
  m.alerte = false
  return true
}
