// Hossegor : villas basco-landaises, lac marin aux voiliers, grands pins et planches de surf.
import type * as THREE from 'three'
import { boite, boule, cylindre, fusionner, groupe } from '../formes'
import { devanture } from './devanture'
import { flotteur, ride, rouleau } from './eau'
import { parasol } from './elements'
import { ballon, flaneur, mouette } from './faune'
import { voilier } from './loisirs'
import { h, nappe, pinLandais, socle } from './outils'

/** Grand toit dissymétrique, murs blancs, colombages et volets. */
function villa(g: THREE.Object3D, x: number, z: number, bois: string, e = 1) {
  const v = groupe(g, x, 0, z)
  v.scale.setScalar(e)
  boite(v, 2.2, 1.7, 1.6, '#ffffff', 0, 0.85, 0, 0)
  boite(v, 1.7, 0.16, 2, '#ee3b3b', -0.62, 2.18, 0, 0).rotation.z = 0.55
  boite(v, 1.2, 0.16, 2, '#ee3b3b', 0.86, 2.22, 0, 0).rotation.z = -0.62
  boite(v, 1.5, 0.75, 1.5, '#ffffff', 0.05, 1.95, 0, 0)
  for (const dx of [-1.05, -0.4, 0.4, 1.05]) boite(v, 0.08, 1.7, 0.05, bois, dx, 0.85, 0.81, 0)
  boite(v, 2.2, 0.09, 0.05, bois, 0, 1.05, 0.81, 0)
  for (const dx of [-0.72, 0.72]) boite(v, 0.36, 0.46, 0.06, bois, dx, 1.4, 0.82, 0)
  boite(v, 0.44, 0.8, 0.06, bois, 0, 0.4, 0.82, 0)
}

export function decorHossegor(): THREE.Group {
  const g = groupe(null)
  socle(g, '#fbf3db')
  nappe(g, [[-8.45, -6.45], [-1, -6.45], [-1.8, -3.6], [-4.6, -1.6], [-4.4, 2], [-8.45, 3.4]], 0.1, '#a9c8cc', 0.06)
  nappe(g, [[-8.45, -6.45], [-2.6, -6.45], [-3.4, -4], [-5.8, -2], [-5.8, 1], [-8.45, 2]], 0.1, '#849fa6', 0.09)
  villa(g, 0, -4.6, '#8e3434'); villa(g, 3.4, -4.4, '#5e7350', 1.15); villa(g, 6.8, -3.6, '#33555e')
  devanture(g, '#ffffff', '#5e7350', 'GLACES D’HOSSEGOR')
  nappe(g, [[-3.6, 3.4], [-0.5, 3.8], [4, 3.6], [8.4, 4.4], [8.4, 6.45], [-3.6, 6.45]], 0.1, '#e5dec7', 0.02)
  for (const [x, z, e] of [[-3.4, -2.6, 0.8], [1.8, -5.8, 1], [5.2, -5.8, 0.85], [7.8, -0.6, 1], [7.4, 2.6, 0.7], [-3.6, 5.6, 0.7]]) pinLandais(g, x, z, e)
  ;['#ee3b3b', '#ffc800', '#33555e', '#ffffff'].forEach((c, i) => {
    const s = boule(g, 0.6, c, 4.6 + i * 0.45, 0.75, -0.4); s.scale.set(0.2, 1.3, 0.45); s.rotation.z = 0.12
  })
  for (const x of [-6.2, -4.8]) cylindre(g, 0.06, 0.06, 0.7, '#6e3b29', x, 0.35, 2.4)
  boite(g, 2, 0.1, 0.7, '#bd9462', -5.5, 0.72, 2.4, 0)
  parasol(g, -2.8, 4.6, '#ee3b3b'); parasol(g, 5.4, 5, '#33555e')
  const d = fusionner(g)
  voilier(d, -6.4, -4.6); voilier(d, -6.8, -1)
  flotteur(d, -5.4, -3.4, '#ffc800', 1, 1.2, true)
  for (let i = 0; i < 7; i++) ride(d, -8 + h() * 2.6, -5.6 + i * 1.1, 0.6, i * 0.31)
  rouleau(d, -5, 0.08, -0.6, 1.8, 0.4)
  ballon(d, [-1.8, 5.2], [0.2, 5.6])
  flaneur(d, [-3.4, 3.8], [6.6, 4.2], '#ffc800', 30, 0.1, true)
  mouette(d, -5, 3.6, -2, 2.6, 0.45, 0); mouette(d, 3, 4.6, -4, 3, -0.4, 2)
  return d
}
