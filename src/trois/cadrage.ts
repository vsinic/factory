// Caméra isométrique : cadre la scène dans la partie de l'écran laissée libre par les menus.
import * as THREE from 'three'

export interface Zone { x: number; y: number; l: number; h: number } // en pixels, depuis le haut à gauche

export class Cadrage {
  readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200)
  private boite = new THREE.Box2()
  private taille = { l: 1, h: 1 }
  private zone: Zone = { x: 0, y: 0, l: 1, h: 1 }
  private zoom = 1
  private decalage = new THREE.Vector2()

  constructor() {
    this.camera.position.set(30, 25, 30)
    this.camera.lookAt(0, 0.9, 0)
    this.camera.updateMatrixWorld()
  }

  /** Le volume à montrer. */
  cibler(min: [number, number, number], max: [number, number, number]): void {
    this.boite.makeEmpty()
    for (const x of [min[0], max[0]]) for (const y of [min[1], max[1]]) for (const z of [min[2], max[2]]) {
      const p = new THREE.Vector3(x, y, z).applyMatrix4(this.camera.matrixWorldInverse)
      this.boite.expandByPoint(new THREE.Vector2(p.x, p.y))
    }
    this.recentrer()
  }

  recentrer(): void {
    this.zoom = 1
    this.decalage.set(0, 0)
    this.appliquer()
  }

  placer(l: number, h: number, zone: Zone): void {
    this.taille = { l, h }
    this.zone = zone
    this.appliquer()
  }

  private get echelle(): number {
    const t = this.boite.getSize(new THREE.Vector2())
    return Math.max(1, Math.min(this.zone.l / t.x, this.zone.h / t.y) * this.zoom) // pixels par unité
  }

  glisser(dx: number, dy: number): void {
    const demi = this.boite.getSize(new THREE.Vector2()).multiplyScalar(0.5)
    this.decalage.x = THREE.MathUtils.clamp(this.decalage.x - dx / this.echelle, -demi.x, demi.x)
    this.decalage.y = THREE.MathUtils.clamp(this.decalage.y + dy / this.echelle, -demi.y, demi.y)
    this.appliquer()
  }

  zoomer(facteur: number): void {
    this.zoom = THREE.MathUtils.clamp(this.zoom * facteur, 0.8, 5)
    this.appliquer()
  }

  private appliquer(): void {
    if (this.boite.isEmpty()) return
    const s = this.echelle
    const c = this.boite.getCenter(new THREE.Vector2()).add(this.decalage)
    const { x, y, l, h } = this.zone
    const cam = this.camera
    cam.left = c.x - (x + l / 2) / s
    cam.right = cam.left + this.taille.l / s
    cam.top = c.y + (y + h / 2) / s
    cam.bottom = cam.top - this.taille.h / s
    cam.updateProjectionMatrix()
  }
}
