import { describe, expect, it } from 'vitest'
import { maximum } from './briques'
import { capacite } from './bonus'
import { ameliorer } from './gestion'
import { ETAPES } from './etapes'
import { lendemain, minute } from './partie'
import { acheterPoint, placerPoint } from './points'
import { ventes } from './quotidien'
import { coutTournee, ouvrirTout } from './tournee'

const riche = () => {
  const p = ETAPES.find(x => x.id === 'local')!.creer(4)
  Object.assign(p.etat, { argent: 10_000_000, objectif: null })
  p.etat.tournee.lieu = null
  return p
}

describe('s’agrandir', () => {
  it('vend les camionnettes dans l’ordre, une seule fois chacune', () => {
    const { etat } = riche()
    expect(acheterPoint(etat, 'camion3')).toBe(false)
    expect([acheterPoint(etat, 'camion2'), acheterPoint(etat, 'camion3'), acheterPoint(etat, 'camion2')]).toEqual([true, true, false])
    expect(etat.argent).toBe(10_000_000 - 1_500_000)
  })
  it('fait vendre chaque point ouvert, sur le même stock, contre ses charges', () => {
    const p = riche()
    const e = p.etat
    acheterPoint(e, 'camion2')
    acheterPoint(e, 'mail')
    placerPoint(e, 'camion2', 'plage')
    expect(coutTournee(e)).toBe(3000 + 1500 + 12000)
    e.stock.vanille = e.stock.fraise = e.stock.chocolat = 2000
    const [argent] = [e.argent]
    const frais = coutTournee(e) + 4000
    ouvrirTout(e)
    while (e.phase === 'journee') minute(p)
    for (const point of e.points) expect(point.journee!.clientsServis).toBeGreaterThan(30)
    expect(e.argent).toBeGreaterThan(argent - frais - 100_000)
    expect(ventes(e).clientsServis).toBeGreaterThan(e.journee!.clientsServis + 60)
    lendemain(p)
    expect(e.points.map(x => x.journee)).toEqual([null, null])
  })
  it('agrandit le labo : plus de briques et plus de stock', () => {
    const { etat } = riche()
    const avant = capacite(etat)
    expect(maximum(etat, 'cuve')).toBe(4)
    ameliorer(etat, 'agrandissement')
    ameliorer(etat, 'agrandissement')
    expect(maximum(etat, 'cuve')).toBe(12)
    expect(maximum(etat, 'regulateur')).toBe(1)
    expect(capacite(etat)).toBe(avant + 1600)
  })
})
