import { describe, expect, it } from 'vitest'
import { acheterBac, jourSuivant, minuteVente, nouvellePartie, ouvrir, stockTotal } from './camion'
import type { Etat, Parfum } from './types'

/** Robot très simple : remplit le camion chaque matin, va à la plage, joue 12 jours. */
export function jouerUnEte(graine: number): Etat {
  const e = nouvellePartie(graine)
  const parfums: Parfum[] = ['vanille', 'fraise', 'chocolat']
  while (e.phase !== 'hiver') {
    for (;;) {
      const p = parfums.reduce((a, b) => (e.stock[a] <= e.stock[b] ? a : b))
      if (!acheterBac(e, p)) break
    }
    ouvrir(e)
    while (e.phase === 'journee') minuteVente(e)
    jourSuivant(e)
  }
  return e
}

describe('camionnette', () => {
  it('démarre avec 120 € et un stock vide', () => {
    const e = nouvellePartie(1)
    expect(e.argent).toBe(12000)
    expect(stockTotal(e)).toBe(0)
  })
  it('achète un bac : 40 boules au prix du parfum chez le grossiste', () => {
    const e = nouvellePartie(1)
    expect(acheterBac(e, 'fraise')).toBe(true)
    expect(e.stock.fraise).toBe(40)
    expect(e.argent).toBe(9900)
  })
  it('refuse le 7e bac (240 boules maximum)', () => {
    const e = nouvellePartie(1)
    e.argent = 100000
    for (let i = 0; i < 6; i++) expect(acheterBac(e, 'vanille')).toBe(true)
    expect(acheterBac(e, 'vanille')).toBe(false)
  })
  it('donne toujours le même résultat avec la même graine', () => {
    expect(jouerUnEte(42)).toEqual(jouerUnEte(42))
  })
  it('un été est rentable et permet à terme de payer le local (3 000 €)', () => {
    const gains = Array.from({ length: 30 }, (_, i) => jouerUnEte(i + 1).argent)
    const moyenne = gains.reduce((a, b) => a + b, 0) / gains.length
    console.log('argent après un été : min', Math.min(...gains), 'moyenne', Math.round(moyenne), 'max', Math.max(...gains))
    expect(Math.min(...gains)).toBeGreaterThan(100000)
    expect(moyenne).toBeGreaterThan(250000)
    expect(moyenne).toBeLessThan(600000)
  })
})
