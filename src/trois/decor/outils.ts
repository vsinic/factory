// Ce que les trois décors de la camionnette partagent.
import * as THREE from 'three'
import { ajouter, boite, boule, cylindre, groupe } from '../formes'
import { feuillage } from './feuillage'
type P = THREE.Object3D
let graine = 11
/** Hasard fixe : le décor est le même à chaque fois. */
export const h = () => (graine = (graine * 16807) % 2147483647) / 2147483647

/** Une surface de forme libre (points en x,z), épaisse de e, dessus à la hauteur y. */
export function nappe(p: P, pts: [number, number][], e: number, couleur: string, y: number, o?: THREE.MeshPhysicalMaterialParameters, coins = 1) {
  const s = new THREE.Shape()
  s.moveTo(pts[0][0], -pts[0][1])
  for (const [x, z] of pts.slice(1, coins)) s.lineTo(x, -z) // les premiers points : bords droits
  s.splineThru(pts.slice(coins).map(([x, z]) => new THREE.Vector2(x, -z)))
  s.closePath()
  const geo = new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: false, curveSegments: 24 })
  geo.rotateX(-Math.PI / 2)
  return ajouter(p, geo, couleur, 0, y - e, 0, o)
}
export const socle = (p: P, sol: string) => {
  boite(p, 17, 1.2, 13, sol, 0, -0.6, 0, 0.3)
  boite(p, 16.7, 0.9, 12.7, '#c99b6d', 0, -1.55, 0, 0.3)
}
export function dune(p: P, x: number, z: number, lx: number, hy: number, lz: number) {
  boule(p, 1, '#fbf3db', x, -0.05, z).scale.set(lx, hy, lz)
  for (let i = 0; i < 40; i++) {
    const a = h() * 7, r = Math.sqrt(h()) * 0.8
    oyat(p, x + Math.cos(a) * r * lx, z + Math.sin(a) * r * lz, hy * Math.sqrt(1 - r * r) - 0.1)
  }
}
export function oyat(p: P, x: number, z: number, y = 0) {
  for (let i = 0; i < 2; i++) {
    const c = ajouter(p, new THREE.ConeGeometry(0.09, 0.3 + h() * 0.15, 5), i % 2 ? '#9fae5c' : '#c2bf6e', x + h() * 0.16 - 0.08, y + 0.2, z + h() * 0.16 - 0.08)
    c.rotation.set(h() * 0.7 - 0.35, 0, h() * 0.7 - 0.35)
  }
}
/** Clôture de bois des dunes landaises. */
export function ganivelle(p: P, a: [number, number], b: [number, number]) {
  const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.17)
  for (let i = 0; i <= n; i++) {
    const x = a[0] + ((b[0] - a[0]) * i) / n, z = a[1] + ((b[1] - a[1]) * i) / n
    boite(p, 0.055, 0.42 + h() * 0.1, 0.055, '#9a6b47', x, 0.23, z, 0.015)
  }
}
export function planches(p: P, x: number, z: number, l: number, d: number, y = 0.09, sensX = true) {
  const n = Math.round((sensX ? l : d) / 0.34)
  for (let i = 0; i < n; i++) {
    const t = -(sensX ? l : d) / 2 + ((i + 0.5) * (sensX ? l : d)) / n
    boite(p, sensX ? 0.3 : l, 0.1, sensX ? d : 0.3, i % 3 ? '#d99a4e' : '#c99b6d', x + (sensX ? t : 0), y, z + (sensX ? 0 : t), 0.02)
  }
}
/** Pin du lac : tronc tortueux à deux bruns, branches, larges houppiers plats. */
export function pinLandais(p: P, x: number, z: number, e = 1) {
  const g = groupe(p, x, 0, z)
  g.scale.setScalar(e)
  const branche = (pts: [number, number, number][], r: number, c: string) => {
    const courbe = new THREE.CatmullRomCurve3(pts.map(v => new THREE.Vector3(...v)))
    ajouter(g, new THREE.TubeGeometry(courbe, 14, r, 7), c, 0, 0, 0)
  }
  branche([[0, 0, 0], [0.3, 0.9, 0], [0.12, 1.9, 0.05], [0.45, 2.9, 0]], 0.12, '#6e3b29')
  branche([[0.2, 0.8, 0], [-0.25, 1.6, 0.1], [-0.6, 2.4, -0.1]], 0.07, '#ad735e')
  branche([[0.15, 1.8, 0.05], [0.75, 2.2, 0.2], [1.05, 2.55, 0.25]], 0.055, '#ad735e')
  feuillage(g, 1, 0.5, 3.05, 0)
  feuillage(g, 0.65, -0.65, 2.5, -0.1)
  feuillage(g, 0.5, 1.15, 2.62, 0.25)
}
export function fanions(p: P, a: THREE.Vector3, b: THREE.Vector3) {
  const couleurs = ['#ef6f6c', '#fff8ec', '#3f8f6b', '#f5b83d', '#3b6fa8']
  for (let i = 1; i < 18; i++) {
    const t = i / 18, v = a.clone().lerp(b, t)
    v.y -= Math.sin(t * Math.PI) * 0.35
    const c = ajouter(p, new THREE.ConeGeometry(0.13, 0.3, 3), couleurs[i % 5], v.x, v.y - 0.15, v.z)
    c.rotation.x = Math.PI
    if (i % 3 === 0) boule(p, 0.06, '#ffe45c', v.x, v.y + 0.04, v.z, { emissive: '#ffcf5c', emissiveIntensity: 1.5 })
  }
}
