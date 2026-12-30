import { expect, it } from 'vitest'
import { creerPartie } from '../sim/partie'
import { ecrire, ecrireSuivi, lire, lireSuivi } from './sauvegarde'

const faux = (contenu: Record<string, string> = {}) => ({
  contenu,
  getItem: (c: string) => contenu[c] ?? null,
  setItem: (c: string, v: string) => { contenu[c] = v },
})
const CLE = 'glacier.sauvegarde.v1'

it('aller-retour identique', () => {
  const s = faux(); const p = creerPartie(5)
  ecrire(p, s)
  expect(lire(s)).toEqual(p)
})
it('ignore une sauvegarde cassée ou d’une autre version', () => {
  expect(lire(faux())).toBeNull()
  expect(lire(faux({ [CLE]: '{oups' }))).toBeNull()
  const p = creerPartie(5)
  expect(lire(faux({ [CLE]: JSON.stringify({ ...p, etat: { ...p.etat, version: 2 } }) }))).toBeNull()
})
it('ne plante pas si le stockage refuse', () => {
  const s = { getItem: () => { throw new Error('non') }, setItem: () => { throw new Error('plein') } }
  expect(() => ecrire(creerPartie(1), s)).not.toThrow()
  expect(lire(s)).toBeNull()
})
it('suivi de synchronisation', () => {
  const s = faux()
  expect(lireSuivi(s)).toEqual({ revision: 0, modifie: false })
  ecrireSuivi({ revision: 4, modifie: true }, s)
  expect(lireSuivi(s)).toEqual({ revision: 4, modifie: true })
})
