// Le marché du mail André Rigale, le long du canal du Moïsan.
import * as THREE from 'three'
import { ajouter, boite, boule, cylindre, fusionner, groupe } from '../formes'
import { camionnette, parasol, personnage } from './elements'
import { fanions, nappe, pinLandais, socle } from './outils'

/** Maison landaise : murs blancs, pans de bois, grand toit de tuiles à deux pentes. */
function landaise(g: THREE.Object3D, x: number, z: number, l: number, bois: string) {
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
  for (const dx of [-l / 3, l / 3]) { boite(m, 0.34, 0.45, 0.06, '#9fd8ee', dx, 1.42, face, 0.02); for (const s of [-0.24, 0.24]) boite(m, 0.13, 0.5, 0.07, bois, dx + s, 1.42, face + 0.01, 0.02) }
  boite(m, 0.45, 0.8, 0.06, bois, 0, 0.4, face, 0.02)
  boite(m, l * 0.9, 0.1, 0.55, bois, 0, 0.95, face + 0.3, 0.02).rotation.x = 0.25
}
function platane(g: THREE.Object3D, x: number, z: number, e = 1) {
  const a = groupe(g, x, 0, z); a.scale.setScalar(e)
  boite(a, 0.9, 0.12, 0.9, '#9a6b47', 0, 0.06, 0, 0.02)
  cylindre(a, 0.11, 0.17, 1.9, '#d9cbb8', 0, 0.95, 0)
  for (const [dx, y, dz, r] of [[0, 2.35, 0, 0.75], [0.5, 2.1, 0.2, 0.5], [-0.5, 2.15, -0.1, 0.55], [0.05, 2.85, -0.1, 0.45]]) boule(a, r, '#8fc97a', dx, y, dz, { roughness: 0.9 })
}
function etal(g: THREE.Object3D, x: number, z: number, toit: string, marchandise: string[], a = 0) {
  const e = groupe(g, x, 0, z, a)
  boite(e, 1.8, 0.7, 0.9, '#d99a4e', 0, 0.35, 0, 0.04)
  boite(e, 1.86, 0.45, 0.04, toit, 0, 0.45, 0.47, 0.01)
  for (const px of [-0.85, 0.85]) for (const pz of [-0.42, 0.42]) cylindre(e, 0.035, 0.035, 1.9, '#eeeeee', px, 0.95, pz)
  for (let i = 0; i < 6; i++) {
    const t = boite(e, 0.34, 0.07, 1.3, i % 2 ? '#fff8ec' : toit, -0.85 + i * 0.34, 1.98, 0.05, 0.02); t.rotation.x = 0.16
    boite(e, 0.3, 0.16, 0.05, i % 2 ? '#fff8ec' : toit, -0.85 + i * 0.34, 1.8, 0.7, 0.02)
  }
  for (let i = 0; i < 18; i++) boule(e, 0.12, marchandise[Math.floor(i / 6) % marchandise.length], -0.7 + (i % 6) * 0.28, 0.8, -0.25 + Math.floor(i / 6) * 0.25)
  personnage(e, toit).position.set(0.3, 0.2, -0.65)
  boite(e, 0.5, 0.3, 0.4, '#9a6b47', -1.15, 0.15, 0.3, 0.03)
  boule(e, 0.16, marchandise[0], -1.15, 0.36, 0.3)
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
    fanions(g, new THREE.Vector3(x1, 2.65, z), new THREE.Vector3(x2, 2.65, z))
  }
  pinLandais(g, -8, -6, 0.7); pinLandais(g, -1.2, -5.6, 0.85); pinLandais(g, 0, -5.9, 0.65)
  return fusionner(g)
}
