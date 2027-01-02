// La plage landaise : océan et rouleaux, grandes dunes, poste de secours.
import * as THREE from 'three'
import { ajouter, boite, boule, cylindre, fusionner, groupe } from '../formes'
import { camionnette, parasol, personnage } from './elements'
import { dune, ganivelle, h, nappe, oyat, pinLandais, planches, socle } from './outils'

export function decorPlage(): THREE.Group {
  const g = groupe(null)
  socle(g, '#fbf3db')
  // L'océan, en trois bleus, avec ses rouleaux.
  nappe(g, [[-8.45, -6.45], [-3.6, -6.45], [-4.4, -3], [-3.3, 0.5], [-4.6, 3.6], [-3.9, 6.45], [-8.45, 6.45]], 0.1, '#7fd8d0', 0.04, { roughness: 0.1 })
  nappe(g, [[-8.45, -6.45], [-4.8, -6.45], [-5.5, -2], [-4.7, 1.5], [-5.8, 6.45], [-8.45, 6.45]], 0.1, '#55bfd0', 0.07)
  nappe(g, [[-8.45, -6.45], [-6.6, -6.45], [-7.1, 0], [-6.7, 6.45], [-8.45, 6.45]], 0.1, '#2b78a8', 0.1, { roughness: 0.1 })
  for (const [x0, y] of [[-4.25, 0.06], [-5.45, 0.09], [-6.9, 0.12]]) for (const [z0, z1] of [[-6.2, -2.4], [-1.7, 2.2], [2.9, 6.1]]) {
    const dec = h() * 0.5 - 0.25
    const pts = Array.from({ length: 9 }, (_, k) => { const z = z0 + ((z1 - z0) * k) / 8 + dec * 0.4; return new THREE.Vector3(x0 + dec + Math.sin(z * 1.3) * 0.28, y, z) })
    ajouter(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.055, 6), '#ffffff', 0, 0, 0)
  }
  for (const [x, z, c] of [[-5.6, 1.8, '#ef6f6c'], [-6, -2.6, '#f5b83d']] as const) {
    boule(g, 0.5, c, x, 0.17, z).scale.set(0.35, 0.12, 1)
    const s = personnage(g, '#3d3a45'); s.position.set(x, 0.16, z); s.scale.setScalar(0.6)
  }
  // Les grandes dunes, leurs oyats et leurs clôtures.
  dune(g, 0.6, -5.1, 2.6, 0.8, 1.5); dune(g, 3, -4.7, 2.6, 1.15, 1.8); dune(g, 5.7, -4.8, 2.6, 1.4, 1.7)
  dune(g, 7, -3.3, 1.4, 0.7, 1.4); dune(g, -1.7, -5.4, 1.8, 0.55, 1.1); dune(g, 4.4, -5.4, 2, 1.1, 0.9)
  ganivelle(g, [-2.6, -3.7], [0.4, -3]); ganivelle(g, [0.4, -3], [2.6, -2.9]); ganivelle(g, [4.2, -2.6], [8.2, -2.4])
  for (let i = 0; i < 40; i++) oyat(g, -1.5 + h() * 9.5, -2.4 + h() * 0.5)
  pinLandais(g, 7.6, -5.6, 0.9); pinLandais(g, 8, -1.4, 0.75)
  // Le parking de planches et la camionnette.
  planches(g, 2.4, 0.4, 10.4, 4.6, -0.03)
  camionnette(g, 0.2, -0.55)
  // Le poste de secours sur pilotis et ses drapeaux.
  const poste = groupe(g, -2, 0, -3.1)
  for (const x of [-0.55, 0.55]) for (const z of [-0.55, 0.55]) cylindre(poste, 0.07, 0.09, 1.4, '#9a6b47', x, 0.7, z)
  boite(poste, 1.6, 0.14, 1.6, '#d99a4e', 0, 1.45, 0, 0.03)
  boite(poste, 1.2, 0.9, 1.1, '#fff8ec', 0, 2, -0.1, 0.06)
  boite(poste, 0.06, 0.45, 0.8, '#9fd8ee', 0.62, 2.1, -0.1, 0.02)
  boite(poste, 1.6, 0.14, 1.5, '#c8443f', 0, 2.55, -0.05, 0.05)
  boite(poste, 1.21, 0.16, 1.11, '#c8443f', 0, 1.68, -0.1, 0.02)
  cylindre(poste, 0.025, 0.025, 1.3, '#eeeeee', 0.6, 3.1, 0.5)
  boite(poste, 0.04, 0.38, 0.55, '#f5b83d', 0.6, 3.55, 0.8, 0.01)
  for (const z of [-3, 3.3]) { cylindre(g, 0.03, 0.03, 1.2, '#eeeeee', -2.9, 0.6, z); boite(g, 0.03, 0.25, 0.4, '#3b6fa8', -2.9, 1.1, z + 0.22, 0.01) }
  // La plage : parasols, serviettes, planches de surf, baigneurs.
  for (const [x, z, c] of [[-2.3, 4.4, '#ef6f6c'], [0.3, 5.2, '#3b6fa8'], [-1.1, 5.7, '#f5b83d'], [2.5, 5, '#3f8f6b']] as const) parasol(g, x, z, c)
  ;['#ef6f6c', '#fff8ec', '#3b6fa8', '#f5b83d'].forEach((c, i) => {
    const s = boule(g, 0.6, c, 5.4 + i * 0.45, 0.55, 3.6); s.scale.set(0.2, 1.3, 0.45); s.rotation.z = 0.12
  })
  boite(g, 2, 0.1, 0.1, '#9a6b47', 6.1, 0.7, 4.85, 0.02)
  const ballon = ajouter(g, new THREE.SphereGeometry(0.25, 20, 14), '#ef6f6c', 1.2, 0.25, 4.3); ballon.castShadow = true
  return fusionner(g)
}
