import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { LUTPass } from 'three/addons/postprocessing/LUTPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { PasseRebonds } from './rebonds'

export type Qualite = 'haute' | 'basse'

/** Étalonnage « fin d'après-midi d'août ». */
function etalonnage(): THREE.Data3DTexture {
  const n = 33
  const d = new Uint8Array(n ** 3 * 4)
  const octet = (x: number) => Math.max(0, Math.min(1, x)) * 255
  const courbe = (x: number) => x * x * (3 - 2 * x) * 0.32 + x * 0.68
  let i = 0
  for (let b = 0; b < n; b++) for (let v = 0; v < n; v++) for (let r = 0; r < n; r++) {
    const [r0, v0, b0] = [r / (n - 1), v / (n - 1), b / (n - 1)]
    const l = 0.213 * r0 + 0.715 * v0 + 0.072 * b0
    const c = [
      courbe(r0) + 0.035 * l - 0.012 * (1 - l),
      courbe(v0) + 0.008 * l + 0.004 * (1 - l),
      courbe(b0) - 0.04 * l + 0.03 * (1 - l),
    ]
    const m = 0.213 * c[0] + 0.715 * c[1] + 0.072 * c[2]
    for (const x of c) d[i++] = octet(m + (x - m) * 1.08)
    d[i++] = 255
  }
  const t = new THREE.Data3DTexture(d, n, n, n)
  t.minFilter = t.magFilter = THREE.LinearFilter
  t.unpackAlignment = 1
  t.needsUpdate = true
  return t
}

export class Effets {
  private readonly composeur: EffectComposer
  private readonly rebonds: PasseRebonds
  private readonly halo = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.32, 0.45, 1.15)
  private readonly lut = etalonnage()
  private haute = true
  private dimensions = [1, 1]
  private images = 0

  constructor(
    private readonly rendu: THREE.WebGLRenderer,
    private readonly scene: THREE.Scene, private readonly camera: THREE.OrthographicCamera, soleil: THREE.DirectionalLight,
  ) {
    rendu.toneMapping = THREE.NeutralToneMapping
    rendu.shadowMap.autoUpdate = false
    const cible = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 })
    this.composeur = new EffectComposer(rendu, cible)
    this.rebonds = new PasseRebonds(scene, camera, soleil)
    const passes = [new RenderPass(scene, camera), this.rebonds, this.halo, new OutputPass(), new LUTPass({ lut: this.lut, intensity: 1 })]
    for (const p of passes) this.composeur.addPass(p)
  }

  qualite(q: Qualite): void {
    this.haute = q === 'haute'
    this.redimensionner(this.dimensions[0], this.dimensions[1])
  }

  /** Dimensions en pixels réels. */
  redimensionner(l: number, h: number): void {
    this.dimensions = [l, h]
    this.composeur.setSize(this.haute ? l : 1, this.haute ? h : 1) // rien à réserver en image légère
  }

  /** Image légère : rendu direct, et ombres refaites une image sur trois quand tout bouge. */
  dessiner(anime: boolean): void {
    this.rendu.shadowMap.needsUpdate = this.haute || !anime || this.images++ % 3 === 0
    if (!this.haute) return this.rendu.render(this.scene, this.camera)
    this.rebonds.preparer(this.rendu)
    this.composeur.render()
  }

  detruire(): void {
    for (const p of this.composeur.passes) p.dispose()
    this.composeur.dispose()
    this.lut.dispose()
  }
}
