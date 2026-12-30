import { beforeEach, expect, it } from 'vitest'
import { tapisEn } from '../sim/local'
import { toucher, tracer, useChantier } from './chantier'
import { useMagasin } from './magasin'

const local = () => useMagasin.getState().partie.local
beforeEach(() => {
  useMagasin.getState().nouvelle(1)
  useMagasin.getState().partie.etat.argent = 10_000_000
  useChantier.setState({ ouvert: true, outil: 'tapis', dir: 'E', machine: null, derniere: null })
})

it('un glissé en L pose des tapis qui se suivent', () => {
  tracer([1, 1]); tracer([3, 1]); tracer([3, 3]); toucher([3, 3])
  expect(local().tapis.map(t => [t.x, t.y, t.dir])).toEqual([[1, 1, 'E'], [2, 1, 'E'], [3, 1, 'S'], [3, 2, 'S'], [3, 3, 'S']])
})
it('un glissé entre deux machines les relie', () => {
  useChantier.setState({ outil: 'cuve' }); toucher([1, 1])
  useChantier.setState({ outil: 'turbine' }); toucher([6, 1])
  useChantier.setState({ outil: 'tapis' })
  expect(local().machines.map(m => [m.x, m.y])).toEqual([[1, 1], [6, 1]])
  tracer([2, 1]); tracer([6, 1]); toucher([6, 1])
  expect(local().tapis.map(t => [t.x, t.dir])).toEqual([[3, 'E'], [4, 'E'], [5, 'E']])
})
it('un tapis rejoint un tapis existant sans le retourner', () => {
  tracer([4, 0]); tracer([6, 0]); toucher([6, 0])
  tracer([5, 2]); tracer([5, 0]); toucher([5, 0])
  expect(tapisEn(local(), 5, 1)?.dir).toBe('N')
  expect(tapisEn(local(), 5, 0)?.dir).toBe('E')
})
it('un simple appui pose un tapis dans la direction choisie, et démolir l’enlève', () => {
  useChantier.setState({ dir: 'S' }); toucher([4, 4])
  expect(tapisEn(local(), 4, 4)?.dir).toBe('S')
  useChantier.setState({ outil: 'demolir' }); toucher([4, 4])
  expect(local().tapis).toEqual([])
})
