// Les houppiers de l'affiche : de larges masses plates au bord ondulé, sombres dessous et claires dessus.
import * as THREE from 'three'
import { ajouter } from '../formes'

function masse(r: number): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(r, 28, 14)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i))
    const onde = 1 + 0.13 * Math.sin(a * 5) + 0.07 * Math.sin(a * 9 + 1)
    p.setXYZ(i, p.getX(i) * onde, Math.max(p.getY(i), -r * 0.35), p.getZ(i) * onde)
  }
  geo.computeVertexNormals()
  return geo
}

export function feuillage(p: THREE.Object3D, r: number, x: number, y: number, z: number, aplati = 0.5): void {
  ajouter(p, masse(r), '#5e7350', x, y, z).scale.y = aplati
  ajouter(p, masse(r * 0.68), '#a6bd96', x - r * 0.2, y + r * aplati * 0.62, z).scale.y = aplati
}
