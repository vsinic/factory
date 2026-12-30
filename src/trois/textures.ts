// Textures dessinées en code (aucune image téléchargée).
import * as THREE from 'three'

type Dessin = (g: CanvasRenderingContext2D) => void
const T = 512

let graine = 7
const hasard = () => (graine = (graine * 16807) % 2147483647) / 2147483647

export function toile(l: number, h: number, dessin: Dessin): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = l
  c.height = h
  dessin(c.getContext('2d')!)
  return new THREE.CanvasTexture(c)
}

function motif(dessin: Dessin, repetition: number, couleur = false): THREE.CanvasTexture {
  const t = toile(T, T, dessin)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(repetition, repetition)
  t.anisotropy = 8
  if (couleur) t.colorSpace = THREE.SRGBColorSpace
  return t
}

const gris = (v: number, alpha = 1) => `rgba(${v | 0},${v | 0},${v | 0},${alpha})`

const mouchete = (base: number, ecart: number, n: number, taille: number): Dessin => g => {
  g.fillStyle = gris(base)
  g.fillRect(0, 0, T, T)
  for (let i = 0; i < n; i++) {
    g.fillStyle = gris(base + (hasard() - 0.5) * ecart, 0.7)
    g.beginPath()
    g.arc(hasard() * T, hasard() * T, 1 + hasard() * taille, 0, 7)
    g.fill()
  }
}

const bois: Dessin = g => {
  g.fillStyle = '#d8d8d8'
  g.fillRect(0, 0, T, T)
  for (let i = 0; i < 150; i++) {
    const y = hasard() * T
    g.strokeStyle = gris(130 + hasard() * 125, 0.55)
    g.lineWidth = 1 + hasard() * 5
    g.beginPath()
    g.moveTo(0, y)
    g.bezierCurveTo(170, y + hasard() * 14 - 7, 340, y + hasard() * 14 - 7, T, y)
    g.stroke()
  }
}

const brosse: Dessin = g => {
  g.fillStyle = '#999'
  g.fillRect(0, 0, T, T)
  for (let i = 0; i < 2500; i++) {
    g.fillStyle = gris(90 + hasard() * 130, 0.35)
    g.fillRect(hasard() * T - 100, hasard() * T, 60 + hasard() * 200, 1)
  }
}

const creer = () => ({
  grain: motif(mouchete(210, 110, 14000, 2.2), 0.45, true),
  grainRelief: motif(mouchete(128, 200, 14000, 2.2), 0.45),
  platre: motif(mouchete(232, 36, 3500, 9), 0.3, true),
  platreRelief: motif(mouchete(128, 120, 6000, 5), 0.5),
  bois: motif(bois, 0.55, true),
  boisRelief: motif(bois, 0.55),
  brosse: motif(brosse, 0.7),
  goudron: motif(mouchete(205, 150, 16000, 2), 0.5, true),
  vagues: motif(mouchete(128, 110, 500, 26), 0.28),
})

let cache: ReturnType<typeof creer> | undefined
export const textures = () => (cache ??= creer())
