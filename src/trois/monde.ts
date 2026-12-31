// La vue 3D : lit la partie et la dessine. Ne modifie jamais la partie.
import * as THREE from 'three'
import type { Partie } from '../sim/partie'
import type { Lieu } from '../sim/types'
import { Cadrage, type Zone } from './cadrage'
import { Ciel } from './ciel'
import { Clients } from './clients'
import { decorLocal } from './decor/local'
import { cleEquipement, equipement } from './decor/equipement'
import { decorLac, decorMarche } from './decor/lieux'
import { decorPlage } from './decor/plage'
import { Effets, type Qualite } from './effets'
import { Finesse } from './finesse'
import { groupe, jeter } from './formes'
import { Machines } from './machines'
import { alleger } from './matieres'
import { caseSous, centre, type Case } from './repere'
import { VueTapis } from './tapis'

const DECORS: Record<Lieu, () => THREE.Group> = { plage: decorPlage, lac: decorLac, marche: decorMarche, boutique: decorLocal }

export class Monde {
  readonly toile: HTMLCanvasElement
  readonly cadrage = new Cadrage()
  private readonly rendu = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  private readonly scene = new THREE.Scene()
  private readonly ciel = new Ciel(this.scene, this.rendu)
  private readonly effets = new Effets(this.rendu, this.scene, this.cadrage.camera, this.ciel.soleil)
  private readonly clients = new Clients()
  private readonly machines = new Machines()
  private readonly tapis = new VueTapis()
  private readonly labo = groupe(this.scene)
  private readonly decors = new Map<Lieu, THREE.Group>()
  private readonly dessus = new THREE.Scene()
  private equipement: THREE.Group | null = null
  private cle = ''
  private lieu: Lieu | null = null
  private gros = false
  private readonly finesse = new Finesse(() => this.redimensionner(this.toile.clientWidth, this.toile.clientHeight, this.zone))
  private avant = 0
  private zone: Zone = { x: 0, y: 0, l: 1, h: 1 }
  private readonly curseur = new THREE.Mesh(
    new THREE.BoxGeometry(1, 0.1, 1),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5, depthWrite: false }),
  )
  private chapitre: 1 | 2 | 0 = 0
  private aRedessiner = true
  private enJeu = false
  private minute = -1
  private tic = 0
  private dureeMinute = 300
  private fraction = 0
  private image = 0

  constructor(private readonly parent: HTMLElement) {
    this.toile = this.rendu.domElement
    parent.append(this.toile)
    this.rendu.shadowMap.enabled = true
    this.rendu.shadowMap.type = THREE.PCFShadowMap
    this.curseur.visible = false
    this.curseur.material.depthTest = false // visible même derrière une machine
    this.curseur.renderOrder = 10
    this.scene.add(this.clients.groupe, this.curseur)
    this.dessus.add(this.clients.dessus)
    this.labo.add(this.machines.groupe, this.tapis.groupe)
    this.image = requestAnimationFrame(this.boucle)
  }

  /** `msParMinute` : null quand le temps est arrêté. */
  actualiser({ etat, local }: Partie, msParMinute: number | null): void {
    this.changerDecor(etat.chapitre, etat.chapitre === 2 ? 'boutique' : etat.lieu, etat.phase === 'journee')
    if (this.cle !== cleEquipement(etat)) {
      this.cle = cleEquipement(etat)
      if (this.equipement) jeter(this.equipement)
      this.scene.add((this.equipement = equipement(etat)))
    }
    this.ciel.regler(etat.meteo, etat.chapitre)
    this.clients.actualiser(etat)
    if (etat.chapitre === 2) {
      this.machines.actualiser(local, etat)
      this.tapis.actualiser(local)
    }
    const minute = etat.journee?.minute ?? -1
    if (minute !== this.minute) {
      this.minute = minute
      this.tic = performance.now()
      this.fraction = 0
    }
    this.enJeu = etat.phase === 'journee' && msParMinute !== null
    if (msParMinute !== null) this.dureeMinute = msParMinute
    this.aRedessiner = true
  }

  private changerDecor(chapitre: 1 | 2, lieu: Lieu, journee: boolean): void {
    if (this.lieu !== lieu) {
      if (!this.decors.has(lieu)) {
        const d = DECORS[lieu]()
        this.decors.set(lieu, d)
        this.scene.add(d)
      }
      for (const [l, d] of this.decors) d.visible = l === lieu
    }
    const change = this.chapitre !== chapitre
    if (!change && this.lieu === lieu && this.gros === journee) return
    this.chapitre = chapitre
    this.lieu = lieu
    this.gros = journee
    this.labo.visible = chapitre === 2
    if (chapitre === 2) this.cadrage.cibler([-6.3, -0.5, -5.3], [6.1, 2.8, 7.2], !change)
    else if (journee) this.cadrage.cibler([-2.4, 0, -1.6], [6, 2.4, 3.2], !change) // de près : la file
    else this.cadrage.cibler([-8.5, -1.5, -6.5], [8.5, 2.2, 6.5], !change)
  }

  redimensionner(l: number, h: number, zone: Zone): void {
    if (l < 1 || h < 1) return
    const taille = `${l}x${h}@${this.finesse.ratio}`
    if (taille !== this.toile.dataset.taille) { // refaire les images du rendu coûte cher
      this.toile.dataset.taille = taille
      this.rendu.setPixelRatio(this.finesse.ratio)
      this.rendu.setSize(l, h)
      this.effets.redimensionner(Math.floor(l * this.finesse.ratio), Math.floor(h * this.finesse.ratio))
    }
    this.cadrage.placer(l, h, zone)
    this.zone = zone
    this.aRedessiner = true
  }

  qualite(q: Qualite): void {
    this.effets.qualite(q)
    alleger(q === 'basse')
    this.finesse.partir(q === 'haute' ? 2 : 1.5)
    this.ciel.ombres(q === 'haute' ? 4096 : 1024)
    this.aRedessiner = true
  }

  redessiner(): void { this.aRedessiner = true }

  private rayon(x: number, y: number): THREE.Raycaster {
    const r = new THREE.Raycaster()
    const { clientWidth: l, clientHeight: h } = this.toile
    r.setFromCamera(new THREE.Vector2((x / l) * 2 - 1, 1 - (y / h) * 2), this.cadrage.camera)
    return r
  }

  caseA(x: number, y: number): Case | null {
    const p = this.rayon(x, y).ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.06), new THREE.Vector3())
    return p && this.chapitre === 2 ? caseSous(p.x, p.z) : null
  }

  /** Identifiant de la machine dessinée sous ce point de l'écran. */
  machineA(x: number, y: number): number | null {
    if (this.chapitre !== 2) return null
    let o: THREE.Object3D | null = this.rayon(x, y).intersectObject(this.machines.groupe, true)[0]?.object ?? null
    while (o && o.userData.machine === undefined) o = o.parent
    return o ? (o.userData.machine as number) : null
  }

  /** Identifiant du client dessiné sous ce point. */
  clientA(x: number, y: number): number | null {
    return this.clients.viser(this.rayon(x, y))
  }

  surligner(zone: { x: number; y: number; l: number; h: number; possible: boolean } | null): void {
    this.curseur.visible = zone !== null
    if (zone) {
      const [x, z] = centre(zone.x, zone.y, zone.l, zone.h)
      this.curseur.position.set(x, 0.14, z)
      this.curseur.scale.set(zone.l, 1, zone.h)
      this.curseur.material.color.set(zone.possible ? '#35c759' : '#ff3b30')
    }
    this.aRedessiner = true
  }

  private readonly boucle = (t: number) => {
    this.image = requestAnimationFrame(this.boucle)
    const dt = Math.min(0.1, (t - this.avant) / 1000)
    const anime = this.enJeu || this.clients.enMouvement || this.cadrage.enMouvement || (this.chapitre === 2 && this.machines.enMouvement)
    if (anime) this.finesse.mesurer((t - this.avant) / 1000)
    this.avant = t
    if (!anime && !this.aRedessiner) return // rien n'a bougé : on économise la batterie
    this.aRedessiner = false
    if (this.enJeu) this.fraction = Math.min(1, (t - this.tic) / this.dureeMinute)
    this.tapis.animer(Math.max(0, this.fraction))
    this.machines.animer(t / 1000)
    this.cadrage.animer(dt)
    this.clients.animer(t / 1000, dt, 300 / this.dureeMinute)
    this.effets.dessiner(anime)
    this.rendu.autoClear = false
    this.rendu.render(this.dessus, this.cadrage.camera)
    this.rendu.autoClear = true
  }

  detruire(): void {
    cancelAnimationFrame(this.image)
    this.effets.detruire()
    this.rendu.dispose()
    this.toile.remove()
  }
}
