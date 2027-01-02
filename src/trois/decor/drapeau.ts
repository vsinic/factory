// Un drapeau qui claque au vent.
import type * as THREE from 'three'
import { boite, groupe } from '../formes'
import { bouger } from '../vie'

export function drapeau(p: THREE.Object3D, x: number, y: number, z: number, couleur: string, l: number) {
  const g = groupe(p, x, y, z)
  const bandes = Array.from({ length: 4 }, (_, i) => boite(g, 0.03, l * 0.65, l / 4, couleur, 0, 0, (i + 0.5) * (l / 4), 0))
  bouger(g, t => bandes.forEach((b, i) => {
    b.position.x = Math.sin(t * 6 - i * 1.1 + z) * 0.03 * (i + 1)
    b.position.y = -Math.max(0, Math.sin(t * 0.6 + x)) * 0.02 * i
  }))
}
