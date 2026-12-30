import { expect, it } from 'vitest'
import { creerPartie } from '../sim/partie'
import { apercevoir, detecter } from './messages'

const base = apercevoir(creerPartie(1))

it('rupture de stock pendant la journée seulement', () => {
  const avant = { ...base, phase: 'journee' as const, stock: { vanille: 0, fraise: 2, chocolat: 3 } }
  const apres = { ...avant, stock: { vanille: 0, fraise: 0, chocolat: 3 } }
  expect(detecter(avant, apres)).toEqual(['Plus de fraise !'])
  expect(detecter({ ...avant, phase: 'hiver' }, apres)).toEqual([])
})
it('prêt, alerte et fonte', () => {
  const avant = { ...base, phase: 'soir' as const }
  expect(detecter(avant, { ...base, argent: base.argent + 5000 })).toEqual(['Mamie Jeanne te prête 50 €.'])
  expect(detecter(base, { ...base, alertes: [{ id: 3, type: 'turbine' }] })).toEqual(['Turbine : un bruit bizarre…'])
  expect(detecter(base, { ...base, fondus: 1 })).toEqual(['Un lot a fondu !'])
})
