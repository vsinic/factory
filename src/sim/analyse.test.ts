import { expect, it } from 'vitest'
import { analyser } from './analyse'
import { nouvellePartie } from './camion'
import { installerLigneDeDepart, nouveauLocal, poserMachine, poserTapis } from './local'

const depart = () => {
  const e = nouvellePartie(1); const l = nouveauLocal()
  installerLigneDeDepart(e, l)
  e.argent = 10_000_000
  return { e, l }
}

it('la ligne offerte est bien reliée et la cuve la ralentit', () => {
  const { e, l } = depart()
  expect(analyser(e, l)).toEqual({ malReliees: [], boulesParHeure: 20, goulot: 'cuve' })
})
it('une cuve posée sans tapis est signalée et ne compte pas', () => {
  const { e, l } = depart()
  poserMachine(e, l, 'cuve', 3, 2)
  const a = analyser(e, l)
  expect(a.malReliees.map(m => m.type)).toEqual(['cuve'])
  expect(a.boulesParHeure).toBe(20)
})
it('une deuxième cuve bien reliée double le débit', () => {
  const { e, l } = depart()
  poserMachine(e, l, 'cuve', 3, 2)
  for (let x = 0; x < 3; x++) poserTapis(e, l, x, 2, 'E')
  for (let y = 2; y >= 1; y--) poserTapis(e, l, 5, y, 'N')
  expect(analyser(e, l)).toMatchObject({ malReliees: [], boulesParHeure: 40 })
})
it('chaîne coupée ou en panne : aucun débit', () => {
  const { e, l } = depart()
  l.machines[2].panne = 100
  expect(analyser(e, l)).toMatchObject({ boulesParHeure: 0, goulot: null })
})
