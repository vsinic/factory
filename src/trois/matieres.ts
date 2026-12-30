// Matières réalistes (PBR), choisies d'après la couleur : mêmes nombres que la maquette.
import * as THREE from 'three'
import { textures } from './textures'

type Options = THREE.MeshPhysicalMaterialParameters
const cache = new Map<string, THREE.MeshPhysicalMaterial>()
let leger = false

export const ACIER: Options = { metalness: 0.25, roughness: 0.35 }

function matiere(c: string): Options {
  const t = textures()
  switch (c) {
    case '#d9dee6': case '#c9ced8': case '#eef2f6': case '#8b93a3': case '#777f8c':
      return { metalness: 1, roughness: 0.34, bumpMap: t.brosse, bumpScale: 0.25 }
    case '#d99a4e': case '#c99b6d': case '#9a6b47': case '#e8c497':
      return { roughness: 0.6, map: t.bois, bumpMap: t.boisRelief, bumpScale: 1.2 }
    case '#f1d9a6': case '#a9c77f': case '#d9cbb8':
      return { roughness: 0.95, map: t.grain, bumpMap: t.grainRelief, bumpScale: 1.4 }
    case '#b9b3b8':
      return { color: '#8d8990', roughness: 0.9, map: t.goudron, bumpMap: t.grainRelief, bumpScale: 1.5 }
    case '#fffaf0': case '#ffe3cf': case '#fff1dc':
      return { roughness: 0.9, map: t.platre, bumpMap: t.platreRelief, bumpScale: 0.5 }
    case '#d96c4f': case '#b56b4a':
      return { roughness: 0.75, bumpMap: t.grainRelief, bumpScale: 0.8 }
    case '#fff4e0': case '#7fd0bd': case '#ff9d8f': case '#9fc9ec': case '#ef6f6c': case '#f5b83d':
    case '#3b6fa8': case '#c8443f': case '#3f8f6b':
      return { roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12 }
    case '#fbf1e0': case '#bfe3d6':
      return { roughness: 0.16, clearcoat: 0.6, clearcoatRoughness: 0.08, bumpMap: t.platreRelief, bumpScale: 0.3 }
    case '#55bfd0':
      return { color: '#1f93a8', roughness: 0.09, metalness: 0.15, bumpMap: t.vagues, bumpScale: 3 }
    case '#9fd8ee': case '#bfe9f5': case '#cfe6fa':
      return { roughness: 0.05, metalness: 0.5 }
    case '#3d3a45': case '#4c4a58':
      return { roughness: 0.85, bumpMap: t.grainRelief, bumpScale: 1 }
    case '#5f9e73':
      return { color: '#4e8f5c', roughness: 0.9, map: t.grain, bumpMap: t.grainRelief, bumpScale: 2.5 }
    case '#ffb3c1': case '#fff1b8': case '#a8d86e': case '#a9764f': case '#ff8f7a': case '#c9a7e8': case '#ffe45c': case '#d98e3f':
      return { roughness: 0.5, sheen: 0.5, sheenColor: '#ffffff', bumpMap: t.grainRelief, bumpScale: 2 }
    default:
      return { roughness: 0.55 }
  }
}

export function mat(couleur: string, options: Options = {}): THREE.MeshPhysicalMaterial {
  const cle = couleur + JSON.stringify(options)
  const deja = cache.get(cle)
  if (deja) return deja
  const p: Options = { color: couleur, ...matiere(couleur), ...options }
  if (p.transparent) Object.assign(p, { roughness: 0.03, metalness: 0.1, depthWrite: false })
  const m = new THREE.MeshPhysicalMaterial(p)
  m.userData = { clearcoat: m.clearcoat, sheen: m.sheen, bumpMap: m.bumpMap }
  if (leger) simplifier(m)
  cache.set(cle, m)
  return m
}

/** Sans vernis, velours ni relief : bien moins de calcul par pixel. L'eau garde ses vagues. */
function simplifier(m: THREE.MeshPhysicalMaterial): void {
  const { clearcoat, sheen, bumpMap } = m.userData as Pick<THREE.MeshPhysicalMaterial, 'clearcoat' | 'sheen' | 'bumpMap'>
  m.clearcoat = leger ? 0 : clearcoat
  m.sheen = leger ? 0 : sheen
  m.bumpMap = leger && bumpMap !== textures().vagues ? null : bumpMap
  m.needsUpdate = true
}

export function alleger(oui: boolean): void {
  if (leger === oui) return
  leger = oui
  cache.forEach(simplifier)
}

/** UV en unités du monde : le grain a la même taille sur tous les objets. */
export function uvMonde(geo: THREE.BufferGeometry): void {
  if (geo.type === 'SphereGeometry' || geo.type === 'CylinderGeometry') return
  const { position: p, normal: n, uv } = geo.attributes
  if (!uv) return
  for (let i = 0; i < p.count; i++) {
    const x = Math.abs(n.getX(i)), y = Math.abs(n.getY(i)), z = Math.abs(n.getZ(i))
    if (y >= x && y >= z) uv.setXY(i, p.getX(i), p.getZ(i))
    else if (x >= z) uv.setXY(i, p.getZ(i), p.getY(i))
    else uv.setXY(i, p.getX(i), p.getY(i))
  }
}
