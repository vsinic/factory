import * as THREE from 'three'
import { PAS, machineEn } from '../sim/local'
import type { Dir, Local, Lot, Sorte, Tapis } from '../sim/types'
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

/** Répartiteur (orange, un vers plusieurs) et fusion (bleue, plusieurs vers un) : un portique sur le tapis. */
function modeleSorte(sorte: Sorte): THREE.Group {
  const g = modeleTapis()
  const couleur = sorte === 'repartiteur' ? '#ff9f43' : '#4aa3df'
  for (const [x, z] of [[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38]]) boite(g, 0.2, 0.5, 0.2, couleur, x, 0.42, z, 0.06)
  boule(g, sorte === 'repartiteur' ? 0.14 : 0.2, couleur, -0.38, 0.78, -0.38)
  boule(g, sorte === 'repartiteur' ? 0.2 : 0.14, couleur, 0.38, 0.78, 0.38)
  return g
}

const COULEUR_BIDON = { mix: '#fff1b8', mur: '#f5b83d' } as const

/** Ce qui roule sur un tapis : bidon (lait, mix), sac de sucre, arôme ou bac de glace. */
class ModeleLot {
  readonly groupe = groupe(null)
  private readonly bidon = groupe(this.groupe)
  private readonly bac = groupe(this.groupe)
  private readonly sucre = groupe(this.groupe)
  private readonly arome = groupe(this.groupe)
  private readonly couvercle: THREE.Mesh
  private readonly glace: THREE.Mesh
  private readonly bille: THREE.Mesh

  constructor() {
    cylindre(this.bidon, 0.22, 0.22, 0.34, '#d9dee6', 0, 0.17, 0, ACIER)
    this.couvercle = cylindre(this.bidon, 0.235, 0.235, 0.08, '#fff1b8', 0, 0.36, 0)
    boite(this.bac, 0.5, 0.24, 0.42, '#eef2f6', 0, 0.12, 0, 0.05)
    this.glace = boule(this.bac, 0.21, '#fff1b8', 0, 0.24, 0)
    boite(this.sucre, 0.3, 0.3, 0.3, '#ffffff', 0, 0.16, 0, 0.07)
    this.bille = boule(this.arome, 0.17, '#fff1b8', 0, 0.18, 0)
  }

  actualiser(lot: Lot | null): void {
    this.groupe.visible = lot !== null
    if (!lot) return
    const s = lot.stade
    this.bac.visible = s === 'glace' || s === 'bac'
    this.bidon.visible = s === 'lait' || s === 'mix' || s === 'mur'
    this.sucre.visible = s === 'sucre'
    this.arome.visible = s === 'arome'
    this.couvercle.material = mat(s === 'mix' || s === 'mur' ? COULEUR_BIDON[s] : '#6fb3e0')
    this.glace.material = this.bille.material = mat(COULEUR_PARFUM[lot.parfum])
    this.glace.scale.set(1, s === 'glace' ? 0.45 : 0.75, 0.85)
  }
}

interface Vue { tapis: Tapis; base: THREE.Object3D; lot: ModeleLot; occupe: boolean; depuis: [number, number] }
const cle = (t: { x: number; y: number; sorte?: string }) => `${t.x},${t.y},${t.sorte ?? ''}`

export class VueTapis {
  readonly groupe = groupe(null)
  private readonly modele = modeleTapis()
  private readonly vues = new Map<string, Vue>()

  actualiser(local: Local): void {
    const presents = new Set(local.tapis.map(cle))
    for (const [k, v] of this.vues) if (!presents.has(k)) {
      v.base.removeFromParent()
      v.lot.groupe.removeFromParent()
      this.vues.delete(k)
    }
    for (const t of local.tapis) if (!this.vues.has(cle(t))) this.creer(t)
    // d'où arrive chaque nouveau lot : à calculer avant de mettre à jour « occupe »
    for (const t of local.tapis) {
      const v = this.vues.get(cle(t))!
      if (t.lot && (!v.occupe || t.lot.age === 0)) v.depuis = this.origine(t, local)
    }
    for (const t of local.tapis) {
      const v = this.vues.get(cle(t))!
      v.tapis = t
      v.occupe = t.lot !== null
      v.base.rotation.y = ROTATION[t.dir]
      v.lot.actualiser(t.lot)
    }
  }

  private creer(t: Tapis): void {
    const [x, z] = centre(t.x, t.y)
    const base = t.sorte ? modeleSorte(t.sorte) : this.modele.clone()
    base.position.set(x, 0.06, z)
    const lot = new ModeleLot()
    this.groupe.add(base, lot.groupe)
    this.vues.set(cle(t), { tapis: t, base, lot, occupe: false, depuis: [x, z] })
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
      const p = Math.min(1, tapis.lot.age + fraction)
      lot.groupe.position.set(depuis[0] + (x - depuis[0]) * p, DESSUS, depuis[1] + (z - depuis[1]) * p)
    }
  }
}
