// L'eau et ce qui flotte : rouleaux, rides, surfeurs, paddles.
import * as THREE from 'three'
import { ajouter, boite, boule, cylindre, fusionner, groupe } from '../formes'
import { bouger } from '../vie'
import { personnage } from './elements'

type P = THREE.Object3D

/** Un rouleau d'écume qui avance vers la plage, s'amincit et repart. */
export function rouleau(p: P, x: number, y: number, z0: number, z1: number, phase: number) {
  const g = groupe(p)
  const pts = Array.from({ length: 9 }, (_, k) => {
    const z = z0 + ((z1 - z0) * k) / 8
    return new THREE.Vector3(Math.sin(z * 1.3) * 0.28, y, z)
  })
  ajouter(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.07, 6), '#ffffff', 0, 0, 0)
  bouger(g, t => {
    const u = (t * 0.16 + phase) % 1
    g.position.set(x - 0.5 + u * 1.1, 0, Math.sin(t * 0.5 + phase * 9) * 0.15)
    g.scale.set(1, 1, Math.min(1, Math.sin(u * Math.PI) * 1.6))
  })
}

/** Une ride sur l'eau calme, qui glisse et s'efface. */
export function ride(p: P, x: number, z: number, longueur: number, phase: number) {
  const r = boite(p, 0.07, 0.015, longueur, '#a9c8cc', x, 0.11, z, 0)
  bouger(r, t => {
    const u = (t * 0.12 + phase) % 1
    r.position.x = x + u * 0.9
    r.scale.z = Math.sin(u * Math.PI)
  })
}

/** Quelqu'un sur sa planche : il tangue, glisse le long d'une boucle, et un surfeur saute parfois. */
export function flotteur(p: P, x: number, z: number, planche: string, rayon: number, phase: number, rame = false) {
  const g = groupe(p)
  const b = groupe(g)
  boule(b, 0.6, planche, 0, 0, 0).scale.set(0.4, 0.13, 1.1)
  const s = fusionner(personnage(groupe(b, 0, 0.02, 0), '#33555e'))
  s.scale.setScalar(0.65)
  const pagaie = rame ? cylindre(b, 0.025, 0.025, 1.1, '#6e3b29', 0.25, 0.5, 0) : null
  bouger(g, t => {
    const a = t * 0.22 + phase
    g.position.set(x + Math.cos(a) * rayon * 0.5, 0.12 + Math.sin(t * 2 + phase) * 0.04, z + Math.sin(a) * rayon)
    g.rotation.y = Math.atan2(-Math.sin(a) * 0.5, Math.cos(a))
    b.rotation.z = Math.sin(t * 1.7 + phase * 3) * 0.12
    const saut = rame ? 0 : Math.max(0, Math.sin(t * 0.9 + phase * 5) - 0.9) * 5
    b.position.y = saut
    if (pagaie) pagaie.rotation.x = Math.sin(t * 2.4 + phase) * 0.7
  })
}
