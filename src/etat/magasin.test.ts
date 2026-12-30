import { beforeEach, describe, expect, it } from 'vitest'
import { acheterBac, ouvrir } from '../sim/camion'
import { intervalle } from './horloge'
import { useMagasin } from './magasin'

const m = () => useMagasin.getState()
beforeEach(() => m().nouvelle(1))

describe('magasin', () => {
  it('applique une action et prévient', () => {
    const v = m().version
    expect(m().agir(p => acheterBac(p.etat, 'fraise'))).toBe(true)
    expect(m().version).toBe(v + 1)
    expect(m().partie.etat.stock.fraise).toBe(40)
  })
  it('ne change rien quand l’action est refusée', () => {
    m().partie.etat.argent = 0
    const v = m().version
    expect(m().agir(p => acheterBac(p.etat, 'fraise'))).toBe(false)
    expect(m().version).toBe(v)
  })
  it('nouvelle partie : 120 €', () => {
    m().agir(p => acheterBac(p.etat, 'fraise'))
    m().nouvelle(7)
    expect(m().partie.etat.argent).toBe(12000)
  })
  it('la journée démarre toujours à la vitesse 1', () => {
    m().regler(3)
    m().agir(p => ouvrir(p.etat))
    expect(m().vitesse).toBe(1)
  })
  it('charger une partie ne compte pas comme un changement du joueur', () => {
    const c = m().changements
    m().remplacer(structuredClone(m().partie))
    expect(m().changements).toBe(c)
  })
  it('intervalles de l’horloge', () => expect([0, 1, 3].map(v => intervalle(v as 0 | 1 | 3))).toEqual([null, 300, 100]))
})
