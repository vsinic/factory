import * as THREE from 'three'
import { LOCAL } from '../sim/donnees'
import { PAS, machineEn } from '../sim/local'
import type { Dir, Etat, Local, Lot, Tapis } from '../sim/types'
import { ACIER, mat } from './matieres'
import { ajouter, boite, boule, cylindre, fusionner, groupe } from './formes'
import { COULEUR_PARFUM } from './machines'
import { centre } from './repere'

const ROTATION: Record<Dir, number> = { E: 0, N: Math.PI / 2, O: Math.PI, S: -Math.PI / 2 }
const DESSUS = 0.5

function modeleTapis(): THREE.Group {
  const g = groupe(null)
  boite(g, 0.98, 0.34, 0.86, '#8b93a3', 0, 0.23, 0, 0.06)
  boite(g, 0.99, 0.06, 0.74, '#4c4a58', 0, 0.42, 0, 0.02)
  const fleche = new THREE.Shape([[-0.12, -0.17], [0.14, 0], [-0.12, 0.17], [-0.02, 0]].map(([x, y]) => new THREE.Vector2(x, y)))
  const geo = new THREE.ShapeGeometry(fleche)
  geo.rotateX(-Math.PI / 2)
  ajouter(g, geo, '#f5e9c9', 0, 0.456, 0)
  return fusionner(g)
}

/** Un lot posé sur un tapis : bidon (mix) ou bac (glace). */
class ModeleLot {
  readonly groupe = groupe(null)
  private readonly bidon = groupe(this.groupe)
  private readonly bac = groupe(this.groupe)
  private readonly couvercle: THREE.Mesh
  private readonly glace: THREE.Mesh

  constructor() {
    cylindre(this.bidon, 0.22, 0.22, 0.34, '#d9dee6', 0, 0.17, 0, ACIER)
    this.couvercle = cylindre(this.bidon, 0.235, 0.235, 0.08, '#fff1b8', 0, 0.36, 0)
    boite(this.bac, 0.5, 0.24, 0.42, '#eef2f6', 0, 0.12, 0, 0.05)
    this.glace = boule(this.bac, 0.21, '#fff1b8', 0, 0.24, 0)
  }

  actualiser(lot: Lot | null, etat: Etat): void {
    this.groupe.visible = lot !== null
    if (!lot) return
    const glace = lot.stade === 'molle' || lot.stade === 'bac'
    this.bac.visible = glace
    this.bidon.visible = !glace
    this.couvercle.material = mat(lot.stade === 'mur' ? '#f5b83d' : '#fff1b8')
    this.glace.material = mat(COULEUR_PARFUM[lot.parfum])
    // la glace molle s'affaisse en fondant
    const tenue = lot.stade === 'molle' ? lot.fraicheur / LOCAL.fraicheur[etat.meteo] : 1
    this.glace.scale.set(1, 0.15 + 0.55 * Math.min(1, tenue), 0.85)
  }
}

interface Vue { tapis: Tapis; base: THREE.Object3D; lot: ModeleLot; occupe: boolean; depuis: [number, number] }
const cle = (x: number, y: number) => `${x},${y}`

export class VueTapis {
  readonly groupe = groupe(null)
  private readonly modele = modeleTapis()
  private readonly vues = new Map<string, Vue>()
  private delai: number = LOCAL.minutesParCase

  actualiser(local: Local, etat: Etat): void {
    this.delai = etat.competences.includes('labo3') ? 1 : LOCAL.minutesParCase
    const presents = new Set(local.tapis.map(t => cle(t.x, t.y)))
    for (const [k, v] of this.vues) if (!presents.has(k)) {
      v.base.removeFromParent()
      v.lot.groupe.removeFromParent()
      this.vues.delete(k)
    }
    for (const t of local.tapis) if (!this.vues.has(cle(t.x, t.y))) this.creer(t)
    // d'où arrive chaque nouveau lot : à calculer avant de mettre à jour « occupe »
    for (const t of local.tapis) {
      const v = this.vues.get(cle(t.x, t.y))!
      if (t.lot && (!v.occupe || t.lot.age === 0)) v.depuis = this.origine(t, local)
    }
    for (const t of local.tapis) {
      const v = this.vues.get(cle(t.x, t.y))!
      v.tapis = t
      v.occupe = t.lot !== null
      v.base.rotation.y = ROTATION[t.dir]
      v.lot.actualiser(t.lot, etat)
    }
  }

  private creer(t: Tapis): void {
    const [x, z] = centre(t.x, t.y)
    const base = this.modele.clone()
    base.position.set(x, 0.06, z)
    const lot = new ModeleLot()
    this.groupe.add(base, lot.groupe)
    this.vues.set(cle(t.x, t.y), { tapis: t, base, lot, occupe: false, depuis: [x, z] })
  }

  private origine(t: Tapis, local: Local): [number, number] {
    for (const v of this.vues.values()) {
      const [dx, dy] = PAS[v.tapis.dir]
      if (v.occupe && !v.tapis.lot && v.tapis.x + dx === t.x && v.tapis.y + dy === t.y) return centre(v.tapis.x, v.tapis.y)
    }
    // sinon, il sort d'une machine voisine (pas celle vers laquelle le tapis pointe)
    for (const d of Object.keys(PAS) as Dir[]) {
      const [dx, dy] = PAS[d]
      if (d !== t.dir && machineEn(local, t.x + dx, t.y + dy)) return centre(t.x + dx * 0.6, t.y + dy * 0.6)
    }
    return centre(t.x, t.y)
  }

  /** `fraction` : part de la minute en cours déjà écoulée (0 à 1). */
  animer(fraction: number): void {
    for (const { tapis, lot, depuis } of this.vues.values()) {
      if (!tapis.lot) continue
      const [x, z] = centre(tapis.x, tapis.y)
      const p = Math.min(1, (tapis.lot.age + fraction) / this.delai)
      lot.groupe.position.set(depuis[0] + (x - depuis[0]) * p, DESSUS, depuis[1] + (z - depuis[1]) * p)
    }
  }
}
