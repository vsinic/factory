// Le lac marin de Port d'Albret : île boisée, passerelle, paddles.
import * as THREE from 'three'
import { ajouter, boite, boule, cylindre, fusionner, groupe } from '../formes'
import { camionnette, parasol, personnage } from './elements'
import { h, nappe, oyat, pinLandais, planches, socle } from './outils'

export function decorLac(): THREE.Group {
  const g = groupe(null)
  socle(g, '#a9c77f')
  const eau = (dz: number): [number, number][] => [[-8.45, -6.45], [8.4, -6.45], [8.4, -3.7 + dz], [4.5, -2.5 + dz], [0, -2.3 + dz], [-3, -1.9 + dz], [-4.6 + dz, 0.2], [-5.4 + dz, 3], [-8.45, 4.2 + dz]]
  nappe(g, eau(0.55), 0.1, '#f1d9a6', 0.04, undefined, 3)
  nappe(g, eau(0), 0.1, '#7fd8d0', 0.07, { roughness: 0.08 }, 3)
  nappe(g, eau(-0.8), 0.1, '#35a9bd', 0.09, { roughness: 0.08 }, 3)
  // L'île boisée, au milieu du lac.
  const ile: [number, number][] = [[-5.4, -4], [-4.2, -5.1], [-2, -5.2], [-0.9, -4.3], [-2.2, -3.4], [-4, -3]]
  nappe(g, ile, 0.2, '#f1d9a6', 0.2)
  nappe(g, ile.map(([x, z]) => [-3.1 + (x + 3.1) * 0.82, -4.2 + (z + 4.2) * 0.78] as [number, number]), 0.2, '#a9c77f', 0.34)
  for (const [x, z, e] of [[-4.5, -4.1, 0.7], [-3.7, -4.7, 0.95], [-2.7, -4.5, 0.75], [-1.8, -4.4, 0.55], [-3.3, -3.6, 0.65], [-4.3, -3.4, 0.45]]) pinLandais(g, x, z, e)
  for (let i = 0; i < 25; i++) boule(g, 0.2 + h() * 0.18, i % 2 ? '#5f9e73' : '#7fae5c', -4.6 + h() * 3, 0.38, -4.8 + h() * 1.4)
  // La passerelle de bois.
  for (let i = 0; i <= 22; i++) {
    const t = i / 22, x = 3.7 + 0.3 * t, z = -6.2 + 4.2 * t, y = 0.3 + Math.sin(t * Math.PI) * 0.75
    boite(g, 1.1, 0.09, 0.31, '#d99a4e', x, y, z, 0.02)
    if (i % 2 === 0) for (const dx of [-0.53, 0.53]) cylindre(g, 0.035, 0.035, 0.5, '#9a6b47', x + dx, y + 0.25, z)
    for (const dx of [-0.53, 0.53]) boite(g, 0.07, 0.06, 0.34, '#9a6b47', x + dx, y + 0.5, z, 0.02)
    if (i % 7 === 3) cylindre(g, 0.07, 0.07, y, '#9a6b47', x, y / 2, z)
  }
  // Paddles, pédalo, voilier.
  for (const [x, z, c, a] of [[-6.8, 0.6, '#ef6f6c', 0.6], [0.8, -4.2, '#f5b83d', -0.4], [-6, -2, '#fff8ec', 1.1]] as const) {
    const p = groupe(g, x, 0.12, z, a)
    boule(p, 0.6, c, 0, 0, 0).scale.set(0.4, 0.13, 1.1)
    const s = personnage(p, '#3b6fa8'); s.scale.setScalar(0.65); s.position.y = 0.02
    cylindre(p, 0.02, 0.02, 1, '#9a6b47', 0.24, 0.5, 0).rotation.z = 0.2
  }
  const voile = groupe(g, -7, 0.1, -4.6, 0.5)
  boite(voile, 0.5, 0.22, 1.4, '#3b6fa8', 0, 0.1, 0, 0.14)
  cylindre(voile, 0.025, 0.025, 1.6, '#9a6b47', 0, 0.9, 0)
  const forme = new THREE.Shape()
  forme.moveTo(0, 0); forme.lineTo(0.75, 0); forme.lineTo(0, 1.3)
  ajouter(voile, new THREE.ShapeGeometry(forme), '#fff8ec', 0.02, 0.35, 0, { side: THREE.DoubleSide }).rotation.y = Math.PI / 2
  planches(g, -5, 1.6, 2.2, 1, 0.14)
  // La berge : chemin, tables, pins. La place de la file reste dégagée.
  nappe(g, [[-5, 6.45], [-3.6, 4.8], [-0.4, 4], [2, 3.9], [5, 4.2], [8.4, 3.2], [8.4, 4.4], [5.2, 5.3], [2.2, 5], [0, 5.3], [-2.2, 6], [-3.2, 6.45]], 0.1, '#d9cbb8', 0.02)
  camionnette(g, 0.2, -0.55)
  for (const [x, z] of [[-0.6, 5.6], [4.2, 5.6]]) {
    boite(g, 1.2, 0.09, 0.65, '#d99a4e', x, 0.6, z, 0.02)
    for (const d of [-0.55, 0.55]) boite(g, 1.2, 0.08, 0.22, '#c99b6d', x, 0.35, z + d, 0.02)
    for (const dx of [-0.45, 0.45]) boite(g, 0.08, 0.6, 1.2, '#9a6b47', x + dx, 0.3, z, 0.02)
  }
  parasol(g, -3, 4.8, '#ef6f6c'); parasol(g, 1.8, 5.7, '#3b6fa8')
  for (const [x, z, e] of [[7.8, -1.8, 0.9], [6.6, -2, 0.7], [7.9, 6, 0.8], [-7.6, 5.6, 0.7], [-4.6, -0.9, 0.55], [6, -1.4, 0.55]]) pinLandais(g, x, z, e)
  for (let i = 0; i < 45; i++) oyat(g, -3 + h() * 11, -2 + h() * 0.45)
  for (let i = 0; i < 70; i++) boule(g, 0.05, ['#fff8ec', '#ffe45c', '#ffb3c1'][i % 3], -1 + h() * 9, 0.04, 5.8 + h() * 0.6)
  return fusionner(g)
}
