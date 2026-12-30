import type * as THREE from 'three'
import { boite, boule, fusionner, groupe } from '../formes'
import { camionnette, maison, parasol, pin } from './elements'

export function decorPlage(): THREE.Group {
  const g = groupe(null)
  boite(g, 17, 1.2, 13, '#f1d9a6', 0, -0.6, 0, 0.45)
  boite(g, 16.6, 0.8, 12.6, '#c99b6d', 0, -1.5, 0, 0.35)
  boite(g, 4.2, 0.12, 13.02, '#55bfd0', -6.4, 0.02, 0, 0.05)
  for (let i = 0; i < 13; i++) {
    boule(g, 0.2, '#ffffff', -4.3 + Math.sin(i * 1.7) * 0.15, 0.04, -6 + i).scale.set(1, 0.3, 2.1)
  }
  boite(g, 12.6, 0.1, 2.7, '#b9b3b8', 2.15, 0.04, 0, 0.04)
  for (let i = 0; i < 6; i++) boite(g, 0.9, 0.02, 0.12, '#fff6dd', -3 + i * 2.1, 0.1, 0.55, 0.01)
  camionnette(g, 0.2, -0.55)
  parasol(g, -2.6, 3.9, '#ef6f6c')
  parasol(g, -2.9, -3.4, '#4f9fd8')
  parasol(g, -1, 4.8, '#f5b83d')
  maison(g, 1, -4.4, '#c8443f')
  maison(g, 4.4, -4.4, '#3f8f6b', 2.2)
  maison(g, 7, -4.2, '#3b6fa8', 1.8)
  for (const [x, z, e] of [[-1.9, -5.2, 1.1], [6.9, -1.9, 0.9], [7.3, 3.3, 1.15], [5.3, 4.6, 0.85], [2.9, 5.2, 0.7]]) pin(g, x, z, e)
  const panneau = groupe(g, 2.9, 0, 1.6, Math.PI / 5)
  boite(panneau, 0.75, 0.95, 0.08, '#4a6b5a', 0, 0.62, 0, 0.04)
  for (let i = 0; i < 3; i++) boite(panneau, 0.45, 0.07, 0.02, '#fff8ec', 0, 0.9 - i * 0.22, 0.06, 0.01)
  return fusionner(g)
}
