import { beforeEach, expect, it } from 'vitest'
import { machineEn, tapisEn } from '../sim/local'
import { annuler, choisirOutil, confirmer, ouvrirChantier, surChoix, toucher, tracer } from './chantier'
import { useMagasin } from './magasin'

const partie = () => useMagasin.getState().partie
const local = () => partie().local
const glisser = (...cases: [number, number][]) => { cases.forEach(c => tracer(c)); toucher(cases.at(-1)!) }
const poser = (type: 'cuve' | 'turbine', x: number, y: number) => { choisirOutil(type); toucher([x, y]); confirmer() }
beforeEach(() => {
  useMagasin.getState().nouvelle(1)
  partie().etat.argent = 10_000_000
  ouvrirChantier()
})

it('un glissé en L pose des tapis qui se suivent', () => {
  choisirOutil('tapis')
  glisser([1, 1], [3, 1], [3, 3])
  expect(local().tapis.map(t => [t.x, t.y, t.dir])).toEqual([[1, 1, 'E'], [2, 1, 'E'], [3, 1, 'S'], [3, 2, 'S'], [3, 3, 'S']])
})
it('un glissé entre deux machines les relie', () => {
  poser('cuve', 1, 1)
  poser('turbine', 6, 1)
  choisirOutil('tapis')
  glisser([2, 1], [6, 1])
  expect(local().tapis.map(t => [t.x, t.dir])).toEqual([[3, 'E'], [4, 'E'], [5, 'E']])
})
it('un tapis rejoint un tapis existant sans le retourner', () => {
  choisirOutil('tapis')
  glisser([4, 0], [6, 0])
  glisser([5, 2], [5, 0])
  expect(tapisEn(local(), 5, 1)?.dir).toBe('N')
  expect(tapisEn(local(), 5, 0)?.dir).toBe('E')
})
it('un simple appui ne crée jamais rien', () => {
  toucher([4, 4])
  choisirOutil('tapis'); toucher([4, 4])
  choisirOutil('cuve'); toucher([4, 4])
  expect(local().tapis).toEqual([])
  expect(local().machines).toEqual([])
  expect(partie().etat.argent).toBe(10_000_000)
})
it('déplacer, ranger puis reposer ne coûte rien', () => {
  poser('cuve', 1, 1)
  const argent = partie().etat.argent
  toucher([1, 1]); surChoix('deplacer'); toucher([6, 6]); confirmer()
  expect(machineEn(local(), 6, 6)?.type).toBe('cuve')
  toucher([6, 6]); surChoix('ranger')
  expect(local().reserve).toEqual({ cuve: 1 })
  poser('cuve', 2, 2)
  expect(local().reserve).toEqual({ cuve: 0 })
  expect(partie().etat.argent).toBe(argent)
})
it('déplacer d’une case se recale pour rentrer, sans perdre la machine', () => {
  poser('cuve', 3, 3)
  toucher([3, 3]); surChoix('deplacer'); toucher([2, 2]); confirmer()
  expect(local().machines.map(m => [m.x, m.y])).toEqual([[2, 2]])
  choisirOutil('tapis'); glisser([5, 0], [5, 6])
  choisirOutil(null); toucher([2, 2]); surChoix('deplacer'); toucher([4, 2]); confirmer()
  expect(local().machines[0].x).toBe(3) // à gauche du tapis, faute de place où on a touché
})
it('annuler revient en arrière, un tracé entier d’un coup', () => {
  choisirOutil('tapis')
  glisser([1, 1], [4, 1])
  annuler()
  expect(local().tapis).toEqual([])
  expect(partie().etat.argent).toBe(10_000_000)
  poser('cuve', 1, 1)
  toucher([1, 1]); surChoix('vendre')
  annuler()
  expect(local().machines.length).toBe(1)
})
