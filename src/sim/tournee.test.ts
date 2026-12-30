import { describe, expect, it } from 'vitest'
import { remplir, stockTotal } from './camion'
import { ETAPES } from './etapes'
import { lendemain, minute } from './partie'
import { ventes } from './quotidien'
import { coutTournee, ouvrirTout } from './tournee'

const auLocal = () => ETAPES.find(x => x.id === 'local')!.creer(4)
const journee = (lieu: 'plage' | 'marche' | null) => {
  const p = auLocal()
  p.etat.tournee.lieu = lieu
  remplir(p.etat)
  ouvrirTout(p.etat)
  while (p.etat.phase === 'journee') minute(p)
  return p
}

describe('tournée de la camionnette', () => {
  it('au garage : ni frais ni ventes', () => {
    const { etat } = journee(null)
    expect(coutTournee(etat)).toBe(0)
    expect(etat.tournee.journee).toBeNull()
  })
  it('en tournée : elle vend, et la boutique aussi', () => {
    const { etat } = journee('plage')
    const [b, c] = [etat.journee!, etat.tournee.journee!]
    expect(b.clientsServis).toBeGreaterThan(30)
    expect(c.clientsServis).toBeGreaterThan(30)
    expect(c.minute).toBe(600)
    expect(ventes(etat).recette).toBe(b.recette + c.recette)
  })
  it('argent et stock sont communs : rien ne se perd', () => {
    const p = auLocal()
    const e = p.etat
    e.stock.vanille = 300
    p.local.machines = [] // labo à l'arrêt : le stock ne fait que baisser
    const [argent, stock] = [e.argent, stockTotal(e)]
    e.objectif = null
    ouvrirTout(e)
    const frais = argent - e.argent
    while (e.phase === 'journee') minute(p)
    expect(e.argent).toBe(argent - frais + ventes(e).recette)
    expect(stockTotal(e)).toBe(stock - ventes(e).boulesVendues)
  })
  it('au marché, elle rentre à 13 h', () => {
    expect(journee('marche').etat.tournee.journee!.minute).toBe(240)
  })
  it('le lendemain, elle est prête à repartir au même endroit', () => {
    const p = journee('plage')
    lendemain(p)
    expect(p.etat.tournee).toEqual({ lieu: 'plage', journee: null })
  })
})
