// Les deux autres emplacements de la camionnette : le lac et le marché.
import type * as THREE from 'three'
import { boite, boule, cylindre, fusionner, groupe } from '../formes'
import { camionnette, maison, parasol, pin } from './elements'

function socle(sol: string): THREE.Group {
  const g = groupe(null)
  boite(g, 17, 1.2, 13, sol, 0, -0.6, 0, 0.45)
  boite(g, 16.6, 0.8, 12.6, '#c99b6d', 0, -1.5, 0, 0.35)
  camionnette(g, 0.2, -0.55)
  return g
}

export function decorLac(): THREE.Group {
  const g = socle('#a9c77f')
  boite(g, 16, 0.12, 3.6, '#55bfd0', 0, 0.02, -4.5, 0.05)
  for (let i = 0; i < 12; i++) boule(g, 0.24, '#d8d2c4', -7.6 + i * 1.4, 0.04, -2.6 + Math.sin(i * 2) * 0.12).scale.y = 0.5
  boite(g, 1.1, 0.14, 2.6, '#d99a4e', -4.6, 0.22, -3.6, 0.04)
  for (const z of [-4.7, -2.6]) for (const x of [-5.05, -4.15]) cylindre(g, 0.07, 0.07, 0.6, '#9a6b47', x, 0.2, z)
  for (const [x, z, c] of [[1.4, -4.9, '#ef6f6c'], [4.6, -4.2, '#f5b83d']] as const) {
    boite(g, 1.5, 0.28, 0.6, c, x, 0.2, z, 0.14)
    boite(g, 0.9, 0.12, 0.36, '#fff8ec', x, 0.34, z, 0.05)
  }
  for (const [x, z, e] of [[-7, 1.2, 1.2], [-6.2, 4.6, 1], [-3.9, 1.6, 0.8], [7.2, -1.6, 1.1], [7.9, 5.7, 0.8], [-7.3, -1.6, 0.9]]) pin(g, x, z, e)
  parasol(g, -4.4, 4.2, '#4f9fd8')
  return fusionner(g)
}

export function decorMarche(): THREE.Group {
  const g = socle('#d9cbb8')
  maison(g, -6, -4.6, '#3b6fa8')
  maison(g, -2.9, -4.8, '#c8443f', 2.8)
  maison(g, 0.6, -4.8, '#3f8f6b')
  maison(g, 4, -4.8, '#c8443f', 2.6)
  maison(g, 7, -4.6, '#3b6fa8', 2)
  const etals: [number, number, string, string][] = [
    [-6, 0.4, '#ef6f6c', '#ff8f7a'], [-6, 3.4, '#3f8f6b', '#f5b83d'], [-3.2, 5.6, '#3b6fa8', '#8fc97a'], [7.2, 5.6, '#f5b83d', '#e2605c'],
  ]
  for (const [x, z, toit, fruits] of etals) {
    const e = groupe(g, x, 0, z)
    boite(e, 2, 0.7, 1, '#d99a4e', 0, 0.35, 0, 0.05)
    for (const px of [-0.95, 0.95]) for (const pz of [-0.45, 0.45]) cylindre(e, 0.04, 0.04, 1.9, '#eeeeee', px, 0.95, pz)
    for (let i = 0; i < 6; i++) boite(e, 0.38, 0.09, 1.4, i % 2 ? '#fff8ec' : toit, -0.95 + i * 0.38, 1.95, 0, 0.03)
    for (let i = 0; i < 12; i++) boule(e, 0.14, fruits, -0.75 + (i % 6) * 0.3, 0.8, i < 6 ? -0.2 : 0.18)
  }
  return fusionner(g)
}
