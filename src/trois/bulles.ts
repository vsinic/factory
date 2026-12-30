// Bulles au-dessus des clients (ce qu'ils veulent, leur humeur) et gains qui s'envolent.
import * as THREE from 'three'
import type { Parfum } from '../sim/types'
import { COULEUR_PARFUM } from './machines'
import { toile } from './textures'

export type Humeur = 'bien' | 'impatient' | 'fache'
const BORD: Record<Humeur, string> = { bien: '#4fae8f', impatient: '#f0a02c', fache: '#d93a34' }
const cache = new Map<string, THREE.SpriteMaterial>()

function matiere(cle: string, l: number, h: number, dessin: (g: CanvasRenderingContext2D) => void): THREE.SpriteMaterial {
  const deja = cache.get(cle)
  if (deja) return deja
  const t = toile(l, h, dessin)
  t.colorSpace = THREE.SRGBColorSpace
  const m = new THREE.SpriteMaterial({ map: t, depthTest: false, toneMapped: false })
  cache.set(cle, m)
  return m
}

export const envie = (parfum: Parfum, boules: number, humeur: Humeur) =>
  matiere(`${parfum}${boules}${humeur}`, 128, 128, g => {
    g.fillStyle = '#fffaf0'
    g.strokeStyle = BORD[humeur]
    g.lineWidth = 11
    g.beginPath()
    g.roundRect(8, 8, 112, 90, 30)
    g.fill()
    g.stroke()
    g.fillStyle = BORD[humeur]
    g.beginPath()
    g.moveTo(48, 100); g.lineTo(80, 100); g.lineTo(64, 124)
    g.fill()
    g.lineWidth = 3
    g.strokeStyle = '#4a342666'
    for (let i = 0; i < boules; i++) {
      g.fillStyle = COULEUR_PARFUM[parfum]
      g.beginPath()
      g.arc(64 + (i - (boules - 1) / 2) * 27, 53, boules === 1 ? 24 : 18, 0, 7)
      g.fill()
      g.stroke()
    }
  })

const texte = (t: string, couleur: string) => matiere(t + couleur, 256, 80, g => {
  g.font = '800 54px system-ui, sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.lineWidth = 12
  g.lineJoin = 'round'
  g.strokeStyle = '#fffaf0'
  g.strokeText(t, 128, 42, 236)
  g.fillStyle = couleur
  g.fillText(t, 128, 42, 236)
})

const DUREE = 1.3 // secondes

export class Envols {
  readonly groupe = new THREE.Group()
  private readonly actifs: { s: THREE.Sprite; age: number; y: number }[] = []
  get enMouvement() { return this.actifs.length > 0 }

  lancer(t: string, couleur: string, x: number, y: number, z: number): void {
    const s = new THREE.Sprite(texte(t, couleur))
    s.scale.set(2.1, 0.66, 1)
    s.position.set(x, y, z)
    this.groupe.add(s)
    this.actifs.push({ s, age: 0, y })
  }

  animer(dt: number): void {
    for (const a of [...this.actifs]) {
      a.age += dt
      a.s.position.y = a.y + a.age * 1.1
      if (a.age < DUREE) continue
      a.s.removeFromParent()
      this.actifs.splice(this.actifs.indexOf(a), 1)
    }
  }
}
