// Rend la scène puis l'imprime comme une affiche (affiche.ts).
import * as THREE from 'three'
import { FRAGMENT, SOMMETS } from './affiche'
import { TEMPS } from './vie'

export type Qualite = 'haute' | 'basse'

export class Effets {
  private readonly couleur = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 })
  private readonly uniformes = {
    couleur: { value: this.couleur.texture }, taille: { value: new THREE.Vector2(1, 1) }, gris: { value: 0 }, temps: TEMPS,
  }
  private readonly plan = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: this.uniformes, vertexShader: SOMMETS, fragmentShader: FRAGMENT }),
  )
  private readonly vue = new THREE.Camera()
  private haute = true
  private images = 0

  constructor(
    private readonly rendu: THREE.WebGLRenderer,
    private readonly scene: THREE.Scene, private readonly camera: THREE.OrthographicCamera,
  ) {
    rendu.shadowMap.autoUpdate = false
    rendu.setClearColor(0x000000, 0) // le ciel est peint après coup, là où il n'y a rien
  }

  qualite(q: Qualite): void { this.haute = q === 'haute' }

  /** Ciel gris les jours d'orage. */
  orage(oui: boolean): void { this.uniformes.gris.value = oui ? 1 : 0 }

  /** Dimensions en pixels réels. */
  redimensionner(l: number, h: number): void {
    this.couleur.setSize(l, h)
    this.uniformes.taille.value.set(l, h)
  }

  /** `ombres` : inutile de les refaire quand seul le décor s'anime. Image légère : une sur trois quand tout bouge. */
  dessiner(anime: boolean, ombres: boolean): void {
    const r = this.rendu
    r.shadowMap.needsUpdate = ombres && (this.haute || !anime || this.images++ % 3 === 0)
    r.setRenderTarget(this.couleur)
    r.render(this.scene, this.camera)
    r.setRenderTarget(null)
    r.render(this.plan, this.vue)
  }

  detruire(): void {
    this.couleur.dispose()
    this.plan.geometry.dispose()
    this.plan.material.dispose()
  }
}
