// Les bêtes et les promeneurs : mouettes, canards, chien, flâneurs, joueurs de ballon.
import * as THREE from 'three'
import { boite, boule, cylindre, fusionner, groupe } from '../formes'
import { bouger } from '../vie'
import { personnage } from './elements'

type P = THREE.Object3D

/** Une mouette qui tourne en battant des ailes, et plane de temps en temps. */
export function mouette(p: P, x: number, y: number, z: number, rayon: number, vitesse: number, phase: number) {
  const g = groupe(p)
  boule(g, 0.14, '#ffffff', 0, 0, 0).scale.set(1.9, 0.8, 0.8)
  boule(g, 0.09, '#ffffff', 0.28, 0.07, 0)
  boite(g, 0.14, 0.04, 0.05, '#ffc800', 0.4, 0.05, 0, 0)
  const ailes = [-1, 1].map(s => {
    const a = groupe(g)
    boite(a, 0.24, 0.03, 0.55, '#ffffff', 0, 0, s * 0.33, 0)
    boite(a, 0.16, 0.035, 0.18, '#33555e', -0.02, 0, s * 0.68, 0)
    return a
  })
  bouger(g, t => {
    const a = t * vitesse + phase
    g.position.set(x + Math.cos(a) * rayon, y + Math.sin(a * 2.3) * 0.25, z + Math.sin(a) * rayon * 0.6)
    g.rotation.y = Math.atan2(-Math.cos(a) * 0.6, -Math.sin(a))
    const bat = Math.sin(t * 9 + phase) * 0.55 * Math.max(0, Math.sin(t * 0.8 + phase * 3))
    ailes[0].rotation.x = bat + 0.12
    ailes[1].rotation.x = -bat - 0.12
  })
}

/** Un canard qui fait son tour, suivi ou non d'un autre. */
export function canard(p: P, x: number, z: number, rayon: number, phase: number, taille = 1) {
  const g = groupe(p)
  const c = groupe(g)
  boule(c, 0.2, '#ffffff', 0, 0.05, 0).scale.set(1.5, 0.8, 1)
  boule(c, 0.11, '#4f7f5c', 0.25, 0.25, 0)
  boite(c, 0.13, 0.05, 0.08, '#ff9469', 0.38, 0.23, 0, 0)
  c.scale.setScalar(taille)
  bouger(g, t => {
    const a = t * 0.25 + phase
    g.position.set(x + Math.cos(a) * rayon, 0.14 + Math.sin(t * 3 + phase * 5) * 0.025, z + Math.sin(a) * rayon * 0.5)
    g.rotation.y = Math.atan2(-Math.cos(a) * 0.5, -Math.sin(a))
    c.rotation.x = Math.sin(t * 0.7 + phase * 7) > 0.93 ? 0.5 : 0 // il pique une tête
  })
}

/** Un promeneur qui va et vient entre deux points, avec une petite halte à chaque bout. */
export function flaneur(p: P, a: [number, number], b: [number, number], chemise: string, duree: number, phase: number, chien = false) {
  const g = groupe(p)
  const corps = fusionner(personnage(groupe(g), chemise))
  corps.rotation.y = 0
  corps.scale.setScalar(0.9)
  let bete: THREE.Group | null = null
  if (chien) {
    bete = groupe(g, 0.35, 0, 0.6)
    boite(bete, 0.22, 0.2, 0.46, '#ad735e', 0, 0.28, 0, 0.3)
    boule(bete, 0.13, '#ad735e', 0, 0.46, 0.27)
    for (const x of [-0.07, 0.07]) for (const z of [-0.16, 0.16]) cylindre(bete, 0.03, 0.03, 0.2, '#6e3b29', x, 0.1, z)
    cylindre(bete, 0.025, 0.025, 0.22, '#6e3b29', 0, 0.46, -0.28).rotation.x = -0.7
  }
  bouger(g, t => {
    const u = (t / duree + phase) % 1
    const aller = u < 0.5
    const k = Math.min(1, ((u * 2) % 1) / 0.85)
    const [de, vers] = aller ? [a, b] : [b, a]
    g.position.set(de[0] + (vers[0] - de[0]) * k, 0, de[1] + (vers[1] - de[1]) * k)
    g.rotation.y = Math.atan2(vers[0] - de[0], vers[1] - de[1]) + (k === 1 ? Math.sin(t * 1.5) * 0.9 : 0)
    corps.position.y = k < 1 ? Math.abs(Math.sin(t * 7 + phase * 9)) * 0.07 : 0
    corps.rotation.z = k < 1 ? Math.sin(t * 7 + phase * 9) * 0.05 : 0
    if (bete) bete.position.y = k < 1 ? Math.abs(Math.sin(t * 12)) * 0.09 : 0
  })
}

/** Deux enfants qui se renvoient le ballon. */
export function ballon(p: P, a: [number, number], b: [number, number]) {
  const g = groupe(p)
  const joueurs = [a, b].map(([x, z], i) => {
    const s = fusionner(personnage(groupe(g, x, 0, z), i ? '#ffc800' : '#ee3b3b'))
    s.scale.setScalar(0.75)
    s.rotation.y = Math.atan2((i ? a : b)[0] - x, (i ? a : b)[1] - z)
    return s
  })
  const balle = boule(g, 0.2, '#ee3b3b', 0, 1, 0)
  boule(balle, 0.205, '#ffffff', 0, 0, 0).scale.set(0.35, 1, 1)
  bouger(g, t => {
    const u = (t * 0.6) % 2, k = u < 1 ? u : 2 - u
    balle.position.set(a[0] + (b[0] - a[0]) * k, 0.9 + Math.sin(k * Math.PI) * 1.1, a[1] + (b[1] - a[1]) * k)
    balle.rotation.z = t * 4
    joueurs.forEach((j, i) => (j.position.y = Math.max(0, 0.25 - Math.abs(k - i)) * 0.9))
  })
}
