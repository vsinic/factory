import { beforeEach, describe, expect, it } from 'vitest'
import { acheterBac } from '../sim/camion'
import { creerPartie } from '../sim/partie'
import { useMagasin } from './magasin'
import { lireSuivi, type Stockage } from './sauvegarde'
import { creerSynchro, useSynchro } from './synchro'

function serveur(revision: number, argent = 999) {
  const partie = creerPartie(9)
  partie.etat.argent = argent
  const s = { revision, partie, envois: 0, attendre: Promise.resolve() as Promise<unknown> }
  const f = (async (_url: string, init?: RequestInit) => {
    const json = (code: number, corps: unknown) => new Response(JSON.stringify(corps), { status: code })
    if (init?.method !== 'PUT') return s.revision ? json(200, { revision: s.revision, partie: s.partie }) : json(404, {})
    s.envois++
    const corps = JSON.parse(String(init.body))
    await s.attendre
    if (corps.revision_connue !== s.revision) return json(409, { revision: s.revision })
    s.partie = corps.partie
    return json(200, { revision: ++s.revision })
  }) as typeof fetch
  return { s, f }
}
function stockage(suivi?: object): Stockage {
  const c: Record<string, string> = suivi ? { 'glacier.sync.v1': JSON.stringify(suivi) } : {}
  return { getItem: k => c[k] ?? null, setItem: (k, v) => { c[k] = v } }
}
const m = () => useMagasin.getState()
const jouer = () => m().agir(p => acheterBac(p.etat, 'vanille'))

beforeEach(() => {
  m().remplacer(creerPartie(1))
  useSynchro.setState({ pret: false, horsLigne: false, conflit: null })
})

describe('au démarrage', () => {
  it('nouvel appareil : prend la partie du serveur', async () => {
    const st = stockage()
    await creerSynchro(serveur(3).f, st).demarrer(false)
    expect(m().partie.etat.argent).toBe(999)
    expect(lireSuivi(st)).toEqual({ revision: 3, modifie: false })
    expect(useSynchro.getState().pret).toBe(true)
  })
  it('partie locale et serveur vide : envoie', async () => {
    const { s, f } = serveur(0)
    await creerSynchro(f, stockage()).demarrer(true)
    expect(s.revision).toBe(1)
  })
  it('même révision, rien de modifié : ne fait rien', async () => {
    const { s, f } = serveur(3)
    await creerSynchro(f, stockage({ revision: 3, modifie: false })).demarrer(true)
    expect(s.envois).toBe(0)
    expect(m().partie.etat.argent).toBe(12000)
  })
  it('deux parties différentes : demande, puis respecte le choix', async () => {
    const { s, f } = serveur(5)
    const sy = creerSynchro(f, stockage({ revision: 3, modifie: true }))
    await sy.demarrer(true)
    expect(useSynchro.getState().conflit).toBe(5)
    await sy.envoyerSiBesoin()
    expect(s.envois).toBe(0) // rien n'est écrasé tant que le joueur n'a pas choisi
    await sy.garderCelleCi()
    expect(s.partie.etat.argent).toBe(12000)
    expect(useSynchro.getState().conflit).toBeNull()
  })
  it('conflit : reprendre celle du serveur', async () => {
    const sy = creerSynchro(serveur(5).f, stockage({ revision: 3, modifie: true }))
    await sy.demarrer(true)
    await sy.prendreServeur()
    expect(m().partie.etat.argent).toBe(999)
    expect(useSynchro.getState().conflit).toBeNull()
  })
})

describe('en jeu', () => {
  it('une action pendant un envoi reste à envoyer, et un seul envoi à la fois', async () => {
    const { s, f } = serveur(0)
    const st = stockage()
    const sy = creerSynchro(f, st)
    let liberer = () => {}
    s.attendre = new Promise<void>(r => { liberer = r })
    jouer()
    const envoi = sy.envoyerSiBesoin()
    await sy.envoyerSiBesoin()
    jouer()
    liberer()
    await envoi
    expect(s.envois).toBe(1)
    expect(lireSuivi(st)).toEqual({ revision: 1, modifie: true })
    await sy.envoyerSiBesoin()
    expect(lireSuivi(st)).toEqual({ revision: 2, modifie: false })
  })
  it('hors ligne : garde la partie à envoyer', async () => {
    const st = stockage()
    const sy = creerSynchro((async () => { throw new TypeError('réseau') }) as typeof fetch, st)
    jouer()
    await sy.envoyerSiBesoin()
    expect(useSynchro.getState().horsLigne).toBe(true)
    expect(lireSuivi(st).modifie).toBe(true)
  })
})
