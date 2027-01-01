// Les tuyaux du labo : d'une famille de machines à la suivante, quand les deux sont posées.
import * as THREE from 'three'
import { MACHINES } from '../sim/donnees'
import type { Local, TypeMachine } from '../sim/types'
import { ajouter, boule, fusionner, groupe } from './formes'
import { centre } from './repere'

const LIAISONS: [TypeMachine, TypeMachine, string, number][] = [
  ['lait', 'pasteurisateur', '#f4f7fb', 2.5], ['sucre', 'pasteurisateur', '#f5b83d', 2.2], ['pasteurisateur', 'cuve', '#ef6f6c', 2.7],
  ['cuve', 'turbine', '#7fd0bd', 2.4], ['arome', 'turbine', '#ffb3c1', 2.1], ['turbine', 'froid', '#9fc9ec', 2.6],
]

export function tuyaux(l: Local): THREE.Group {
  const g = groupe(null)
  const ou = (type: TypeMachine) => {
    const m = l.machines.find(x => x.type === type)
    return m && centre(m.x, m.y, MACHINES[type].l, MACHINES[type].h)
  }
  for (const [de, vers, couleur, y] of LIAISONS) {
    const [a, b] = [ou(de), ou(vers)]
    if (!a || !b) continue
    const points = [[a[0], 1.2, a[1]], [a[0], y, a[1]], [b[0], y, a[1]], [b[0], y, b[1]], [b[0], 1.3, b[1]]]
      .map(p => new THREE.Vector3(...(p as [number, number, number])))
    const courbe = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.08)
    ajouter(g, new THREE.TubeGeometry(courbe, 40, 0.11, 8), couleur, 0, 0, 0)
    for (const p of [points[0], points[points.length - 1]]) boule(g, 0.17, '#c9ced8', p.x, p.y, p.z)
  }
  return fusionner(g)
}
