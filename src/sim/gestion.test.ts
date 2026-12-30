import { describe, expect, it } from 'vitest'
import { addition, capacite, dureeService, loyer, perteNuit, salaires } from './bonus'
import { acheterBac, etoilesDeLEte, minuteVente, nouvellePartie, ouvrir, remplir, stockTotal } from './camion'
import { ameliorer, coupDeFeu, engager, offrirGouter, remercier } from './gestion'
import { bilan, completer } from './quotidien'
import type { Etat } from './types'

const riche = (): Etat => Object.assign(nouvellePartie(1), { argent: 1_000_000, argentDebutEte: 1_000_000 })

describe('atelier', () => {
  it('paie chaque niveau, puis s’arrête au dernier', () => {
    const e = riche()
    expect([ameliorer(e, 'comptoir'), ameliorer(e, 'comptoir'), ameliorer(e, 'comptoir')]).toEqual([true, true, false])
    expect(e.argent).toBe(1_000_000 - 26000)
  })
  it('investir ne fait pas perdre d’étoiles', () => {
    const e = riche()
    e.argent += 200_000
    const avant = etoilesDeLEte(e)
    ameliorer(e, 'enseigne')
    expect(etoilesDeLEte(e)).toBe(avant)
  })
  it('un nouveau parfum s’achète avant ses bacs, et rapporte plus', () => {
    const e = riche()
    expect(acheterBac(e, 'pistache')).toBe(false)
    ameliorer(e, 'pistache')
    expect(acheterBac(e, 'pistache')).toBe(true)
    expect(addition(e, { boules: 2, parfum: 'pistache', attente: 0 })).toBe(620)
  })
  it('remplir répartit les bacs et respecte la place', () => {
    const e = riche()
    remplir(e)
    expect(e.stock).toMatchObject({ vanille: 80, fraise: 80, chocolat: 80 })
    ameliorer(e, 'glaciere')
    remplir(e)
    expect(stockTotal(e)).toBe(320)
    expect(capacite(e)).toBe(320)
  })
})

describe('équipe', () => {
  it('une seule place dans la camionnette, et chacun arrive à son heure', () => {
    const e = riche()
    expect(engager(e, 'leo')).toBe(false) // jour 1
    e.jour = 6
    expect(engager(e, 'sam')).toBe(true)
    expect(engager(e, 'leo')).toBe(false) // plus de place
    expect(dureeService(e)).toBe(2)
    expect(remercier(e, 'sam')).toBe(true)
    expect(engager(e, 'kevin')).toBe(true)
    expect(loyer(e)).toBe(750)
    expect(perteNuit(e)).toBeCloseTo(0.15)
  })
  it('Léo absent les jours de vagues : ni salaire ni aide', () => {
    const e = riche()
    e.jour = 3
    engager(e, 'leo')
    expect(salaires(e)).toBe(2500)
    e.evenement = 'vagues'
    expect(salaires(e)).toBe(0)
  })
})

describe('pendant la journée', () => {
  it('coup de feu : une fois par jour, service en une minute', () => {
    const e = riche()
    expect(coupDeFeu(e)).toBe(false)
    ouvrir(e)
    expect(coupDeFeu(e)).toBe(true)
    expect(dureeService(e)).toBe(1)
    for (let i = 0; i < 60; i++) minuteVente(e)
    expect(dureeService(e)).toBe(3)
    expect(coupDeFeu(e)).toBe(false)
  })
  it('goûter : coûte une boule, rend la patience, une fois par client', () => {
    const e = riche()
    acheterBac(e, 'vanille')
    ouvrir(e)
    e.journee!.file = [{ id: 7, boules: 1, parfum: 'vanille', attente: 12 }]
    expect(offrirGouter(e, 7)).toBe(true)
    expect(e.journee!.file[0].attente).toBe(0)
    expect(e.stock.vanille).toBe(39)
    expect(offrirGouter(e, 7)).toBe(false)
  })
})

it('deux objectifs réussis donnent une étoile et les primes', () => {
  const e = riche()
  ouvrir(e)
  for (let i = 0; i < 2; i++) {
    e.objectif = { type: 'servir', cible: 10, parfum: null, prime: 2000, reussi: false }
    e.journee!.clientsServis = 12
    bilan(e)
  }
  expect(e.etoiles).toBe(1)
  expect(e.argent).toBe(1_000_000 - 1500 + 4000)
})
it('une ancienne sauvegarde est complétée sans rien perdre', () => {
  const e = JSON.parse('{"version":1,"argent":500,"stock":{"vanille":3,"fraise":0,"chocolat":0}}') as Etat
  completer(e)
  expect(e).toMatchObject({ argent: 500, equipe: [], stock: { vanille: 3, pistache: 0 } })
})
