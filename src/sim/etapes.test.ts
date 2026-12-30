import { describe, expect, it } from 'vitest'
import { analyser } from './analyse'
import { ouvrir } from './camion'
import { ETAPES } from './etapes'
import { commencerEte, lendemain, minute } from './partie'

describe('étapes du menu debug', () => {
  it.each(ETAPES)('$nom : la partie se joue jusqu’au lendemain', ({ creer }) => {
    const p = creer(4)
    if (p.etat.phase === 'hiver') commencerEte(p)
    expect(p.etat.phase).toBe('matin')
    expect(p.etat.argent).toBeGreaterThan(0)
    ouvrir(p.etat)
    while (p.etat.phase === 'journee') minute(p)
    expect(p.etat.journee!.clientsServis).toBeGreaterThanOrEqual(0)
    lendemain(p)
    expect(p.etat.phase).toBe('matin')
  })
  it('le labo agrandi est bien relié', () => {
    const p = ETAPES.find(x => x.id === 'grandlabo')!.creer(4)
    expect(analyser(p.etat, p.local)).toMatchObject({ malReliees: [], boulesParMinute: 0.5 })
  })
})
