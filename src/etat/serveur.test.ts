import { describe, expect, it } from 'vitest'
import { creerPartie } from '../sim/partie'
import { decider, envoyer, lireServeur } from './serveur'

const reponse = (status: number, corps: unknown) =>
  (async () => new Response(JSON.stringify(corps), { status })) as typeof fetch
const panne = (async () => { throw new TypeError('réseau') }) as typeof fetch

describe('decider', () => {
  it.each([
    [0, false, null, false, 'rien'],
    [0, false, null, true, 'envoyer'],
    [0, false, 3, false, 'prendre-serveur'],
    [3, false, 3, true, 'rien'],
    [3, true, 3, true, 'envoyer'],
    [3, false, 4, true, 'prendre-serveur'],
    [3, true, 4, true, 'conflit'],
  ] as const)('revision %s, modifié %s, serveur %s, locale %s → %s', (revision, modifie, serveur, locale, attendu) => {
    expect(decider({ revision, modifie }, serveur, locale)).toBe(attendu)
  })
})

describe('appels', () => {
  const partie = creerPartie(1)
  it('lit une sauvegarde', async () => {
    expect(await lireServeur(reponse(200, { revision: 2, partie }))).toEqual({ type: 'ok', revision: 2, partie })
  })
  it('distingue vide et hors ligne', async () => {
    expect(await lireServeur(reponse(404, {}))).toEqual({ type: 'vide' })
    expect(await lireServeur(reponse(500, {}))).toEqual({ type: 'hors-ligne' })
    expect(await lireServeur(panne)).toEqual({ type: 'hors-ligne' })
  })
  it('envoie, signale un conflit, survit à une panne', async () => {
    expect(await envoyer(partie, 1, reponse(200, { revision: 2 }))).toEqual({ type: 'ok', revision: 2 })
    expect(await envoyer(partie, 1, reponse(409, { revision: 5 }))).toEqual({ type: 'conflit', revision: 5 })
    expect(await envoyer(partie, 1, panne)).toEqual({ type: 'hors-ligne' })
  })
})
