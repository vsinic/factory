// La devanture d'une boutique, face à la file : store rayé, comptoir à bacs, enseigne.
import type * as THREE from 'three'
import { boite, boule, cylindre, groupe } from '../formes'
import { enseigne } from './enseigne'

export function devanture(p: THREE.Object3D, mur: string, couleur: string, nom: string) {
  const g = groupe(p, 0.6, 0, -0.5)
  boite(g, 5, 2.9, 2.2, mur, 0, 1.45, -0.2, 0)
  boite(g, 5.4, 0.2, 2.6, '#ad735e', 0, 3, -0.2, 0)
  boite(g, 3.4, 1.2, 0.08, '#33555e', -0.5, 1.5, 0.92, 0)
  boite(g, 3.2, 1.02, 0.1, '#a9c8cc', -0.5, 1.5, 0.92, 0)
  boite(g, 0.9, 1.9, 0.1, couleur, 1.8, 0.95, 0.94, 0)
  boule(g, 0.05, '#ffc800', 1.52, 0.95, 1.02)
  boite(g, 3.6, 0.9, 0.55, couleur, -0.5, 0.45, 1.25, 0)
  boite(g, 3.75, 0.1, 0.68, '#bd9462', -0.5, 0.95, 1.28, 0)
  ;['#ee3b3b', '#ffc800', '#a6bd96', '#6e3b29', '#ff9469', '#ffffff'].forEach((c, i) => {
    boite(g, 0.42, 0.09, 0.34, '#33555e', -1.9 + i * 0.56, 1.04, 1.3, 0)
    boule(g, 0.16, c, -1.9 + i * 0.56, 1.08, 1.3).scale.set(1, 0.5, 0.8)
  })
  for (let i = 0; i < 16; i++) {
    const c = i % 2 ? '#ffffff' : couleur, x = -2.25 + i * 0.235
    boite(g, 0.235, 0.05, 0.9, c, x, 2.28, 1.33, 0).rotation.x = 0.3
    cylindre(g, 0.117, 0.117, 0.03, c, x, 2.1, 1.76).rotation.x = Math.PI / 2
  }
  enseigne(g, nom, 3.6, 0.46, -0.2, 2.72, 0.93)
}
