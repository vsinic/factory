// Dessins faits en code (aucune image téléchargée).
import * as THREE from 'three'

type Dessin = (g: CanvasRenderingContext2D) => void

export function toile(l: number, h: number, dessin: Dessin): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = l
  c.height = h
  dessin(c.getContext('2d')!)
  return new THREE.CanvasTexture(c)
}
