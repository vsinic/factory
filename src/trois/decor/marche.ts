// Le marché du mail André Rigale, le long du canal du Moïsan.
import * as THREE from 'three'
import { ajouter, boite, boule, cylindre, fusionner, groupe } from '../formes'
import { ride } from './eau'
import { camionnette, parasol } from './elements'
import { canard, flaneur, mouette } from './faune'
import { guirlande, vendeur } from './loisirs'
import { feuillage } from './feuillage'
import { nappe, pinLandais, socle } from './outils'

/** Maison landaise : murs blancs, pans de bois, grand toit de tuiles à deux pentes. */
export function landaise(g: THREE.Object3D, x: number, z: number, l: number, bois: string) {
  const m = groupe(g, x, 0, z)
  boite(m, l, 1.9, 1.9, '#fffaf0', 0, 0.95, 0, 0.04)
  const pignon = new THREE.Shape(); pignon.moveTo(-l / 2, 0); pignon.lineTo(l / 2, 0); pignon.lineTo(0, 0.9)
  const geo = new THREE.ExtrudeGeometry(pignon, { depth: 1.9, bevelEnabled: false }); geo.translate(0, 0, -0.95)
  ajouter(m, geo, '#fffaf0', 0, 1.9, 0)
  const pente = Math.atan2(0.9, l / 2), long = Math.hypot(0.9, l / 2) + 0.25
  for (const s of [-1, 1]) boite(m, long, 0.14, 2.3, '#d96c4f', (s * l) / 4 + s * 0.08, 2.4, 0, 0.03).rotation.z = -s * pente
  const face = 0.97
  for (const dx of [-l / 2 + 0.06, -l / 6, l / 6, l / 2 - 0.06]) boite(m, 0.09, 1.9, 0.04, bois, dx, 0.95, face, 0.01)
  for (const y of [0.98, 1.88]) boite(m, l, 0.1, 0.05, bois, 0, y, face, 0.01)
  boite(m, 0.09, 0.85, 0.05, bois, 0, 2.3, face, 0.01)
  for (const dx of [-l / 3, l / 3]) { // fenêtres à petits carreaux, appui et volets à lames
    boite(m, 0.44, 0.58, 0.05, '#f1e6cc', dx, 1.42, face, 0)
    boite(m, 0.34, 0.48, 0.07, '#6d8f9c', dx, 1.42, face, 0)
    boite(m, 0.025, 0.48, 0.09, '#f1e6cc', dx, 1.42, face, 0)
    boite(m, 0.34, 0.025, 0.09, '#f1e6cc', dx, 1.46, face, 0)
    boite(m, 0.52, 0.05, 0.16, '#b9a58c', dx, 1.11, face + 0.04, 0)
    for (const s of [-0.31, 0.31]) {
      boite(m, 0.17, 0.56, 0.06, bois, dx + s, 1.42, face + 0.01, 0)
      for (let k = 0; k < 5; k++) boite(m, 0.13, 0.025, 0.08, '#f1e6cc', dx + s, 1.22 + k * 0.1, face + 0.01, 0)
    }
  }
  boite(m, 0.52, 0.9, 0.04, '#f1e6cc', 0, 0.45, face, 0)
  boite(m, 0.4, 0.82, 0.07, bois, 0, 0.42, face, 0)
  boule(m, 0.03, '#d9b54a', 0.12, 0.42, face + 0.06)
  boite(m, 0.7, 0.08, 0.3, '#b9a58c', 0, 0.04, face + 0.14, 0)
  boite(m, 0.28, 0.75, 0.28, '#c9876a', l / 4, 2.85, -0.3, 0)
  boite(m, 0.36, 0.08, 0.36, '#8f5a48', l / 4, 3.24, -0.3, 0)
  for (const s of [-1, 1]) for (let k = 1; k < 5; k++) { // les rangs de tuiles
    const t = k / 5
    boite(m, 0.05, 0.05, 2.32, '#a9503e', (s * l * (1 - t)) / 2, 2.41 * 1 + 0.9 * t - 0.45 + 0.09, 0, 0)
  }
}
export function platane(g: THREE.Object3D, x: number, z: number, e = 1) {
  const a = groupe(g, x, 0, z); a.scale.setScalar(e)
  boite(a, 0.9, 0.12, 0.9, '#9a6b47', 0, 0.06, 0, 0.02)
  cylindre(a, 0.11, 0.17, 1.9, '#d9cbb8', 0, 0.95, 0)
  for (const [dx, y, dz, r] of [[0, 2.35, 0, 0.75], [0.5, 2.1, 0.2, 0.5], [-0.5, 2.15, -0.1, 0.55], [0.05, 2.85, -0.1, 0.45]]) feuillage(a, r, dx, y, dz, 0.65)
}
function etal(g: THREE.Object3D, x: number, z: number, toit: string, marchandise: string[], a = 0) {
  const e = groupe(g, x, 0, z, a)
  boite(e, 1.7, 0.05, 0.85, '#8a6a4e', 0, 0.72, 0, 0) // le plateau sur tréteaux, et sa nappe
  boite(e, 1.72, 0.34, 0.02, toit, 0, 0.55, 0.43, 0)
  for (const px of [-0.75, 0.75]) for (const pz of [-0.35, 0.35]) cylindre(e, 0.025, 0.025, 0.72, '#55504f', px, 0.36, pz)
  for (const px of [-0.85, 0.85]) for (const pz of [-0.45, 0.45]) cylindre(e, 0.018, 0.018, 2, '#77747a', px, 1, pz)
  for (let i = 0; i < 10; i++) { // la toile à deux pentes et son feston
    const c = i % 2 ? '#f1e6cc' : toit, px = -0.81 + i * 0.18
    for (const s of [-1, 1]) boite(e, 0.18, 0.025, 0.56, c, px, 2.1, s * 0.25, 0).rotation.x = s * 0.3
    boite(e, 0.16, 0.12, 0.02, c, px, 1.94, 0.52, 0)
  }
  for (let c = 0; c < 3; c++) { // trois cagettes bien remplies
    const cx = -0.54 + c * 0.54
    boite(e, 0.48, 0.1, 0.62, '#a8825c', cx, 0.79, 0.02, 0)
    for (let i = 0; i < 20; i++) boule(e, 0.055, marchandise[c % marchandise.length], cx - 0.17 + (i % 4) * 0.115, 0.86 + (i % 3) * 0.012, -0.21 + Math.floor(i / 4) * 0.115)
    boite(e, 0.16, 0.1, 0.02, '#f1e6cc', cx, 0.78, 0.44, 0)
  }
  for (let i = 0; i < 2; i++) boite(e, 0.46, 0.2, 0.34, '#a8825c', -1.15, 0.1 + i * 0.21, 0.25, 0)
}

export function decorMarche(): THREE.Group {
  const g = groupe(null)
  socle(g, '#d9cbb8')
  // Les maisons du fond, puis le canal du Moïsan et sa passerelle.
  for (const [x, l, c] of [[-6.8, 2.6, '#c8443f'], [-3.8, 2.4, '#3f8f6b'], [2.3, 2.6, '#c8443f'], [5.2, 2.2, '#3b6fa8'], [7.5, 1.7, '#3f8f6b']] as const) landaise(g, x, -5.3, l, c)
  nappe(g, [[-8.45, -3.5], [-3, -3.8], [2, -3.3], [8.4, -3.6], [8.4, -1.9], [2, -1.6], [-3, -2.1], [-8.45, -1.8]], 0.1, '#55bfd0', 0.05)
  for (const z of [-3.65, -1.7]) boite(g, 16.8, 0.14, 0.22, '#c99b6d', 0, 0.07, z, 0.03)
  for (let i = 0; i <= 12; i++) {
    const t = i / 12, z = -4.2 + 3.1 * t, y = 0.18 + Math.sin(t * Math.PI) * 0.55
    boite(g, 1.4, 0.09, 0.3, '#d99a4e', -0.9, y, z, 0.02)
    for (const dx of [-1.57, -0.23]) { cylindre(g, 0.035, 0.035, 0.5, '#9a6b47', dx, y + 0.25, z); boite(g, 0.07, 0.06, 0.3, '#9a6b47', dx, y + 0.5, z, 0.02) }
  }
  // Le mail : dallage, platanes, étals, guirlandes.
  for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) boite(g, 0.95, 0.03, 0.95, '#e6d9c6', -7.6 + i * 1.01, 0.015, -0.6 + j * 0.98, 0.01)
  for (const x of [-7.5, -4.6, 7.7]) platane(g, x, -0.8, 0.85)
  for (const [x, z] of [[-8, 3.2], [8, 4]]) platane(g, x, z, 0.8)
  etal(g, -6.5, 1.1, '#ef6f6c', ['#ff8f7a', '#ef6f6c', '#f5b83d'])
  etal(g, -4.3, 1.1, '#3f8f6b', ['#8fc97a', '#a8d86e', '#5f9e73'])
  etal(g, -6.5, 5.2, '#3b6fa8', ['#c9ced8', '#9fc9ec'])
  etal(g, -1.2, 5.6, '#f5b83d', ['#fff1b8', '#ffe45c', '#d98e3f'])
  etal(g, 1.5, 5.6, '#c8443f', ['#a9764f', '#e8c497'])
  etal(g, 5.8, -0.4, '#3f8f6b', ['#c9a7e8', '#ffb3c1'])
  camionnette(g, 0.2, -0.55)
  for (const [x, z] of [[4.4, 5.7], [7, 5.7]]) {
    cylindre(g, 0.42, 0.42, 0.06, '#fff8ec', x, 0.65, z); cylindre(g, 0.04, 0.04, 0.65, '#3d3a45', x, 0.32, z)
    for (const dx of [-0.65, 0.65]) { boite(g, 0.38, 0.08, 0.38, '#c8443f', x + dx, 0.4, z, 0.03); boite(g, 0.08, 0.45, 0.38, '#c8443f', x + dx * 1.27, 0.65, z, 0.03); cylindre(g, 0.03, 0.03, 0.4, '#3d3a45', x + dx, 0.2, z) }
    parasol(g, x, z - 0.05, '#c8443f', false)
  }
  for (const [x1, x2, z] of [[-7.6, -2.2, -1.4], [3.4, 8, -1.4]]) {
    for (const x of [x1, x2]) cylindre(g, 0.04, 0.05, 2.7, '#3d3a45', x, 1.35, z)
  }
  pinLandais(g, -8, -6, 0.7); pinLandais(g, -1.2, -5.6, 0.85); pinLandais(g, 0, -5.9, 0.65)
  const d = fusionner(g)
  ;[[-6.5, 1.1, '#ee3b3b'], [-4.3, 1.1, '#3f8f6b'], [-6.5, 5.2, '#33555e'], [-1.2, 5.6, '#ffc800'], [1.5, 5.6, '#8e3434'], [5.8, -0.4, '#3f8f6b']]
    .forEach(([x, z, c], i) => vendeur(d, (x as number) + 0.3, (z as number) - 0.65, c as string, i))
  for (const [x1, x2, z] of [[-7.6, -2.2, -1.4], [3.4, 8, -1.4]]) guirlande(d, x1, x2, 2.65, z)
  for (let i = 0; i < 9; i++) ride(d, -7.6 + i * 1.75 + (i > 3 ? 0.9 : 0), -2.6 - (i % 2) * 0.35, 0.45, i * 0.29)
  canard(d, 4.6, -2.6, 0.9, 1); canard(d, 4.6, -2.6, 0.9, 0.4, 0.65)
  mouette(d, 0, 4.4, -4, 3.5, 0.4, 0)
  flaneur(d, [-7.8, 2.6], [-2.6, 2.9], '#ffffff', 21, 0, true)
  flaneur(d, [7.8, 2.4], [3, 3.2], '#ff9469', 17, 0.4)
  flaneur(d, [-3, 4.2], [3.4, 4.4], '#33555e', 24, 0.75)
  return d
}
