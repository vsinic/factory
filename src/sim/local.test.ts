import { describe, expect, it } from 'vitest'
import { analyser } from './analyse'
import { ajouter, installerLigneDeDepart, ranger, vendre } from './briques'
import { nouvellePartie } from './camion'
import { ETAPES } from './etapes'
import { minuteLocal, nouveauLocal } from './local'
import { completerLocal } from './migration'
import type { Etat, Local } from './types'

const depart = () => {
  const e = nouvellePartie(1); const l = nouveauLocal()
  installerLigneDeDepart(l)
  e.argent = 10_000_000
  e.stock.vanille = 0
  return { e, l }
}
const jouer = (e: Etat, l: Local, minutes: number) => { for (let i = 0; i < minutes; i++) minuteLocal(e, l) }
/** Boules produites par minute, une fois la chaîne remplie. */
const cadence = (e: Etat, l: Local) => {
  jouer(e, l, 100)
  e.stock.vanille = 0
  jouer(e, l, 300)
  return e.stock.vanille / 300
}

describe('labo en briques', () => {
  it('la ligne offerte est complète, et la cuve la ralentit', () => {
    const { e, l } = depart()
    expect(analyser(e, l)).toEqual({ manque: [], boulesParMinute: 1 / 3, goulot: 'cuve' })
    expect(cadence(e, l)).toBeCloseTo(1 / 3, 1)
  })
  it('une 2e cuve à côté accélère, jusqu’à la turbine', () => {
    const { e, l } = depart()
    ajouter(e, l, 'cuve')
    expect(analyser(e, l)).toMatchObject({ boulesParMinute: 0.5, goulot: 'turbine' })
    expect(cadence(e, l)).toBeCloseTo(0.5, 1)
  })
  it('le parfum de l’arrivage d’arômes arrive jusqu’au stock', () => {
    const { e, l } = depart()
    l.machines.find(m => m.type === 'arome')!.recette = 'fraise'
    e.stock.fraise = 0
    jouer(e, l, 200)
    expect(e.stock.fraise).toBeGreaterThan(20)
    expect(e.stock.vanille).toBe(0)
  })
  it('les talents et l’atelier accélèrent vraiment le labo', () => {
    const { e, l } = depart()
    e.competences = ['labo2', 'labo4']
    expect(analyser(e, l)).toMatchObject({ boulesParMinute: 0.5, goulot: 'cuve' })
    e.ameliorations.refroidisseur = 1
    ajouter(e, l, 'cuve')
    expect(analyser(e, l)).toMatchObject({ boulesParMinute: 0.75, goulot: 'turbine' })
    expect(cadence(e, l)).toBeCloseTo(0.75, 1)
  })
  it('rien ne tourne sans argent', () => {
    const { e, l } = depart()
    e.argent = 0
    jouer(e, l, 100)
    expect(e.stock.vanille).toBe(0)
  })
  it('ranger puis remettre est gratuit, vendre rend la moitié', () => {
    const { e, l } = depart()
    const id = l.machines.find(m => m.type === 'cuve')!.id
    const argent = e.argent
    ranger(l, id)
    expect(analyser(e, l).manque).toEqual(['cuve'])
    ajouter(e, l, 'cuve')
    expect(e.argent).toBe(argent)
    vendre(e, l, l.machines.find(m => m.type === 'cuve')!.id)
    expect(e.argent).toBe(argent + 50000)
  })
  it('jamais plus de quatre briques d’une famille', () => {
    const { e, l } = depart()
    for (let i = 0; i < 6; i++) ajouter(e, l, 'cuve')
    expect(l.machines.filter(m => m.type === 'cuve').length).toBe(4)
  })
  it('un labo à tapis devient des briques : machines gardées, tapis remboursés', () => {
    const p = ETAPES.find(x => x.id === 'local')!.creer(1)
    const types = ['lait', 'sucre', 'arome', 'pasteurisateur', 'cuve', 'cuve', 'turbine', 'froid', 'vitrine']
    p.local = { version: 2, machines: types.map(type => ({ type })), tapis: Array(20).fill({}), reserve: { cuve: 1 } } as unknown as Local
    const argent = p.etat.argent
    completerLocal(p)
    expect(p.local.version).toBe(3)
    expect(p.local.machines.length).toBe(9)
    expect(p.local.reserve.cuve).toBe(1)
    expect(p.etat.argent).toBe(argent + 5000)
  })
})
