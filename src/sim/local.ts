// Le labo du chapitre 2 : machines et tapis sur une grille de 12 x 10.
import { LOCAL, MACHINES } from './donnees'
import { capacite } from './bonus'
import { stockTotal } from './camion'
import { tirer } from './rng'
import type { Dir, Etat, Local, Lot, Machine, Stade, Tapis, TypeMachine } from './types'

export const PAS: Record<Dir, [number, number]> = { N: [0, -1], E: [1, 0], S: [0, 1], O: [-1, 0] }

export const nouveauLocal = (): Local => ({ version: 2, machines: [], tapis: [], prochainId: 1 })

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
  l.machines.push({ id: l.prochainId++, type, x, y, entrees: {}, aromes: [], reste: 0, enCours: null, sortie: [], recette: 'vanille', rendement: 0, alerte: false, panne: 0 })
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

/** La ligne offerte avec le local : trois arrivages, puis pasteurisateur → cuve → turbine → froid → vitrine. */
export function installerLigneDeDepart(e: Etat, l: Local): void {
  const argent = e.argent
  e.argent = 10_000_000
  const tapis = (x: number, y: number, dir: Dir) => poserTapis(e, l, x, y, dir)
  poserMachine(e, l, 'lait', 0, 1)
  tapis(1, 1, 'E'); tapis(2, 1, 'E')
  poserMachine(e, l, 'sucre', 0, 4)
  tapis(1, 4, 'E'); tapis(2, 4, 'E'); tapis(3, 4, 'N'); tapis(3, 3, 'N')
  poserMachine(e, l, 'pasteurisateur', 3, 1)
  tapis(5, 1, 'E'); tapis(6, 1, 'E')
  poserMachine(e, l, 'cuve', 7, 1)
  tapis(7, 3, 'S'); tapis(7, 4, 'S')
  poserMachine(e, l, 'turbine', 7, 5)
  poserMachine(e, l, 'arome', 10, 5)
  tapis(9, 5, 'O')
  tapis(7, 6, 'S'); tapis(7, 7, 'O'); tapis(6, 7, 'O')
  poserMachine(e, l, 'froid', 4, 7)
  tapis(3, 7, 'O')
  poserMachine(e, l, 'vitrine', 0, 7)
  e.argent = argent
}

export function duree(e: Etat, type: TypeMachine): number {
  if (type === 'turbine' && e.competences.includes('labo1')) return 3
  if (type === 'cuve' && e.competences.includes('labo2')) return 2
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

/**
 * Les tapis qui partent de la machine : à côté d'elle, sans revenir vers elle. Un tapis qui ne fait que
 * longer la machine (alimenté par un autre, et pas tourné vers l'extérieur) n'en fait pas partie.
 */
export function departs(l: Local, m: Machine): Tapis[] {
  const trouves: Tapis[] = []
  for (const [x, y] of voisines(m)) {
    const t = tapisEn(l, x, y)
    if (!t) continue
    const [dx, dy] = PAS[t.dir]
    if (machineEn(l, x + dx, y + dy) === m) continue
    const dehors = machineEn(l, x - dx, y - dy) === m
    if (!dehors && l.tapis.some(a => a.x + PAS[a.dir][0] === x && a.y + PAS[a.dir][1] === y)) continue
    trouves.push(t)
  }
  return trouves
}

/** Les ingrédients qui donnent son parfum au produit. */
const PARFUMES: Stade[] = ['arome', 'glace', 'bac']

function accepte(e: Etat, m: Machine, lot: Lot): boolean {
  const besoin = MACHINES[m.type].entrees[lot.stade]
  if (!besoin || m.panne > 0) return false
  if (m.type === 'vitrine') return stockTotal(e) < capacite(e, 2)
  return (m.entrees[lot.stade] ?? 0) < besoin * 2
}

function donner(e: Etat, m: Machine, lot: Lot) {
  if (m.type === 'vitrine') { e.stock[lot.parfum]++; return }
  m.entrees[lot.stade] = (m.entrees[lot.stade] ?? 0) + 1
  if (PARFUMES.includes(lot.stade)) m.aromes.push(lot.parfum)
}

/** Les tapis avancent d'une case. On repasse tant que quelque chose bouge : une file pleine avance d'un bloc. */
function avancer(e: Etat, l: Local): void {
  const bouges = new Set<Tapis>()
  let encore = true
  while (encore) {
    encore = false
    for (const t of l.tapis) {
      if (!t.lot || bouges.has(t)) continue
      const [dx, dy] = PAS[t.dir]
      const m = machineEn(l, t.x + dx, t.y + dy)
      const suivant = m ? undefined : tapisEn(l, t.x + dx, t.y + dy)
      if (m && accepte(e, m, t.lot)) donner(e, m, t.lot)
      else if (suivant && !suivant.lot) {
        suivant.lot = { ...t.lot, age: 0 }
        bouges.add(suivant)
      } else continue
      t.lot = null
      encore = true
    }
  }
  for (const t of l.tapis) if (t.lot && !bouges.has(t)) t.lot.age++
}

/** Ce que coûte une unité sortie d'un arrivage. */
export const coutArrivage = (m: Machine): number =>
  m.type === 'lait' ? LOCAL.prixLait : m.type === 'sucre' ? LOCAL.prixSucre : m.type === 'arome' ? LOCAL.prixArome[m.recette] : 0

/** Lance un cycle si les ingrédients sont là et que la sortie n'est pas encombrée. */
function lancer(e: Etat, m: Machine): void {
  const { entrees, produit, quantite } = MACHINES[m.type]
  if (!produit || m.enCours || m.sortie.length >= quantite) return
  const besoins = Object.entries(entrees) as [Stade, number][]
  if (besoins.some(([s, n]) => (m.entrees[s] ?? 0) < n) || e.argent < coutArrivage(m)) return
  e.argent -= coutArrivage(m)
  for (const [s, n] of besoins) m.entrees[s] = (m.entrees[s] ?? 0) - n
  const parfum = PARFUMES.some(s => entrees[s]) ? m.aromes.shift() ?? 'vanille' : m.recette
  m.enCours = { stade: produit, parfum, age: 0 }
  m.reste = duree(e, m.type)
}

/** Avance le labo d'UNE minute. Ordre fixe : fins de cycle, tapis, sorties, nouveaux cycles. */
export function minuteLocal(e: Etat, l: Local): void {
  for (const m of l.machines) {
    if (m.panne > 0) { m.panne--; continue }
    if (!m.enCours) continue
    m.reste--
    if (m.reste > 0) continue
    for (let i = 0; i < MACHINES[m.type].quantite; i++) m.sortie.push({ ...m.enCours })
    m.enCours = null
    m.reste = 0
  }
  avancer(e, l)
  if (e.competences.includes('labo3')) avancer(e, l)
  for (const m of l.machines) {
    const t = m.sortie.length ? departs(l, m).find(d => !d.lot) : undefined
    if (t) t.lot = m.sortie.shift()!
  }
  for (const m of l.machines) {
    if (m.panne === 0) lancer(e, m)
    if (m.type !== 'vitrine') m.rendement += ((m.enCours ? 1 : 0) - m.rendement) / 30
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
