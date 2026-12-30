import * as THREE from 'three'
import { FullScreenQuad, Pass } from 'three/addons/postprocessing/Pass.js'
import { APPLIQUER, PLEIN_ECRAN, REBONDS } from './nuanceurs'

const u = <T>(value: T) => ({ value })

/** Étape du composeur : lit l'image, calcule les rebonds en demi-résolution, puis les ajoute. */
export class PasseRebonds extends Pass {
  private readonly relief = new THREE.WebGLRenderTarget(1, 1, {
    minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: new THREE.DepthTexture(1, 1),
  })
  private readonly lumiere = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType })
  private readonly normales = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide })
  private readonly calcul: THREE.ShaderMaterial
  private readonly ajout: THREE.ShaderMaterial
  private readonly quadCalcul: FullScreenQuad
  private readonly quadAjout: FullScreenQuad

  constructor(
    private readonly scene: THREE.Scene,
    private readonly camera: THREE.OrthographicCamera,
    private readonly soleil: THREE.DirectionalLight,
  ) {
    super()
    this.calcul = new THREE.ShaderMaterial({
      vertexShader: PLEIN_ECRAN, fragmentShader: REBONDS, depthTest: false,
      uniforms: {
        tColor: u<THREE.Texture | null>(null), tDepth: u(this.relief.depthTexture), tNormal: u(this.relief.texture),
        proj: u(camera.projectionMatrix), inv: u(camera.projectionMatrixInverse),
        sunDir: u(new THREE.Vector3()), res: u(new THREE.Vector2()),
      },
    })
    this.ajout = new THREE.ShaderMaterial({
      vertexShader: PLEIN_ECRAN, fragmentShader: APPLIQUER, depthTest: false,
      uniforms: {
        tDiffuse: u<THREE.Texture | null>(null), tGI: u(this.lumiere.texture),
        tDepth: u(this.relief.depthTexture), res: u(new THREE.Vector2()),
      },
    })
    this.quadCalcul = new FullScreenQuad(this.calcul)
    this.quadAjout = new FullScreenQuad(this.ajout)
  }

  override setSize(l: number, h: number): void {
    this.relief.setSize(l, h)
    this.lumiere.setSize(Math.ceil(l / 2), Math.ceil(h / 2))
    this.calcul.uniforms.res.value.set(l / 2, h / 2)
    this.ajout.uniforms.res.value.set(l, h)
  }

  /** Profondeur et normales de la scène, sans les objets transparents. */
  preparer(rendu: THREE.WebGLRenderer): void {
    const { scene } = this
    const caches: THREE.Object3D[] = []
    scene.traverseVisible(o => {
      if (o instanceof THREE.Mesh && (o.material as THREE.Material).transparent) caches.push(o)
    })
    caches.forEach(o => (o.visible = false))
    const fond = scene.background
    scene.background = null
    scene.overrideMaterial = this.normales
    rendu.setRenderTarget(this.relief)
    rendu.setClearColor('#8080ff')
    rendu.clear()
    rendu.render(scene, this.camera)
    scene.overrideMaterial = null
    scene.background = fond
    caches.forEach(o => (o.visible = true))
    this.calcul.uniforms.sunDir.value.copy(this.soleil.position).normalize().transformDirection(this.camera.matrixWorldInverse)
  }

  override render(rendu: THREE.WebGLRenderer, sortie: THREE.WebGLRenderTarget, entree: THREE.WebGLRenderTarget): void {
    this.calcul.uniforms.tColor.value = entree.texture
    rendu.setRenderTarget(this.lumiere)
    this.quadCalcul.render(rendu)
    this.ajout.uniforms.tDiffuse.value = entree.texture
    rendu.setRenderTarget(this.renderToScreen ? null : sortie)
    this.quadAjout.render(rendu)
  }

  override dispose(): void {
    for (const x of [this.relief, this.lumiere, this.normales, this.calcul, this.ajout, this.quadCalcul, this.quadAjout]) x.dispose()
  }
}
