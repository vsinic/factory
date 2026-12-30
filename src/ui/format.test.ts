import { expect, it } from 'vitest'
import { euros, heure } from './format'

it('euros', () => expect(euros(12000)).toContain('120,00'))
it('heure', () => {
  expect(heure(0)).toBe('9 h 00')
  expect(heure(160)).toBe('11 h 40')
})
