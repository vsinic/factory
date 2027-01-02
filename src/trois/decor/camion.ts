// Le fourgon de glacier des années 60 : long, tôle ondulée, petit capot, hayon relevé sur le comptoir.
import * as THREE from 'three'
import { boite, cylindre, groupe } from '../formes'
import { enseigne } from './enseigne'

const CORPS = '#2f6f5c'
const CREME = '#f1e6cc'
const SOMBRE = '#33303a'
const CHROME = '#b9bec6'

function roue(g: THREE.Group, x: number, z: number) {
  const disque = (r: number, e: number, c: string) => cylindre(g, r, r, e, c, x, 0.33, z).rotation.x = Math.PI / 2
  disque(0.33, 0.2, SOMBRE)
  disque(0.18, 0.22, CHROME)
  disque(0.06, 0.25, SOMBRE)
  boite(g, 0.86, 0.07, 0.12, SOMBRE, x, 0.72, z + Math.sign(z) * 0.06, 0.02)
}

/** Vitre et son joint. */
function vitre(g: THREE.Group, l: number, h: number, x: number, y: number, z: number) {
  boite(g, l + 0.08, h + 0.08, 0.03, SOMBRE, x, y, z, 0.01)
  boite(g, l, h, 0.04, '#a9d3dd', x, y, z, 0.01)
}

/** La cabine : profil plongeant vers le petit capot. */
function cabine(g: THREE.Group) {
  const p = new THREE.Shape()
  p.moveTo(0, 0); p.lineTo(1.45, 0); p.lineTo(1.5, 0.45); p.quadraticCurveTo(1.45, 0.72, 0.95, 0.8)
  p.lineTo(0.7, 1.58); p.quadraticCurveTo(0.6, 1.78, 0.35, 1.78); p.lineTo(0, 1.78)
  const geo = new THREE.ExtrudeGeometry(p, { depth: 1.62, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 })
  const m = new THREE.Mesh(geo, boite(g, 0.01, 0.01, 0.01, CORPS, 0, 1, 0).material)
  m.position.set(1.05, 0.48, -0.81)
  m.castShadow = m.receiveShadow = true
  g.add(m)
  for (const z of [-0.85, 0.85]) {
    vitre(g, 0.5, 0.52, 1.42, 1.78, z)
    boite(g, 0.025, 1.5, 0.02, SOMBRE, 1.08, 1.35, z, 0)
    boite(g, 0.025, 0.95, 0.02, SOMBRE, 1.86, 1.08, z, 0)
    boite(g, 0.16, 0.05, 0.05, CHROME, 1.22, 1.34, z, 0.01)
    boite(g, 0.05, 0.26, 0.14, SOMBRE, 2.12, 1.72, z * 1.13, 0.02)
  }
  boite(g, 0.05, 0.62, 1.42, '#a9d3dd', 1.93, 1.75, 0, 0.01).rotation.z = 0.31
  boite(g, 0.07, 0.62, 0.05, SOMBRE, 1.95, 1.75, 0, 0.01).rotation.z = 0.31
  for (let i = 0; i < 5; i++) boite(g, 0.05, 0.035, 0.7, CHROME, 2.56, 0.72 + i * 0.07, 0, 0)
  for (const z of [-0.62, 0.62]) cylindre(g, 0.11, 0.11, 0.07, '#f6e9b0', 2.55, 0.92, z).rotation.z = Math.PI / 2
  boite(g, 0.1, 0.12, 1.78, CHROME, 2.57, 0.52, 0, 0.02)
}

export function camionnette(p: THREE.Object3D, x: number, z: number): void {
  const g = groupe(p, x, 0, z)
  boite(g, 2.95, 1.78, 1.68, CORPS, -0.42, 1.37, 0, 0.06)
  boite(g, 2.9, 0.16, 1.6, CREME, -0.42, 2.32, 0, 0.5)
  boite(g, 4.4, 0.08, 1.72, CREME, 0.29, 1.12, 0, 0.01)
  for (let i = 0; i < 24; i++) for (const cz of [-0.85, 0.85]) boite(g, 0.035, 0.52, 0.025, CORPS, -1.82 + i * 0.12, 0.8, cz, 0.005)
  cabine(g)
  // Le guichet, ses bacs et le hayon relevé.
  boite(g, 2.16, 0.86, 0.04, CREME, -0.55, 1.68, 0.85, 0.01)
  boite(g, 2.04, 0.74, 0.05, '#4a3b42', -0.55, 1.68, 0.855, 0.01)
  for (const y of [1.62, 1.92]) boite(g, 1.9, 0.03, 0.04, '#8a6a4e', -0.55, y, 0.885, 0)
  boite(g, 2.2, 0.06, 0.42, CHROME, -0.55, 1.22, 1.06, 0.01)
  ;['#f3a9ad', '#f6e7b0', '#a9c47f', '#8c5a3c', '#e8926a'].forEach((c, i) => {
    const bx = -1.35 + i * 0.4
    boite(g, 0.34, 0.07, 0.3, SOMBRE, bx, 1.28, 1.08, 0.01)
    boite(g, 0.29, 0.07, 0.25, c, bx, 1.31, 1.08, 0.08)
  })
  const hayon = groupe(g, -0.55, 2.13, 0.87)
  hayon.rotation.x = -0.28
  for (let i = 0; i < 12; i++) {
    const c = i % 2 ? CREME : '#c8574a', px = -1.01 + i * 0.184
    boite(hayon, 0.184, 0.035, 0.66, c, px, 0, 0.33, 0)
    boite(hayon, 0.16, 0.1, 0.02, c, px, -0.06, 0.66, 0.005)
  }
  for (const px of [-1.5, 0.4]) boite(g, 0.03, 0.03, 0.6, CHROME, px, 1.95, 1.12, 0).rotation.x = 0.55
  for (const rx of [-1.3, 1.9]) for (const rz of [-0.84, 0.84]) roue(g, rx, rz)
  enseigne(g, 'GLACES MAMIE JEANNE', 2.7, 0.44, -0.42, 2.62, 0.6)
}
