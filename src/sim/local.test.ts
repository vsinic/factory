import { describe, expect, it } from 'vitest'
import { nouvellePartie } from './camion'
import { installerLigneDeDepart, minuteLocal, nouveauLocal, poserMachine, poserTapis } from './local'
import type { Etat, Local } from './types'

const jouer = (e: Etat, l: Local, minutes: number) => { for (let i = 0; i < minutes; i++) minuteLocal(e, l) }

describe('labo', () => {
  it('la ligne de départ pose bien 5 machines et 4 tapis', () => {
    const e = nouvellePartie(1); const l = nouveauLocal(); installerLigneDeDepart(e, l)
    expect(l.machines.length).toBe(5)
    expect(l.tapis.length).toBe(4)
  })
  it('produit de la glace à la vanille en une journée', () => {
    const e = nouvellePartie(1); const l = nouveauLocal(); installerLigneDeDepart(e, l)
    e.argent = 100000
    jouer(e, l, 600)
    console.log('boules en une journée :', e.stock.vanille, 'lots fondus :', l.lotsFondus)
    expect(e.stock.vanille).toBeGreaterThanOrEqual(120)
    expect(l.lotsFondus).toBe(0)
  })
  it('une glace molle qui fait un long détour fond', () => {
    const e = nouvellePartie(1); const l = nouveauLocal()
    e.argent = 10_000_000; e.meteo = 'canicule'
    poserMachine(e, l, 'turbine', 0, 0)
    for (let x = 2; x < 12; x++) poserTapis(e, l, x, 0, x === 11 ? 'S' : 'E')
    for (let x = 11; x > 0; x--) poserTapis(e, l, x, 1, 'O')
    l.machines[0].enCours = { stade: 'mur', parfum: 'vanille', fraicheur: 0, age: 0 }
    l.machines[0].reste = 1
    jouer(e, l, 60)
    expect(l.lotsFondus).toBe(1)
  })
  it('une 2e cuve en parallèle augmente la production', () => {
    const e = nouvellePartie(1); const l = nouveauLocal(); installerLigneDeDepart(e, l)
    e.argent = 10_000_000
    expect(poserMachine(e, l, 'cuve', 3, 2)).toBe(true)
    for (let x = 0; x < 3; x++) poserTapis(e, l, x, 2, 'E')
    for (let y = 2; y >= 1; y--) poserTapis(e, l, 5, y, 'N')
    const boules: number[] = []
    for (let j = 0; j < 2; j++) { e.stock.vanille = 0; jouer(e, l, 600); boules.push(e.stock.vanille) }
    console.log('boules avec 2 cuves :', boules)
    expect(boules[1]).toBeGreaterThan(280)
  })
})
