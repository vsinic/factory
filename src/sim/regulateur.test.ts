import { describe, expect, it } from 'vitest'
import { ajouter, installerLigneDeDepart } from './briques'
import { nouvellePartie } from './camion'
import { minuteLocal, nouveauLocal } from './local'
import { bride, enCircuit, reglerLimite } from './regulateur'

function labo() {
  const e = nouvellePartie(1)
  Object.assign(e, { chapitre: 2, argent: 1_000_000 })
  const l = nouveauLocal()
  installerLigneDeDepart(l)
  return { e, l }
}
const tourner = ({ e, l }: ReturnType<typeof labo>) => { for (let i = 0; i < 600; i++) minuteLocal(e, l) }

describe('régulateur', () => {
  it('n’est pas offert avec la ligne de départ', () => {
    expect(labo().l.machines.some(m => m.type === 'regulateur')).toBe(false)
  })
  it('arrête la production près du maximum choisi', () => {
    const p = labo()
    ajouter(p.e, p.l, 'regulateur')
    reglerLimite(p.l, 'vanille', -1)
    tourner(p)
    expect(enCircuit(p.e, p.l, 'vanille')).toBeGreaterThanOrEqual(100)
    expect(p.e.stock.vanille).toBeLessThanOrEqual(102)
    expect(bride(p.e, p.l, 'vanille')).toBe(true)
  })
  it('ne limite rien sans la brique, ni sans maximum', () => {
    const p = labo()
    reglerLimite(p.l, 'vanille', -1)
    tourner(p)
    expect(p.e.stock.vanille).toBeGreaterThan(102)
  })
  it('s’ajoute une seule fois, et le maximum se règle de 20 en 20 jusqu’à « sans limite »', () => {
    const { e, l } = labo()
    expect([ajouter(e, l, 'regulateur'), ajouter(e, l, 'regulateur')]).toEqual([true, false])
    reglerLimite(l, 'fraise', -1)
    reglerLimite(l, 'fraise', 1)
    expect(l.limites?.fraise).toBe(120)
    for (let i = 0; i < 20; i++) reglerLimite(l, 'fraise', 1)
    expect(l.limites?.fraise).toBeUndefined()
  })
})
