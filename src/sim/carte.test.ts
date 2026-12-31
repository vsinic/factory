import { describe, expect, it } from 'vitest'
import { prixBac } from './bonus'
import { acheterBac, basculerParfum, carte, jourSuivant, minuteVente, nouvellePartie, ouvrir, remplir } from './camion'
import { EVENEMENTS } from './donnees'
import { tirerEvenement } from './quotidien'

describe('grossiste et carte', () => {
  it('fait payer la pistache plus cher que la vanille, un tiers de moins en promotion', () => {
    const e = nouvellePartie(1)
    expect(prixBac(e, 'pistache')).toBeGreaterThan(prixBac(e, 'vanille'))
    e.evenement = 'promo'
    expect(prixBac(e, 'vanille')).toBe(1000)
  })
  it('n’achète et ne vend plus un parfum retiré, mais garde toujours un parfum', () => {
    const e = nouvellePartie(1)
    expect(basculerParfum(e, 'fraise')).toBe(true)
    expect(carte(e)).not.toContain('fraise')
    expect(acheterBac(e, 'fraise')).toBe(false)
    remplir(e)
    expect(e.stock.fraise).toBe(0)
    basculerParfum(e, 'chocolat')
    expect(basculerParfum(e, 'vanille')).toBe(false)
    expect(carte(e)).toEqual(['vanille'])
  })
})

describe('événements', () => {
  it('annonce la veille les rendez-vous du calendrier', () => {
    const e = nouvellePartie(1)
    const vus: (string | null)[] = []
    for (let jour = 1; jour < 10; jour++) {
      e.phase = 'soir'
      jourSuivant(e)
      vus[e.jour] = e.evenement
    }
    expect([vus[3], vus[6], vus[9]]).toEqual(['musique', 'juillet', 'aout'])
  })
  it('ne tire une tendance que sur un parfum à la carte', () => {
    const e = nouvellePartie(3)
    basculerParfum(e, 'fraise')
    e.jour = 10
    for (let i = 0; i < 500; i++) {
      const parfum = EVENEMENTS.find(v => v.id === tirerEvenement(e))?.parfum
      expect([undefined, 'vanille', 'chocolat']).toContain(parfum)
    }
  })
  it('fait suivre la mode à la plupart des clients, avec trois boules pendant le défi', () => {
    const demandes = (evenement: 'tiktok_fraise' | 'troisboules') => {
      const e = nouvellePartie(5)
      Object.assign(e, { evenement, argent: 100000 })
      for (const p of carte(e)) e.stock[p] = 10000
      ouvrir(e)
      const vus = []
      for (let i = 0; i < 400 && e.journee && e.phase === 'journee'; i++) {
        minuteVente(e)
        vus.push(...(e.journee?.file ?? []))
      }
      return vus
    }
    const mode = demandes('tiktok_fraise')
    expect(mode.filter(c => c.parfum === 'fraise').length / mode.length).toBeGreaterThan(0.5)
    expect(demandes('troisboules').every(c => c.boules === 3)).toBe(true)
  })
})
