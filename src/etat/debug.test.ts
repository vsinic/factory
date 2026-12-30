import { expect, it } from 'vitest'
import { ETAPES } from '../sim/etapes'
import { creerPartie } from '../sim/partie'
import { allerA, partieDeCote, retrouver } from './debug'
import { useMagasin } from './magasin'

const etat = () => useMagasin.getState().partie.etat
const memoire = () => {
  const c: Record<string, string> = {}
  return { getItem: (k: string) => c[k] ?? null, setItem: (k: string, v: string) => { c[k] = v } }
}

it('la vraie partie revient intacte, même après plusieurs étapes', () => {
  const s = memoire()
  const vraie = creerPartie(5)
  vraie.etat.argent = 4321
  const copie = structuredClone(vraie)
  useMagasin.getState().remplacer(vraie)
  expect(allerA(ETAPES[4], s)).toBe(true)
  expect(etat().chapitre).toBe(2)
  allerA(ETAPES[1], s)
  expect(retrouver(s)).toBe(true)
  expect(useMagasin.getState().partie).toEqual(copie)
  expect(partieDeCote(s)).toBe(false)
  expect(retrouver(s)).toBe(false)
})
it('stockage refusé : on garde la partie en cours', () => {
  const s = { getItem: () => null, setItem: () => { throw new Error('plein') } }
  useMagasin.getState().remplacer(creerPartie(5))
  expect(allerA(ETAPES[4], s)).toBe(false)
  expect(etat().chapitre).toBe(1)
})
