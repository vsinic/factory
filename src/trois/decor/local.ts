import type * as THREE from 'three'
import { LOCAL } from '../../sim/donnees'
import { boite, boule, cylindre, fusionner, groupe } from '../formes'
import { centre } from '../repere'
import { parasol } from './elements'
import { flaneur, mouette } from './faune'

/** La pièce du labo (12 × 10 cases) et, devant, la terrasse où les clients font la queue. */
export function decorLocal(): THREE.Group {
  const g = groupe(null)
  boite(g, 12.2, 0.7, 12.4, '#c99b6d', 0, -0.4, 1.1, 0.25)
  for (let x = 0; x < LOCAL.largeur; x++) for (let y = 0; y < LOCAL.hauteur; y++) {
    const [cx, cz] = centre(x, y)
    boite(g, 0.98, 0.12, 0.98, (x + y) % 2 ? '#fbf1e0' : '#bfe3d6', cx, 0, cz, 0.03)
  }
  boite(g, 12, 0.12, 2, '#e8c497', 0, 0, 6.1, 0.03)
  boite(g, 12, 3.6, 0.35, '#fff1dc', 0, 1.8, -5.2)
  boite(g, 0.35, 3.6, 10.4, '#ffe3cf', -6.2, 1.8, -0.15)
  for (const x of [-3.2, 1.2]) {
    boite(g, 2.1, 1.3, 0.1, '#3b6fa8', x, 2.45, -5, 0.04)
    boite(g, 1.85, 1.08, 0.12, '#bfe9f5', x, 2.45, -4.98, 0.02)
    boule(g, 0.3, '#5f9e73', x - 0.45, 2.15, -4.92).scale.set(1, 0.7, 0.1)
    boule(g, 0.38, '#5f9e73', x + 0.4, 2.25, -4.92).scale.set(1, 0.7, 0.1)
  }
  for (const x of [-4.9, 3.4]) for (const y of [1.6, 2.5]) { // les étagères à bocaux
    boite(g, 2, 0.09, 0.45, '#c99b6d', x, y, -4.8, 0.02)
    ;['#ffb3c1', '#fff1b8', '#a8d86e', '#a9764f', '#ff8f7a'].forEach((c, i) => cylindre(g, 0.15, 0.15, 0.36, c, x - 0.75 + i * 0.37, y + 0.23, -4.8))
  }
  for (const z of [-3, 0, 3]) { // les appliques
    boite(g, 0.1, 0.5, 0.8, '#d99a4e', -5.95, 1.9, z, 0.03)
    boule(g, 0.22, '#ffe45c', -5.75, 2.4, z)
  }
  parasol(g, -5, 6.2, '#ef6f6c', false)
  const d = fusionner(g)
  flaneur(d, [-5.4, 7], [5.4, 7], '#33555e', 30, 0.3, true)
  mouette(d, -2, 5, -6, 4, 0.35, 0)
  return d
}
