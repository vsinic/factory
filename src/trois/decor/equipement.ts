// Ce que le joueur a acheté ou engagé se voit dans le décor.
import * as THREE from 'three'
import { niveau, present } from '../../sim/bonus'
import type { Etat, IdSalarie } from '../../sim/types'
import { boite, boule, cylindre, fusionner, groupe } from '../formes'
import { parasol, personnage } from './elements'

const TENUE: Record<IdSalarie, [string, string, string]> = {
  kevin: ['#6aa9e0', '#f2c39b', '#d8a24a'], leo: ['#ff9f6b', '#c98f66', '#d8a24a'], gerard: ['#5b6f8f', '#e8b48c', '#dddddd'],
  sam: ['#8fc97a', '#8a5a3c', '#1f1a18'], maite: ['#f4efe6', '#f2c39b', '#777777'], ines: ['#b38ad8', '#c98f66', '#2d231f'],
}
const equipe = (e: Etat) => e.equipe.filter(id => present(e, id))

export const cleEquipement = (e: Etat) =>
  [e.chapitre, niveau(e, 'enseigne'), niveau(e, 'parasols'), niveau(e, 'comptoir'), niveau(e, 'glaciere'), ...equipe(e)].join()

export function equipement(e: Etat): THREE.Group {
  const g = groupe(null)
  const camion = e.chapitre === 1
  const [bx, bz] = camion ? [-2.6, 2.6] : [-2.6, 6.75]
  for (let i = 0; i < niveau(e, 'parasols'); i++) {
    const x = bx + (camion ? 0 : i * 3), z = bz + (camion ? i * 1.7 : 0)
    parasol(g, x, z, i ? '#4f9fd8' : '#f5b83d', false)
    boite(g, 1.2, 0.1, 0.4, '#d99a4e', x, 0.38, z + 0.45, 0.03)
    for (const s of [-0.45, 0.45]) boite(g, 0.1, 0.34, 0.34, '#9a6b47', x + s, 0.17, z + 0.45, 0.02)
  }
  const n = niveau(e, 'enseigne')
  if (n > 0) {
    const p = camion ? groupe(g, 1.3, 2.2, -0.4) : groupe(g, -1, 3.75, -5.1)
    boite(p, 1.1 + n * 0.35, 0.6, 0.16, '#c8443f', 0, 0.42, 0, 0.1)
    for (const s of [-0.4, 0.4]) cylindre(p, 0.04, 0.04, 0.3, '#eeeeee', s, 0.05, 0)
    for (let i = 0; i < 3 + n * 2; i++) {
      boule(p, 0.07, '#ffe08a', -0.45 - n * 0.17 + (i * (0.9 + n * 0.34)) / (2 + n * 2), 0.42, 0.1, { emissive: '#ffc94d', emissiveIntensity: 2 })
    }
  }
  if (camion) {
    for (let i = 0; i < niveau(e, 'comptoir'); i++) boite(g, 0.6, 0.12, 0.45, '#d99a4e', i ? 1 : -2.05, 1.22, 1.15, 0.05)
    for (let i = 0; i < niveau(e, 'glaciere'); i++) {
      boite(g, 0.7, 0.55, 0.5, '#4f9fd8', -2.7, 0.3 + (i % 2) * 0.6, -0.9 + Math.floor(i / 2) * 0.7, 0.08)
      boite(g, 0.74, 0.12, 0.54, '#fff8ec', -2.7, 0.56 + (i % 2) * 0.6, -0.9 + Math.floor(i / 2) * 0.7, 0.05)
    }
  }
  equipe(e).forEach((id, i) => {
    const s = personnage(g, ...TENUE[id])
    if (camion) s.position.set(-1.5, 0, 1.6)
    else s.position.set(4.9 - i * 1.6, 0.06, 4.6)
    s.rotation.y = 0.5
  })
  return fusionner(g)
}
