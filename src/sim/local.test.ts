import { describe, expect, it } from 'vitest'
import { analyser } from './analyse'
import { nouvellePartie } from './camion'
import { ETAPES } from './etapes'
import { minuteLocal, nouveauLocal, poserTapis, tapisEn } from './local'
import { poserSorte } from './sortes'
import { installerLigneDeDepart } from './depart'
import { completerLocal } from './migration'
import type { Etat, Local } from './types'

const depart = () => {
  const e = nouvellePartie(1); const l = nouveauLocal()
  installerLigneDeDepart(e, l)
  e.argent = 10_000_000
  e.stock.vanille = 0
  return { e, l }
}
const jouer = (e: Etat, l: Local, minutes: number) => { for (let i = 0; i < minutes; i++) minuteLocal(e, l) }
/** Boules produites sur 300 minutes, une fois la chaîne remplie. */
const cadence = (e: Etat, l: Local) => {
  jouer(e, l, 100)
  e.stock.vanille = 0
  jouer(e, l, 300)
  return e.stock.vanille / 300
}

describe('labo', () => {
  it('la ligne offerte est bien reliée, et la cuve la ralentit', () => {
    const { e, l } = depart()
    expect(analyser(e, l)).toEqual({ malReliees: [], bouches: false, boulesParMinute: 1 / 3, goulot: 'cuve' })
  })
  it('elle produit ce que l’analyse annonce', () => {
    const { e, l } = depart()
    expect(cadence(e, l)).toBeCloseTo(1 / 3, 1)
  })
  it('une 2e cuve en parallèle déplace le goulot vers la turbine', () => {
    const p = ETAPES.find(x => x.id === 'grandlabo')!.creer(1)
    expect(analyser(p.etat, p.local)).toMatchObject({ malReliees: [], boulesParMinute: 0.5, goulot: 'turbine' })
    p.etat.competences = []
    p.etat.stock.vanille = 0
    p.etat.argent = 10_000_000
    expect(cadence(p.etat, p.local)).toBeCloseTo(0.5, 1)
  })
  it('chaque unité d’arrivage est payée, et rien ne tourne sans argent', () => {
    const { e, l } = depart()
    e.argent = 0
    jouer(e, l, 100)
    expect(e.stock.vanille).toBe(0)
    expect(e.argent).toBe(0)
  })
  it('le parfum de l’arrivage d’arômes arrive jusqu’au stock', () => {
    const { e, l } = depart()
    l.machines.find(m => m.type === 'arome')!.recette = 'fraise'
    e.stock.fraise = 0
    jouer(e, l, 200)
    expect(e.stock.fraise).toBeGreaterThan(20)
    expect(e.stock.vanille).toBe(0)
  })
  it('un répartiteur alterne entre ses sorties, une fusion entre ses entrées', () => {
    const e = nouvellePartie(1); const l = nouveauLocal(); e.argent = 10_000_000
    poserSorte(e, l, 'repartiteur', 2, 2)
    for (const [x, y, dir] of [[1, 2, 'E'], [2, 1, 'N'], [3, 2, 'E'], [2, 3, 'S']] as const) poserTapis(e, l, x, y, dir)
    const sortis: number[] = []
    for (let i = 0; i < 3; i++) {
      tapisEn(l, 2, 2)!.lot = { stade: 'lait', parfum: 'vanille', age: 0 }
      minuteLocal(e, l)
      sortis.push(l.tapis.filter(t => !t.sorte && t.lot).length)
    }
    expect(sortis).toEqual([1, 2, 3])
    poserSorte(e, l, 'fusion', 6, 6)
    poserTapis(e, l, 5, 6, 'E'); poserTapis(e, l, 6, 5, 'S')
    const passes: string[] = []
    for (let i = 0; i < 4; i++) {
      tapisEn(l, 5, 6)!.lot ??= { stade: 'lait', parfum: 'vanille', age: 0 }
      tapisEn(l, 6, 5)!.lot ??= { stade: 'sucre', parfum: 'vanille', age: 0 }
      minuteLocal(e, l)
      passes.push(tapisEn(l, 6, 6)!.lot!.stade)
      tapisEn(l, 6, 6)!.lot = null
    }
    expect(passes).toEqual(['lait', 'sucre', 'lait', 'sucre'])
  })
  it('un tapis qui ne mène nulle part est signalé bouché', () => {
    const { e, l } = depart()
    l.machines = l.machines.filter(m => m.type !== 'cuve')
    poserTapis(e, l, 6, 1, 'N')
    l.tapis.find(t => t.x === 6 && t.y === 1)!.lot = { stade: 'mix', parfum: 'vanille', age: 0 }
    expect(analyser(e, l)).toMatchObject({ bouches: true, goulot: null })
  })
  it('un ancien local est remplacé par la nouvelle ligne, le surplus remboursé', () => {
    const p = ETAPES.find(x => x.id === 'local')!.creer(1)
    p.local = { machines: [{ type: 'pasteurisateur' }, { type: 'cuve' }, { type: 'cuve' }, { type: 'turbine' }, { type: 'froid' }, { type: 'vitrine' }], tapis: [1, 2, 3, 4] } as unknown as Local
    const argent = p.etat.argent
    completerLocal(p)
    expect(p.local.version).toBe(2)
    expect(p.etat.argent).toBe(argent + 100000)
    expect(analyser(p.etat, p.local).goulot).toBe('cuve')
  })
})
