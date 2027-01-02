import * as THREE from 'three'
import { ajouter, boite, boule, cylindre, groupe } from '../formes'
import { feuillage } from './feuillage'

type Parent = THREE.Object3D

export function personnage(p: Parent, chemise: string, peau = '#e6b48f', cheveux = '#4e3527'): THREE.Group {
  const g = groupe(p, 0, 0, 0, Math.PI / 5)
  for (const s of [-0.075, 0.075]) {
    cylindre(g, 0.058, 0.045, 0.56, '#454c60', s, 0.3, 0)
    boite(g, 0.1, 0.06, 0.18, '#332c2c', s, 0.03, 0.04, 0.02)
  }
  cylindre(g, 0.15, 0.11, 0.46, chemise, 0, 0.8, 0).scale.z = 0.65
  for (const s of [-0.18, 0.18]) {
    cylindre(g, 0.045, 0.035, 0.44, chemise, s, 0.8, 0).rotation.z = s * 0.9
    boule(g, 0.04, peau, s * 1.45, 0.57, 0)
  }
  cylindre(g, 0.045, 0.045, 0.08, peau, 0, 1.06, 0)
  boule(g, 0.135, peau, 0, 1.2, 0).scale.y = 1.12
  const coiffe = new THREE.SphereGeometry(0.15, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2.1)
  ajouter(g, coiffe, cheveux, 0, 1.23, -0.012).rotation.x = -0.35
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
    feuillage(g, r, '#4f7f5c', a, b, c, 0.62)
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

export { camionnette } from './camion'
