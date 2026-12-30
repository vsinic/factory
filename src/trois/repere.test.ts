import { expect, it } from 'vitest'
import { caseSous, centre, chemin, direction } from './repere'

it('centre', () => {
  expect(centre(0, 0)).toEqual([-5.5, -4.5])
  expect(centre(0, 0, 2, 2)).toEqual([-5, -4])
})
it('case sous un point, aller-retour', () => {
  for (const [x, y] of [[0, 0], [11, 9], [4, 7]]) expect(caseSous(...centre(x, y))).toEqual([x, y])
  expect(caseSous(-6.1, 0)).toBeNull()
  expect(caseSous(0, 5.2)).toBeNull()
})
it('chemin sans diagonale', () => {
  expect(chemin([0, 0], [2, 1])).toEqual([[1, 0], [2, 0], [2, 1]])
  expect(chemin([1, 1], [1, 1])).toEqual([])
})
it('direction', () => {
  expect(direction([1, 1], [2, 1])).toBe('E')
  expect(direction([1, 1], [0, 1])).toBe('O')
  expect(direction([1, 1], [1, 2])).toBe('S')
  expect(direction([1, 1], [1, 0])).toBe('N')
})
