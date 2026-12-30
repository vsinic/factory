// Les formes de base de la maquette. Chaque fonction ajoute son objet au parent.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { mat, uvMonde } from './matieres'

type Parent = THREE.Object3D
type Options = THREE.MeshPhysicalMaterialParameters

export function ajouter(p: Parent, geo: THREE.BufferGeometry, couleur: string, x: number, y: number, z: number, o?: Options) {
  const m = new THREE.Mesh(geo, mat(couleur, o))
  uvMonde(geo)
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = true
  p.add(m)
  return m
}

export function boite(
  p: Parent, l: number, h: number, d: number, couleur: string, x: number, y: number, z: number, rayon = 0.12, o?: Options,
) {
  const r = Math.min(rayon, l / 2.01, h / 2.01, d / 2.01)
  return ajouter(p, new RoundedBoxGeometry(l, h, d, 3, r), couleur, x, y, z, o)
}

export function cylindre(
  p: Parent, haut: number, bas: number, h: number, couleur: string, x: number, y: number, z: number, o?: Options,
) {
  return ajouter(p, new THREE.CylinderGeometry(haut, bas, h, 28), couleur, x, y, z, o)
}

export function boule(p: Parent, r: number, couleur: string, x: number, y: number, z: number, o?: Options) {
  return ajouter(p, new THREE.SphereGeometry(r, 24, 16), couleur, x, y, z, o)
}

export function groupe(p: Parent | null, x = 0, y = 0, z = 0, rotation = 0): THREE.Group {
  const g = new THREE.Group()
  g.position.set(x, y, z)
  g.rotation.y = rotation
  p?.add(g)
  return g
}

/** Réunit les objets fixes d'un groupe en un seul maillage par matière : bien moins de travail par image. */
export function fusionner(g: THREE.Group): THREE.Group {
  g.updateMatrixWorld(true)
  const inverse = g.matrixWorld.clone().invert()
  const lots = new Map<THREE.Material, THREE.BufferGeometry[]>()
  g.traverse(o => {
    if (!(o instanceof THREE.Mesh)) return
    const source = o.geometry as THREE.BufferGeometry
    const geo = source.index ? source.toNonIndexed() : source.clone()
    geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, o.matrixWorld))
    const matiere = o.material as THREE.Material
    lots.set(matiere, [...(lots.get(matiere) ?? []), geo])
    source.dispose()
  })
  g.clear()
  for (const [matiere, geos] of lots) {
    const m = new THREE.Mesh(mergeGeometries(geos), matiere)
    m.castShadow = m.receiveShadow = !matiere.transparent
    g.add(m)
    geos.forEach(x => x.dispose())
  }
  return g
}

/** Retire un groupe de la scène et libère ses formes. */
export function jeter(g: THREE.Group): void {
  g.removeFromParent()
  g.traverse(o => { if (o instanceof THREE.Mesh) o.geometry.dispose() })
}
