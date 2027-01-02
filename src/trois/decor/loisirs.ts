// Les détails vivants du lac et du marché : voilier, baigneuse, bronzeuse, vendeurs, guirlandes.
import * as THREE from 'three'
import { ajouter, boite, boule, cylindre, fusionner, groupe } from '../formes'
import { bouger } from '../vie'
import { personnage } from './elements'
import { fanions } from './outils'

type P = THREE.Object3D

export function voilier(p: P, x: number, z: number) {
  const g = groupe(p, x, 0.1, z, 0.5)
  boite(g, 0.5, 0.22, 1.4, '#ffffff', 0, 0.1, 0, 0.14)
  cylindre(g, 0.025, 0.025, 1.6, '#6e3b29', 0, 0.9, 0)
  const forme = new THREE.Shape()
  forme.moveTo(0, 0); forme.lineTo(0.75, 0); forme.lineTo(0, 1.3)
  ajouter(g, new THREE.ShapeGeometry(forme), '#fff8ec', 0.02, 0.35, 0, { side: THREE.DoubleSide }).rotation.y = Math.PI / 2
  bouger(g, t => {
    g.position.x = x + Math.sin(t * 0.09) * 1.2
    g.position.y = 0.1 + Math.sin(t * 1.4) * 0.03
    g.rotation.z = Math.sin(t * 0.8) * 0.09
  })
}

/** La baigneuse au bonnet jaune : elle flotte, et plonge de temps en temps. */
export function baigneuse(p: P, x: number, z: number) {
  const g = groupe(p, x, 0, z)
  cylindre(g, 0.14, 0.11, 0.38, '#141414', 0, 0.28, 0).scale.z = 0.6
  boule(g, 0.13, '#d69e88', 0, 0.6, 0); boule(g, 0.135, '#ffc800', 0, 0.68, -0.02)
  const onde = ajouter(groupe(p, x, 0.11, z), new THREE.TorusGeometry(0.3, 0.025, 6, 24), '#ffffff', 0, 0, 0)
  onde.rotation.x = Math.PI / 2
  bouger(g, t => {
    const plonge = Math.max(0, Math.sin(t * 0.45) - 0.85) * 5
    g.position.y = Math.sin(t * 2.2) * 0.04 - plonge
    g.rotation.y = Math.sin(t * 0.3) * 1.2
  })
  bouger(onde, t => onde.scale.setScalar(0.8 + ((t * 0.5) % 1) * 0.8))
}

export function transat(p: P, x: number, z: number) {
  const g = groupe(p, x, 0, z, 0.35)
  boite(g, 1.6, 0.08, 0.6, '#33555e', 0, 0.3, 0, 0.03)
  boite(g, 0.6, 0.08, 0.6, '#33555e', -0.95, 0.5, 0, 0.03).rotation.z = -0.75
  for (const dx of [-0.6, 0.6]) boite(g, 0.08, 0.3, 0.6, '#bd9462', dx, 0.14, 0, 0.02)
  boite(g, 0.55, 0.18, 0.28, '#ee3b3b', -0.2, 0.43, 0, 0.5)
  boule(g, 0.15, '#d69e88', -0.62, 0.68, 0); boule(g, 0.165, '#141414', -0.68, 0.73, -0.02)
}

/** Les jambes de la bronzeuse, qui se balancent l'une après l'autre. */
export function jambes(p: P, x: number, z: number) {
  const g = groupe(p, x, 0, z, 0.35)
  const deux = [-0.08, 0.08].map(dz => {
    const j = groupe(g, 0.1, 0.4, dz)
    boite(j, 0.65, 0.09, 0.1, '#d69e88', 0.32, 0, 0, 0.4)
    return j
  })
  bouger(g, t => deux.forEach((j, i) => (j.rotation.z = Math.max(0, Math.sin(t * 2 + i * Math.PI)) * 0.8)))
}

/** Chaque vendeur a son tic : il s'affaire, hèle le passant ou sautille. */
export function vendeur(p: P, x: number, z: number, chemise: string, i: number) {
  const g = groupe(p, x, 0, z)
  const s = fusionner(personnage(groupe(g), chemise))
  bouger(g, t => {
    const u = t + i * 1.7
    s.rotation.y = i % 3 === 0 ? Math.sin(u * 0.8) * 1.1 : Math.sin(u * 0.4) * 0.35
    s.rotation.z = i % 3 === 1 ? Math.sin(u * 3) * 0.1 : 0
    s.position.y = i % 3 === 2 ? Math.max(0, Math.sin(u * 5)) * Math.max(0, Math.sin(u * 0.7)) * 0.18 : 0
  })
}

export function guirlande(p: P, x1: number, x2: number, y: number, z: number) {
  const g = groupe(p, 0, y, z)
  const f = groupe(g)
  fanions(f, new THREE.Vector3(x1, 0, 0), new THREE.Vector3(x2, 0, 0))
  fusionner(f)
  bouger(g, t => (g.rotation.x = Math.sin(t * 1.6 + x1) * 0.18))
}
