// Le lac marin de Port d'Albret : île boisée, passerelle, paddles.
import type * as THREE from 'three'
import { boite, boule, cylindre, fusionner, groupe } from '../formes'
import { flotteur, ride } from './eau'
import { camionnette, parasol } from './elements'
import { canard, flaneur, mouette } from './faune'
import { baigneuse, jambes, transat, voilier } from './loisirs'
import { h, nappe, oyat, pinLandais, planches, socle } from './outils'

/** La grande résidence blanche aux toits orange, au bord du lac. */
function residence(g: THREE.Object3D, x: number, z: number) {
  const r = groupe(g, x, 0, z)
  r.scale.setScalar(1.3)
  for (const [dx, l, h0, mur] of [[-1.5, 1.6, 1.5, '#ffffff'], [0.2, 2, 1.8, '#ffffff'], [1.85, 1.3, 1.3, '#fbe1cf']] as const) {
    boite(r, l, h0, 1, mur, dx, h0 / 2, 0, 0)
    boite(r, l + 0.12, 0.28, 1.12, '#ff9469', dx, h0 + 0.14, 0, 0)
    boite(r, l * 0.6, 0.16, 0.9, '#ff9469', dx, h0 + 0.34, 0, 0)
    for (let i = 0; i < Math.floor(l / 0.32); i++) for (let y = 0.3; y < h0 - 0.15; y += 0.38) {
      boite(r, 0.15, 0.18, 0.04, i % 3 ? '#33555e' : '#8e3434', dx - l / 2 + 0.22 + i * 0.32, y, 0.52, 0)
    }
  }
}

export function decorLac(): THREE.Group {
  const g = groupe(null)
  socle(g, '#fbf3db')
  const eau = (dz: number): [number, number][] => [[-8.45, -6.45], [8.4, -6.45], [8.4, -3.7 + dz], [4.5, -2.5 + dz], [0, -2.3 + dz], [-3, -1.9 + dz], [-4.6 + dz, 0.2], [-5.4 + dz, 3], [-8.45, 4.2 + dz]]
  nappe(g, eau(0.55), 0.1, '#f1d9a6', 0.04, undefined, 3)
  nappe(g, eau(0), 0.1, '#7fd8d0', 0.07, { roughness: 0.08 }, 3)
  nappe(g, eau(-0.8), 0.1, '#35a9bd', 0.09, { roughness: 0.08 }, 3)
  // L'île boisée, au milieu du lac.
  const ile: [number, number][] = [[-5.4, -4], [-4.2, -5.1], [-2, -5.2], [-0.9, -4.3], [-2.2, -3.4], [-4, -3]]
  nappe(g, ile, 0.2, '#f1d9a6', 0.2)
  nappe(g, ile.map(([x, z]) => [-3.1 + (x + 3.1) * 0.82, -4.2 + (z + 4.2) * 0.78] as [number, number]), 0.2, '#a9c77f', 0.34)
  for (const [x, z, e] of [[-4.5, -4.1, 0.7], [-3.7, -4.7, 0.95], [-2.7, -4.5, 0.75], [-1.8, -4.4, 0.55], [-3.3, -3.6, 0.65], [-4.3, -3.4, 0.45]]) pinLandais(g, x, z, e)
  for (let i = 0; i < 25; i++) boule(g, 0.2 + h() * 0.18, i % 2 ? '#5f9e73' : '#7fae5c', -4.6 + h() * 3, 0.38, -4.8 + h() * 1.4)
  // La passerelle de bois.
  for (let i = 0; i <= 22; i++) {
    const t = i / 22, x = 3.7 + 0.3 * t, z = -6.2 + 4.2 * t, y = 0.3 + Math.sin(t * Math.PI) * 0.75
    boite(g, 1.1, 0.09, 0.31, '#d99a4e', x, y, z, 0.02)
    if (i % 2 === 0) for (const dx of [-0.53, 0.53]) cylindre(g, 0.035, 0.035, 0.5, '#9a6b47', x + dx, y + 0.25, z)
    for (const dx of [-0.53, 0.53]) boite(g, 0.07, 0.06, 0.34, '#9a6b47', x + dx, y + 0.5, z, 0.02)
    if (i % 7 === 3) cylindre(g, 0.07, 0.07, y, '#9a6b47', x, y / 2, z)
  }
  planches(g, -5, 1.6, 2.2, 1, 0.14)
  residence(g, 5.7, -5.7)
  transat(g, -5.2, 5.4)
  // La berge : chemin, tables, pins. La place de la file reste dégagée.
  nappe(g, [[-5, 6.45], [-3.6, 4.8], [-0.4, 4], [2, 3.9], [5, 4.2], [8.4, 3.2], [8.4, 4.4], [5.2, 5.3], [2.2, 5], [0, 5.3], [-2.2, 6], [-3.2, 6.45]], 0.1, '#d9cbb8', 0.02)
  camionnette(g, 0.2, -0.55)
  for (const [x, z] of [[-0.6, 5.6], [4.2, 5.6]]) {
    boite(g, 1.2, 0.09, 0.65, '#d99a4e', x, 0.6, z, 0.02)
    for (const d of [-0.55, 0.55]) boite(g, 1.2, 0.08, 0.22, '#c99b6d', x, 0.35, z + d, 0.02)
    for (const dx of [-0.45, 0.45]) boite(g, 0.08, 0.6, 1.2, '#9a6b47', x + dx, 0.3, z, 0.02)
  }
  parasol(g, -3, 4.8, '#ef6f6c'); parasol(g, 1.8, 5.7, '#3b6fa8')
  for (const [x, z, e] of [[7.8, -1.8, 0.9], [6.6, -2, 0.7], [7.9, 6, 0.8], [-7.6, 5.6, 0.7], [-4.6, -0.9, 0.55], [6, -1.4, 0.55]]) pinLandais(g, x, z, e)
  for (let i = 0; i < 45; i++) oyat(g, -3 + h() * 11, -2 + h() * 0.45)
  for (let i = 0; i < 70; i++) boule(g, 0.05, ['#fff8ec', '#ffe45c', '#ffb3c1'][i % 3], -1 + h() * 9, 0.04, 5.8 + h() * 0.6)
  const d = fusionner(g)
  flotteur(d, -6.6, 0.6, '#ee3b3b', 1.1, 0, true)
  flotteur(d, 0.8, -4.6, '#ffc800', 1.3, 2.2, true)
  flotteur(d, -6, -2.2, '#ffffff', 0.9, 4.1, true)
  voilier(d, -6.9, -4.6)
  baigneuse(d, -6.4, 2.2)
  jambes(d, -5.2, 5.4)
  canard(d, -1.2, -2.9, 1.1, 0); canard(d, -1.2, -2.9, 1.1, -0.55, 0.65); canard(d, -1.2, -2.9, 1.1, -0.95, 0.6)
  canard(d, 2.4, -4.4, 0.8, 3)
  ;[[-7.6, -1], [-7, 1.6], [-5.6, -2.6], [1.8, -5.4], [2.6, -3.2], [6.6, -4], [-1.6, -5.9], [-7.8, -3.4]].forEach(([x, z], i) => ride(d, x, z, 0.5 + (i % 3) * 0.25, i * 0.37))
  mouette(d, -3, 4, -4, 2.8, 0.4, 1); mouette(d, 4, 3.4, -4.5, 2, -0.55, 3)
  flaneur(d, [-3, 5.2], [5, 4.6], '#33555e', 38, 0.2, true)
  flaneur(d, [6.8, 4.2], [7.6, 0.4], '#ffc800', 22, 0.7)
  return d
}
