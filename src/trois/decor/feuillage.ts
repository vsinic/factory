// Un houppier fait de petites touffes à facettes, plutôt qu'une grosse boule lisse.
import * as THREE from 'three'
import { ajouter } from '../formes'

export function feuillage(p: THREE.Object3D, r: number, couleur: string, x: number, y: number, z: number, aplati = 0.7): void {
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4, t = 1 - (i + 0.5) / 7, c = Math.sqrt(1 - t * t)
    const touffe = ajouter(p, new THREE.IcosahedronGeometry(r * (0.34 + (i % 3) * 0.06), 0), couleur,
      x + Math.cos(a) * c * r * 0.75, y + t * r * aplati * 0.75, z + Math.sin(a) * c * r * 0.75)
    touffe.rotation.set(a, a * 0.7, 0)
  }
}
