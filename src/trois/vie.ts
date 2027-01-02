// Ce qui bouge tout seul : chaque objet animé porte sa fonction, appelée à chaque image.
import type * as THREE from 'three'

export type Anim = (t: number) => void
/** L'heure de l'animation, partagée avec les matières (le vent) et le ciel. */
export const TEMPS = { value: 0 }

/** À ajouter après la fusion du décor. Sans ombre : elle resterait sur place. */
export function bouger<T extends THREE.Object3D>(objet: T, anim: Anim): T {
  objet.traverse(o => { o.castShadow = false })
  objet.userData.anim = anim
  return objet
}

export function animations(racine: THREE.Object3D): Anim[] {
  const liste: Anim[] = []
  racine.traverse(o => { if (o.userData.anim) liste.push(o.userData.anim as Anim) })
  return liste
}
