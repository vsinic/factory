// La lumière du jour. Le ciel lui-même est peint par l'affiche (affiche.ts).
import * as THREE from 'three'
import type { Meteo } from '../sim/types'

const SOLEIL: Record<Meteo, number> = { canicule: 2.2, soleil: 1.9, nuageux: 1.4, orage: 0.9 }

export class Ciel {
  readonly soleil = new THREE.DirectionalLight('#fff0d8', 1.9)
  private readonly ambiance = new THREE.HemisphereLight('#ffffff', '#b89a7a', 1.35)

  constructor(scene: THREE.Scene) {
    const s = this.soleil
    s.castShadow = true
    Object.assign(s.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 45 })
    s.shadow.bias = -0.0004
    s.shadow.normalBias = 0.03
    scene.add(s, this.ambiance)
  }

  /** Taille de la carte d'ombres. */
  ombres(taille: number): void {
    this.soleil.shadow.mapSize.set(taille, taille)
    this.soleil.shadow.map?.dispose()
    this.soleil.shadow.map = null
  }

  regler(meteo: Meteo, chapitre: 1 | 2): void {
    if (chapitre === 1) this.soleil.position.set(5, 11, 13)
    else this.soleil.position.set(9, 15, 11)
    this.soleil.intensity = SOLEIL[meteo]
    this.ambiance.intensity = meteo === 'orage' ? 1.05 : 1.35
  }
}
