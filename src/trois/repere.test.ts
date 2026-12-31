import { expect, it } from 'vitest'
import { centre } from './repere'

it('centre', () => {
  expect(centre(0, 0)).toEqual([-5.5, -4.5])
  expect(centre(0, 0, 2, 2)).toEqual([-5, -4])
})
