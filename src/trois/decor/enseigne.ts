// Une enseigne peinte à la main : le lettrage est dessiné en code.
import * as THREE from 'three'
import { toile } from '../textures'

const peintures = new Map<string, THREE.MeshBasicMaterial>()

export function enseigne(p: THREE.Object3D, texte: string, l: number, h: number, x: number, y: number, z: number): void {
  let m = peintures.get(texte)
  if (!m) {
    const carte = toile(512, Math.round((512 * h) / l), g => {
      const { width: w, height: t } = g.canvas
      g.fillStyle = '#f1e6cc'; g.fillRect(0, 0, w, t)
      g.strokeStyle = '#b5483c'; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, t - 10)
      g.fillStyle = '#b5483c'; g.textAlign = 'center'; g.textBaseline = 'middle'
      g.font = `bold ${Math.round(t * 0.58)}px Georgia, serif`
      g.fillText(texte, w / 2, t / 2 + 2, w - 30)
    })
    carte.colorSpace = THREE.SRGBColorSpace
    peintures.set(texte, (m = new THREE.MeshBasicMaterial({ map: carte })))
  }
  const panneau = new THREE.Mesh(new THREE.PlaneGeometry(l, h), m)
  panneau.position.set(x, y, z)
  p.add(panneau)
}
