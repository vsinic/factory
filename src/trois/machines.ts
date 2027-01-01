import * as THREE from 'three'
import { MACHINES, PARFUMS } from '../sim/donnees'
import type { Etat, Local, Machine, TypeMachine } from '../sim/types'
import { mat } from './matieres'
import { boite, boule, cylindre, fusionner, groupe, jeter } from './formes'
import { centre } from './repere'
import { tuyaux } from './tuyaux'

export const COULEUR_PARFUM = { vanille: '#fff1b8', fraise: '#ffb3c1', chocolat: '#a9764f', citron: '#ffe45c', caramel: '#d98e3f', pistache: '#a8d86e' } as const

const MODELES: Record<TypeMachine, (g: THREE.Group) => void> = {
  lait(g) {
    cylindre(g, 0.34, 0.34, 0.8, '#f4f7fb', 0, 0.5, 0)
    cylindre(g, 0.18, 0.34, 0.2, '#f4f7fb', 0, 1, 0)
    cylindre(g, 0.36, 0.36, 0.14, '#6fb3e0', 0, 0.55, 0)
  },
  sucre(g) {
    boite(g, 0.7, 0.75, 0.7, '#d9b98a', 0, 0.45, 0, 0.16)
    boite(g, 0.5, 0.14, 0.5, '#ffffff', 0, 0.88, 0, 0.05)
  },
  arome(g) {
    boite(g, 0.8, 0.5, 0.8, '#b98457', 0, 0.3, 0, 0.06)
    ;['#ffb3c1', '#a9764f', '#ffe45c'].forEach((c, i) => boule(g, 0.17, c, -0.2 + i * 0.2, 0.62, i === 1 ? 0.14 : -0.1))
  },
  pasteurisateur(g) {
    cylindre(g, 0.85, 0.85, 1.4, '#d9dee6', 0, 0.8, 0)
    boule(g, 0.85, '#d9dee6', 0, 1.5, 0).scale.y = 0.4
    cylindre(g, 0.89, 0.89, 0.3, '#ef6f6c', 0, 0.8, 0)
    cylindre(g, 0.12, 0.12, 0.4, '#777f8c', 0, 1.95, 0)
  },
  cuve(g) {
    cylindre(g, 0.78, 0.78, 1.1, '#d9dee6', 0, 0.65, 0)
    cylindre(g, 0.82, 0.82, 0.25, '#f5b83d', 0, 0.8, 0)
    boule(g, 0.78, '#d9dee6', 0, 1.2, 0).scale.y = 0.35
  },
  turbine(g) {
    boite(g, 1.8, 1.2, 0.86, '#ff9d8f', 0, 0.66, 0, 0.2)
    cylindre(g, 0.34, 0.34, 0.1, '#eef2f6', 0.25, 0.75, 0.43).rotation.x = Math.PI / 2
    cylindre(g, 0.16, 0.16, 0.14, '#5b4a57', 0.25, 0.75, 0.43).rotation.x = Math.PI / 2
    cylindre(g, 0.16, 0.34, 0.42, '#d9dee6', 0, 1.45, 0)
    ;['#a8f0a0', '#ffd35c', '#ef6f6c'].forEach((c, i) => boule(g, 0.06, c, -0.65 + i * 0.17, 1, 0.42))
  },
  froid(g) {
    boite(g, 1.8, 1.8, 0.86, '#9fc9ec', 0, 0.96, 0, 0.18)
    boite(g, 1.5, 1.5, 0.06, '#cfe6fa', 0, 0.94, 0.43, 0.03)
    boite(g, 0.07, 0.5, 0.09, '#5b4a57', -0.6, 1, 0.47, 0.03)
    for (let i = 0; i < 3; i++) boite(g, 0.06, 0.5, 0.04, '#ffffff', 0.15, 1.05, 0.48, 0.02).rotation.z = (i * Math.PI) / 3
  },
  vitrine(g) {
    boite(g, 2.9, 0.72, 0.86, '#7fd0bd', 0, 0.42, 0, 0.14)
    boite(g, 2.96, 0.1, 0.94, '#d99a4e', 0, 0.83, 0, 0.04)
    for (const x of [-1.4, 1.4]) boite(g, 0.05, 0.5, 0.7, '#c9ced8', x, 1.12, 0, 0.02)
    boite(g, 2.8, 0.04, 0.7, '#d8f4ff', 0, 1.38, 0, 0.015, { transparent: true, opacity: 0.28 })
    for (const x of [-0.85, 0, 0.85]) boite(g, 0.62, 0.22, 0.55, '#eef2f6', x, 0.98, 0, 0.05)
  },
  regulateur(g) {
    boite(g, 0.75, 1, 0.5, '#4c4a58', 0, 0.56, 0, 0.1)
    cylindre(g, 0.26, 0.26, 0.08, '#fff8ec', 0, 0.75, 0.27).rotation.x = Math.PI / 2
    boite(g, 0.04, 0.22, 0.03, '#c8443f', 0.05, 0.8, 0.32, 0.01).rotation.z = -0.6
    ;['#58d06f', '#ffa62b'].forEach((c, i) => boule(g, 0.06, c, -0.15 + i * 0.3, 0.3, 0.27))
  },
}

const HAUTEUR: Record<TypeMachine, number> = { lait: 1.35, sucre: 1.2, arome: 1.05, pasteurisateur: 2.25, cuve: 1.6, turbine: 1.8, froid: 2, vitrine: 0, regulateur: 1.25 }
const voyant = (c: string) => mat(c, { emissive: c, emissiveIntensity: 0.9 })

class Modele {
  readonly groupe = groupe(null)
  private readonly corps: THREE.Group
  private readonly matieres: THREE.Material[]
  private readonly lampe: THREE.Mesh | null
  private readonly glaces: THREE.Mesh[] = []
  private readonly fumee = groupe(this.groupe)
  machine: Machine

  constructor(m: Machine) {
    this.machine = m
    const { l, h } = MACHINES[m.type]
    const [x, z] = centre(m.x, m.y, l, h)
    this.groupe.position.set(x, 0.06, z)
    this.groupe.userData.machine = m.id
    const brut = groupe(this.groupe)
    MODELES[m.type](brut)
    // son socle, et un manomètre sur les machines de fabrication
    boite(brut, l * 0.98, 0.14, h * 0.98, '#4c4a58', 0, 0.06, 0, 0.05)
    if (MACHINES[m.type].produit) {
      cylindre(brut, 0.17, 0.17, 0.07, '#fff8ec', -l * 0.22, 1.1, h * 0.44).rotation.x = Math.PI / 2
      boite(brut, 0.03, 0.14, 0.03, '#c8443f', -l * 0.22, 1.13, h * 0.44 + 0.05, 0.01).rotation.z = -0.7
    }
    this.corps = fusionner(brut)
    this.matieres = this.corps.children.map(c => (c as THREE.Mesh).material as THREE.Material)
    this.lampe = !MACHINES[m.type].produit ? null : boule(this.groupe, 0.1, '#ffffff', 0, HAUTEUR[m.type], 0)
    if (m.type === 'vitrine') PARFUMS.forEach((p, i) => {
      const g = boule(this.groupe, 0.27, COULEUR_PARFUM[p], -0.85 + (i % 3) * 0.85, 1.08, i < 3 ? 0.16 : -0.22)
      g.scale.set(0.8, 0.5, 0.65)
      this.glaces.push(g)
    })
    for (let i = 0; i < 3; i++) boule(this.fumee, 0.16, '#8a8a90', 0, 0, 0, { transparent: true, opacity: 0.55 })
  }

  actualiser(m: Machine, etat: Etat): void {
    this.machine = m
    const panne = m.panne > 0
    this.corps.children.forEach((c, i) => {
      (c as THREE.Mesh).material = panne ? mat('#7d7d84') : this.matieres[i]
    })
    this.fumee.visible = panne
    if (this.lampe) this.lampe.material = voyant(panne ? '#e2423f' : m.alerte ? '#ffa62b' : m.enCours ? '#58d06f' : '#8f959e')
    this.glaces.forEach((g, i) => (g.visible = etat.stock[PARFUMS[i]] > 0))
  }

  animer(t: number): void {
    const { alerte, enCours, panne } = this.machine
    this.corps.rotation.z = alerte && !panne ? Math.sin(t * 40) * 0.012 : 0
    this.corps.scale.y = enCours && !panne ? 1 + Math.sin(t * 7) * 0.008 : 1
    this.fumee.children.forEach((b, i) => {
      const p = (t * 0.5 + i / 3) % 1
      b.position.set(Math.sin(i * 2 + p * 3) * 0.2, HAUTEUR[this.machine.type] + p * 1.3, 0)
      b.scale.setScalar(0.5 + p)
    })
  }

  detruire(): void {
    this.groupe.removeFromParent()
    this.groupe.traverse(o => { if (o instanceof THREE.Mesh) o.geometry.dispose() })
  }
}

export class Machines {
  readonly groupe = groupe(null)
  private readonly modeles = new Map<number, Modele>()
  private agitees = false
  private conduites: THREE.Group | null = null
  private plan = ''

  actualiser(local: Local, etat: Etat): void {
    // La salle montre quatre briques de chaque famille ; les suivantes travaillent sans être dessinées.
    const visibles = local.machines.filter((m, i) => local.machines.slice(0, i).filter(x => x.type === m.type).length < 4)
    for (const [id, m] of this.modeles) if (!visibles.some(x => x.id === id && x.type === m.machine.type && x.x === m.machine.x && x.y === m.machine.y)) {
      m.detruire()
      this.modeles.delete(id)
    }
    for (const m of visibles) {
      let modele = this.modeles.get(m.id)
      if (!modele) {
        modele = new Modele(m)
        this.modeles.set(m.id, modele)
        this.groupe.add(modele.groupe)
      }
      modele.actualiser(m, etat)
    }
    const plan = visibles.map(m => `${m.type}:${m.x},${m.y}`).join()
    if (plan !== this.plan) {
      this.plan = plan
      if (this.conduites) jeter(this.conduites)
      this.groupe.add((this.conduites = tuyaux(local)))
    }
    this.agitees = local.machines.some(m => m.alerte || m.panne > 0)
  }

  /** Une machine tremble ou fume : il faut continuer à dessiner. */
  get enMouvement(): boolean { return this.agitees }

  animer(t: number): void {
    for (const m of this.modeles.values()) m.animer(t)
  }
}
