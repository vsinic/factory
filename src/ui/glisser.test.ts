import { expect, it } from 'vitest'
import { resultat } from './glisser'

it('une brique de la boîte ne se pose que sur son étage', () => {
  expect(resultat({ type: 'cuve' }, 'cuve', false)).toBe('poser')
  expect(resultat({ type: 'sucre' }, 'lait sucre', false)).toBe('poser')
  expect(resultat({ type: 'cuve' }, 'froid', false)).toBeNull()
  expect(resultat({ type: 'cuve' }, null, true)).toBeNull()
})
it('une brique posée ramenée dans la boîte est rangée', () => {
  expect(resultat({ type: 'cuve', id: 3 }, null, true)).toBe('ranger')
  expect(resultat({ type: 'cuve', id: 3 }, 'cuve', false)).toBeNull()
})
