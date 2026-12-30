import * as THREE from 'three'
import { ajouter, boite, boule, cylindre, groupe } from '../formes'

type Parent = THREE.Object3D

export function personnage(p: Parent, chemise: string, peau = '#f2c39b', cheveux = '#5a3b2a'): THREE.Group {
  const g = groupe(p, 0, 0, 0, Math.PI / 5)
  cylindre(g, 0.19, 0.25, 0.55, chemise, 0, 0.48, 0)
  boule(g, 0.19, chemise, 0, 0.75, 0)
  for (const s of [-0.1, 0.1]) cylindre(g, 0.07, 0.07, 0.22, '#4d5a72', s, 0.11, 0)
  boule(g, 0.24, peau, 0, 1.08, 0)
  const coiffe = new THREE.SphereGeometry(0.255, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.1)
  ajouter(g, coiffe, cheveux, 0, 1.11, -0.02).rotation.x = -0.3
  for (const s of [-0.08, 0.08]) boule(g, 0.028, '#2b2b33', s, 1.08, 0.23)
  return g
}

export function cornet(p: Parent, x: number, y: number, z: number, echelle: number, parfums: string[]): void {
  const g = groupe(p, x, y, z)
  g.scale.setScalar(echelle)
  ajouter(g, new THREE.ConeGeometry(0.32, 0.8, 24), '#d99a4e', 0, 0.4, 0).rotation.x = Math.PI
  parfums.forEach((c, i) => boule(g, 0.34 - 0.03 * i, c, 0, 0.9 + i * 0.38, 0))
}

export function pin(p: Parent, x: number, z: number, echelle = 1): void {
  const g = groupe(p, x, 0, z)
  g.scale.setScalar(echelle)
  cylindre(g, 0.13, 0.19, 1.9, '#9a6b47', 0, 0.95, 0)
  for (const [a, b, c, r] of [[0, 2.05, 0, 0.85], [0.5, 1.8, 0.2, 0.55], [-0.45, 1.85, -0.2, 0.6]]) {
    boule(g, r, '#5f9e73', a, b, c).scale.y = 0.62
  }
}

export function parasol(p: Parent, x: number, z: number, couleur: string, serviette = true): void {
  const g = groupe(p, x, 0, z)
  cylindre(g, 0.04, 0.04, 1.4, '#eeeeee', 0, 0.7, 0)
  for (let i = 0; i < 8; i++) {
    const quartier = new THREE.ConeGeometry(0.95, 0.42, 4, 1, true, (i * Math.PI) / 4, Math.PI / 4)
    ajouter(g, quartier, i % 2 ? '#fff8ec' : couleur, 0, 1.55, 0, { side: THREE.DoubleSide })
  }
  if (serviette) boite(g, 0.55, 0.05, 1, couleur, 0.7, 0.04, 0.2, 0.02)
}

export function maison(p: Parent, x: number, z: number, volets: string, l = 2.4): void {
  const g = groupe(p, x, 0, z)
  boite(g, l, 1.9, 2, '#fffaf0', 0, 0.95, 0, 0.1)
  const toit = ajouter(g, new THREE.CylinderGeometry(1.45, 1.45, l + 0.3, 3), '#d96c4f', 0, 2.32, 0)
  toit.rotation.set(-Math.PI / 2, 0, Math.PI / 2)
  toit.scale.set(1, 1, 0.6)
  for (const dx of [-0.6, 0.6]) {
    boite(g, 0.45, 0.6, 0.05, '#9fd8ee', dx, 1.15, 1.02, 0.02)
    for (const s of [-0.33, 0.33]) boite(g, 0.17, 0.66, 0.08, volets, dx + s, 1.15, 1.03, 0.02)
  }
  boite(g, 0.42, 0.85, 0.06, volets, 0, 0.43, 1.02, 0.02)
}

export function camionnette(p: Parent, x: number, z: number): void {
  const t = groupe(p, x, 0, z)
  boite(t, 3.4, 1.95, 1.9, '#fff4e0', -0.35, 1.55, 0, 0.35)
  boite(t, 3.45, 0.65, 1.95, '#7fd0bd', -0.35, 0.9, 0, 0.2)
  boite(t, 1.45, 1.45, 1.86, '#ff9d8f', 2, 1.25, 0, 0.4)
  boite(t, 0.08, 0.62, 1.45, '#9fd8ee', 2.72, 1.55, 0, 0.03, { roughness: 0.2 })
  boite(t, 0.82, 0.62, 0.06, '#9fd8ee', 2.03, 1.58, 0.95, 0.03, { roughness: 0.2 })
  for (const rx of [-1.35, 1.95]) for (const rz of [-0.95, 0.95]) {
    cylindre(t, 0.45, 0.45, 0.3, '#3d3a45', rx, 0.45, rz).rotation.x = Math.PI / 2
    cylindre(t, 0.18, 0.18, 0.34, '#f4efe6', rx, 0.45, rz).rotation.x = Math.PI / 2
  }
  boite(t, 2.2, 0.95, 0.08, '#5b4a57', -0.45, 1.72, 0.96, 0.03)
  boite(t, 2.45, 0.12, 0.45, '#d99a4e', -0.45, 1.22, 1.12, 0.05)
  ;['#ffb3c1', '#fff1b8', '#a8d86e', '#a9764f', '#ff8f7a'].forEach((c, i) => boule(t, 0.16, c, -1.35 + i * 0.45, 1.38, 1.1))
  for (let i = 0; i < 7; i++) {
    boite(t, 0.36, 0.09, 0.85, i % 2 ? '#fff8ec' : '#ef6f6c', -1.53 + i * 0.36, 2.33, 1.3, 0.04).rotation.x = 0.38
  }
  boule(t, 0.2, '#f2c39b', 0.2, 1.85, 0.98)
  boule(t, 0.21, '#c0552f', 0.2, 1.95, 0.9)
  cornet(t, -0.5, 2.45, 0, 1.25, ['#ffb3c1', '#fff1b8', '#a8d86e'])
}
