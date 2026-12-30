import { describe, expect, it } from 'vitest'
import { jouerUnEte } from './camion.test'
import { nouveauLocal } from './local'
import { acheterCompetence, acheterLocal, commencerEte, lendemain, minute } from './partie'

describe('partie complète', () => {
  it('après un été on achète le local, puis un été entier se joue avec le labo', () => {
    const p = { etat: jouerUnEte(3), local: nouveauLocal() }
    expect(p.etat.phase).toBe('hiver')
    expect(acheterCompetence(p.etat, 'labo2')).toBe(false) // demande labo1
    expect(acheterCompetence(p.etat, 'labo1')).toBe(true)
    expect(acheterLocal(p)).toBe(true)
    commencerEte(p)
    const avant = p.etat.argent
    let produit = 0
    while (p.etat.phase !== 'hiver') {
      p.etat.phase = 'journee'
      p.etat.journee = { minute: 0, file: [], service: 0, clientsServis: 0, clientsPerdus: 0, boulesVendues: 0, recette: 0 }
      while ((p.etat.phase as string) === 'journee') minute(p)
      produit += p.etat.journee!.boulesVendues
      lendemain(p)
    }
    console.log('été 2 : gain', p.etat.argent - avant, 'boules vendues', produit)
    expect(produit).toBeGreaterThan(800)
    expect(p.etat.argent).toBeGreaterThan(avant)
  })
})
