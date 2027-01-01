// Le fourgon ancien à tôle ondulée, vert et jaune.
import type * as THREE from 'three'
import { boite, boule, cylindre, groupe } from '../formes'
import { cornet } from './elements'

const CORPS = '#3f8f6b'
const BANDE = '#f5b83d'

function roue(g: THREE.Group, x: number, z: number) {
  cylindre(g, 0.42, 0.42, 0.3, '#3d3a45', x, 0.42, z).rotation.x = Math.PI / 2
  cylindre(g, 0.21, 0.21, 0.34, '#f4efe6', x, 0.42, z).rotation.x = Math.PI / 2
  cylindre(g, 0.06, 0.06, 0.38, '#3d3a45', x, 0.42, z).rotation.x = Math.PI / 2
}

function auvent(g: THREE.Group, x: number, l: number) {
  for (let i = 0; i < 7; i++) {
    const px = x - l / 2 + ((i + 0.5) * l) / 7
    const c = i % 2 ? '#fff8ec' : BANDE
    boite(g, l / 7, 0.07, 0.8, c, px, 2.32, 1.3, 0.02).rotation.x = 0.34
    cylindre(g, l / 14, l / 14, 0.05, c, px, 2.12, 1.69).rotation.x = Math.PI / 2
  }
}

export function camionnette(p: THREE.Object3D, x: number, z: number): void {
  const g = groupe(p, x, 0, z)
  boite(g, 3.1, 1.9, 1.9, CORPS, -0.35, 1.5, 0, 0.18)
  for (let i = 0; i < 13; i++) for (const cz of [-0.96, 0.96]) boite(g, 0.08, 0.75, 0.05, CORPS, -1.75 + i * 0.23, 1, cz, 0.02)
  boite(g, 1, 1.35, 1.88, CORPS, 1.65, 1.22, 0, 0.3)
  boite(g, 0.6, 0.75, 1.8, CORPS, 2.25, 0.9, 0, 0.25)
  boite(g, 0.08, 0.6, 1.5, '#9fd8ee', 2.15, 1.65, 0, 0.03).rotation.z = 0.28
  boite(g, 0.6, 0.55, 0.06, '#9fd8ee', 1.6, 1.6, 0.96, 0.02)
  boite(g, 3.14, 0.22, 1.94, BANDE, -0.35, 2.3, 0, 0.05)
  for (const cz of [-0.6, 0.6]) boule(g, 0.16, '#ffe45c', 2.58, 0.95, cz)
  boite(g, 0.18, 0.2, 1.9, '#c9ced8', 2.6, 0.55, 0, 0.06)
  boite(g, 2, 0.9, 0.08, '#5b4a57', -0.55, 1.75, 0.98, 0.03)
  boite(g, 2.2, 0.12, 0.45, '#d99a4e', -0.55, 1.22, 1.15, 0.04)
  ;['#ffb3c1', '#fff1b8', '#a8d86e', '#a9764f', '#ff8f7a'].forEach((c, i) => boule(g, 0.16, c, -1.4 + i * 0.42, 1.38, 1.15))
  auvent(g, -0.55, 2.4)
  for (const rx of [-1.25, 1.85]) for (const rz of [-0.95, 0.95]) roue(g, rx, rz)
  cornet(g, -0.5, 2.4, 0, 1.25, ['#ffb3c1', '#fff1b8', '#a8d86e'])
}
