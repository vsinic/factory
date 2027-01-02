// Biarritz : la Grande Plage, le phare sur sa falaise, le rocher et sa passerelle, le palace rouge et blanc.
import type * as THREE from 'three'
import { boite, boule, cylindre, fusionner, groupe } from '../formes'
import { devanture } from './devanture'
import { drapeau } from './drapeau'
import { flotteur, rouleau } from './eau'
import { ballon, flaneur, mouette } from './faune'
import { h, nappe, socle } from './outils'

function palace(g: THREE.Object3D, x: number, z: number) {
  const p = groupe(g, x, 0, z)
  for (const [dx, l, h0] of [[-1.6, 1.2, 2.5], [0, 2, 2], [1.6, 1.2, 2.5]]) {
    boite(p, l, h0, 1.4, '#ffffff', dx, h0 / 2, 0, 0)
    for (let y = 0.35; y < h0; y += 0.5) boite(p, l + 0.02, 0.1, 1.42, '#ee3b3b', dx, y + 0.2, 0, 0)
    for (let i = 0; i < Math.floor(l / 0.4); i++) for (let y = 0.35; y < h0 - 0.1; y += 0.5) {
      boite(p, 0.16, 0.24, 0.04, '#33555e', dx - l / 2 + 0.24 + i * 0.4, y, 0.72, 0)
    }
    boite(p, l + 0.15, 0.22, 1.55, '#8e3434', dx, h0 + 0.1, 0, 0)
    boite(p, l * 0.65, 0.28, 1, '#33555e', dx, h0 + 0.34, 0, 0)
  }
}
/** La tente de plage rayée. */
function tente(g: THREE.Object3D, x: number, z: number, c: string) {
  for (let i = 0; i < 4; i++) boite(g, 0.16, 0.8, 0.6, i % 2 ? '#ffffff' : c, x - 0.24 + i * 0.16, 0.4, z, 0)
  cylindre(g, 0, 0.5, 0.35, c, x, 0.97, z).rotation.y = Math.PI / 4
}

export function decorBiarritz(): THREE.Group {
  const g = groupe(null)
  socle(g, '#fbf3db')
  nappe(g, [[-8.45, -6.45], [1, -6.45], [-1.5, -4], [-3.4, -2], [-4.2, 2], [-3.6, 6.45], [-8.45, 6.45]], 0.1, '#a9c8cc', 0.05)
  nappe(g, [[-8.45, -6.45], [-0.6, -6.45], [-3, -4.2], [-5, -1], [-5.6, 3], [-5.2, 6.45], [-8.45, 6.45]], 0.1, '#849fa6', 0.08)
  nappe(g, [[-8.45, -6.45], [-4, -6.45], [-6.4, -2], [-7, 2], [-6.8, 6.45], [-8.45, 6.45]], 0.1, '#526a6e', 0.11)
  // La falaise et son phare.
  for (let i = 0; i < 22; i++) boule(g, 0.35 + h() * 0.45, i % 3 ? '#ad735e' : '#6e3b29', 5.4 + h() * 2.7, 0.15 + h() * 0.35, -5.6 + h() * 1.2)
  boite(g, 3, 0.3, 1.5, '#a6bd96', 6.7, 0.9, -5.2, 0)
  cylindre(g, 0.3, 0.42, 2.6, '#ffffff', 7, 2.3, -5.2)
  cylindre(g, 0.4, 0.4, 0.1, '#33555e', 7, 3.65, -5.2)
  cylindre(g, 0.22, 0.22, 0.4, '#ffc800', 7, 3.9, -5.2)
  cylindre(g, 0, 0.34, 0.35, '#ee3b3b', 7, 4.27, -5.2)
  // Le rocher de la Vierge et sa passerelle.
  for (const [x, y, z, r] of [[-6.4, 0.4, -4.4, 0.9], [-5.8, 0.2, -4.9, 0.6], [-6.9, 0.2, -3.9, 0.5], [-6.4, 1.1, -4.4, 0.45]]) boule(g, r, '#6e3b29', x, y, z)
  cylindre(g, 0.05, 0.1, 0.5, '#ffffff', -6.4, 1.75, -4.4)
  for (let i = 0; i <= 14; i++) {
    const x = -5.6 + i * 0.28, z = -4.3 + i * 0.09
    boite(g, 0.3, 0.07, 0.4, '#bd9462', x, 0.75 - i * 0.04, z, 0)
    if (i % 3 === 0) cylindre(g, 0.04, 0.04, 0.75 - i * 0.04, '#6e3b29', x, (0.75 - i * 0.04) / 2, z)
  }
  palace(g, 1.6, -4.6)
  devanture(g, '#ffffff', '#33555e', 'GLACES DE BIARRITZ')
  for (const [x, z, c] of [[-2.6, 4.6, '#ee3b3b'], [-1.4, 5.2, '#33555e'], [-0.2, 5.7, '#ee3b3b'], [4.6, 5, '#33555e'], [6, 5.5, '#ee3b3b'], [7.4, 4.8, '#33555e']] as const) tente(g, x, z, c)
  boite(g, 11, 0.12, 0.8, '#bd9462', 2.6, 0.04, 3.8, 0)
  for (const x of [5.2, 6.6, 7.9]) { cylindre(g, 0.08, 0.1, 1.2, '#6e3b29', x, 0.6, -0.6); boule(g, 0.65, '#5e7350', x, 1.4, -0.6).scale.y = 0.6 }
  const d = fusionner(g)
  let k = 0
  for (const [x, y] of [[-4, 0.08], [-5.4, 0.11], [-6.8, 0.14]]) for (const [z0, z1] of [[-2.6, 0.8], [1.6, 5.8]]) rouleau(d, x, y, z0, z1, k++ * 0.29)
  flotteur(d, -5.4, 0.4, '#ee3b3b', 1.8, 0)
  flotteur(d, -6, 3.4, '#ffc800', 1.4, 2.6)
  flotteur(d, -5.2, -1.8, '#ffffff', 1, 4.4)
  drapeau(d, 7, 4.5, -5.2, '#ee3b3b', 0.5)
  ballon(d, [1.6, 5.2], [3, 5.6])
  flaneur(d, [-3, 3.8], [7.6, 3.8], '#ffffff', 28, 0.3, true)
  flaneur(d, [7.6, 2.4], [3.8, 2.8], '#ee3b3b', 18, 0.8)
  mouette(d, -4, 3.8, -3, 2.8, 0.5, 1); mouette(d, 5, 5.2, -4, 2.4, -0.45, 3); mouette(d, -2, 4.6, 2, 3.6, 0.35, 5)
  return d
}
