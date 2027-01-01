// Rend la scène puis l'imprime comme une affiche (affiche.ts). En image légère : sans les traits.
import * as THREE from 'three'
import { FRAGMENT, SOMMETS } from './affiche'

export type Qualite = 'haute' | 'basse'

export class Effets {
  private readonly couleur = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 })
  private readonly normales = new THREE.WebGLRenderTarget(1, 1, { depthTexture: new THREE.DepthTexture(1, 1) })
  private readonly relief = new THREE.MeshNormalMaterial()
  private readonly uniformes = {
    couleur: { value: this.couleur.texture }, normales: { value: this.normales.texture },
    profondeur: { value: this.normales.depthTexture }, taille: { value: new THREE.Vector2(1, 1) },
    finesse: { value: 1 }, traits: { value: 1 }, gris: { value: 0 },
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

  qualite(q: Qualite): void {
    this.haute = q === 'haute'
    this.uniformes.traits.value = this.haute ? 1 : 0
  }

  /** Ciel gris les jours d'orage. */
  orage(oui: boolean): void { this.uniformes.gris.value = oui ? 1 : 0 }

  /** Dimensions en pixels réels, et nombre de pixels par point de l'écran. */
  redimensionner(l: number, h: number, finesse: number): void {
    this.couleur.setSize(l, h)
    this.normales.setSize(this.haute ? l : 1, this.haute ? h : 1)
    this.uniformes.taille.value.set(l, h)
    this.uniformes.finesse.value = finesse
  }

  /** Image légère : ombres refaites une image sur trois quand tout bouge. */
  dessiner(anime: boolean): void {
    const r = this.rendu
    r.shadowMap.needsUpdate = this.haute || !anime || this.images++ % 3 === 0
    r.setRenderTarget(this.couleur)
    r.render(this.scene, this.camera)
    if (this.haute) this.dessinerNormales()
    r.setRenderTarget(null)
    r.render(this.plan, this.vue)
  }

  /** Une seconde vue « en relief », d'où l'on tire les traits. */
  private dessinerNormales(): void {
    const caches: THREE.Object3D[] = []
    this.scene.traverseVisible(o => {
      if (o instanceof THREE.Mesh && (o.material as THREE.Material).userData.sansTrait) caches.push(o)
    })
    for (const o of caches) o.visible = false
    this.scene.overrideMaterial = this.relief
    this.rendu.setRenderTarget(this.normales)
    this.rendu.render(this.scene, this.camera)
    this.scene.overrideMaterial = null
    for (const o of caches) o.visible = true
  }

  detruire(): void {
    this.couleur.dispose()
    this.normales.dispose()
    this.relief.dispose()
    this.plan.geometry.dispose()
    this.plan.material.dispose()
  }
}
