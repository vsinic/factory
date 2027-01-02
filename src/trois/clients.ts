// Les clients : ils arrivent à pied, avancent dans la file, puis repartent (servis ou fâchés).
import * as THREE from 'three'
import { patience } from '../sim/bonus'
import type { Client, Etat } from '../sim/types'
import { Envols, envie, type Humeur } from './bulles'
import { cornet, personnage } from './decor/elements'
import { fusionner, groupe } from './formes'

const TENUES: [string, string, string][] = [ // des couleurs franches : on doit les voir de loin
  ['#ee3b3b', '#d69e88', '#6e3b29'], ['#33555e', '#ad735e', '#141414'], ['#ffc800', '#d69e88', '#6e3b29'],
  ['#5e7350', '#d69e88', '#bd9462'], ['#8e3434', '#6e3b29', '#141414'], ['#ff9469', '#d69e88', '#8e3434'],
  ['#141414', '#ad735e', '#141414'], ['#ffffff', '#d69e88', '#526a6e'], ['#526a6e', '#6e3b29', '#141414'],
]
const NOMBRE = 18
const VITESSE = 2.6 // unités par seconde, à la vitesse ×1
type Point = [number, number, number]

const LIEUX: Record<1 | 2, { place: (i: number) => Point; entree: Point; content: Point; fache: Point }> = {
  1: {
    place: i => (i < 7 ? [-0.4 + i * 0.92, 0, 1.75] : [5.12 - (i - 7) * 0.92, 0, 2.85]),
    entree: [8.1, 0, 2.2], content: [-3.4, 0, 5.6], fache: [8.1, 0, 4.4],
  },
  2: {
    place: i => (i < 10 ? [4.6 - i * 0.95, 0.06, 5.7] : [-3.95 + (i - 10) * 0.95, 0.06, 6.7]),
    entree: [-5.8, 0.06, 6.6], content: [5.8, 0.06, 6.8], fache: [-5.8, 0.06, 6.8],
  },
}

/** Chacun sa façon d'attendre, face au comptoir : regarder autour, se dandiner, sautiller, se pencher. */
function attendre(corps: THREE.Group, t: number, i: number): void {
  const u = t + i * 2.3, style = i % 4
  const envie = Math.max(0, Math.sin(u * 0.6)) // par moments seulement
  corps.rotation.y = Math.PI * 0.85 + (style === 0 ? Math.sin(u * 0.9) * 1.1 * envie : Math.sin(u * 0.7) * 0.15)
  corps.rotation.z = style === 1 ? Math.sin(u * 3) * 0.12 * envie : Math.sin(u * 2) * 0.03
  corps.rotation.x = style === 3 ? envie * 0.18 : 0
  corps.position.y += style === 2 ? Math.abs(Math.sin(u * 6)) * 0.22 * envie * envie : 0
}

interface Personne {
  corps: THREE.Group; glace: THREE.Group; bulle: THREE.Sprite
  client: number | null // null : il s'en va, ou il est libre
  boules: number; libre: boolean; cible: THREE.Vector3; pas: number
}

export class Clients {
  readonly groupe = groupe(null)
  /** Dessiné par-dessus l'image, sans effets. */
  readonly dessus = new THREE.Group()
  private readonly envols = new Envols()
  private readonly gens: Personne[]
  private avant = { recette: 0, servis: 0, vue: '' }

  constructor() {
    this.dessus.add(this.envols.groupe)
    this.gens = Array.from({ length: NOMBRE }, (_, i) => {
      const corps = groupe(this.groupe)
      fusionner(personnage(corps, ...TENUES[i % TENUES.length])).rotation.y = 0
      corps.scale.setScalar(1.45)
      const glace = groupe(corps, 0.2, 0.55, 0.3)
      cornet(glace, 0, 0, 0, 0.42, ['#ffb3c1', '#fff1b8'])
      fusionner(glace)
      const bulle = new THREE.Sprite()
      bulle.scale.setScalar(1.1)
      this.dessus.add(bulle)
      corps.visible = bulle.visible = false
      return { corps, glace, bulle, client: null, boules: 0, libre: true, cible: new THREE.Vector3(), pas: i }
    })
  }

  get enMouvement(): boolean {
    return this.envols.enMouvement || this.gens.some(g => !g.libre && g.corps.position.distanceToSquared(g.cible) > 1e-4)
  }

  actualiser(etat: Etat, vue: string): void {
    const lieu = LIEUX[etat.chapitre]
    const reprise = this.avant.vue !== vue // partie chargée ou autre point de vente : la file est déjà en place
    if (reprise) for (const g of this.gens) this.liberer(g)
    const j = etat.journee
    const file = j?.file ?? []
    const id = (c: Client, i: number) => c.id ?? -1 - i
    const presents = new Set(file.map(id))
    const servi = !reprise && (j?.clientsServis ?? 0) > this.avant.servis
    const gain = (j?.recette ?? 0) - this.avant.recette
    let premier = servi
    // ceux qui ne sont plus dans la file s'en vont : le premier est servi, les autres sont fâchés
    for (const g of [...this.gens].sort((a, b) => (a.client ?? 0) - (b.client ?? 0))) {
      if (g.client === null || presents.has(g.client)) continue
      const p = g.corps.position
      g.glace.visible = premier
      g.cible.set(...(premier ? lieu.content : lieu.fache))
      if (premier && gain > 0) this.envols.lancer(`+${(gain / 100).toFixed(2).replace('.', ',')} €`, '#2f7f6e', p.x, 2.8, p.z)
      else if (etat.phase === 'journee') this.envols.lancer('Trop long !', '#c9423f', p.x, 2.8, p.z)
      premier = false
      g.client = null
      g.bulle.visible = false
    }
    const limite = patience(etat)
    file.forEach((c, i) => {
      let g = this.gens.find(x => x.client === id(c, i))
      if (!g) {
        g = this.gens.find(x => x.libre) ?? this.gens.find(x => x.client === null)
        if (!g) return
        g.client = id(c, i)
        g.libre = false
        g.glace.visible = false
        g.corps.visible = true
        g.corps.position.set(...lieu.entree)
      }
      g.cible.set(...lieu.place(i))
      if (reprise) g.corps.position.copy(g.cible)
      const usure = c.attente / limite
      const humeur: Humeur = usure > 0.75 ? 'fache' : usure > 0.45 ? 'impatient' : 'bien'
      g.bulle.material = envie(c.parfum, c.boules, humeur)
      g.bulle.visible = true
    })
    this.avant = { recette: j?.recette ?? 0, servis: j?.clientsServis ?? 0, vue }
  }

  private liberer(g: Personne): void {
    g.client = null
    g.libre = true
    g.corps.visible = g.bulle.visible = false
  }

  /** `allure` : 1 à la vitesse normale, 3 à ×3… */
  animer(t: number, dt: number, allure: number): void {
    this.envols.animer(dt)
    this.gens.forEach((g, i) => {
      if (g.libre) return
      const p = g.corps.position
      const [dx, dz] = [g.cible.x - p.x, g.cible.z - p.z]
      const reste = Math.hypot(dx, dz)
      if (reste > 0.01) {
        const d = Math.min(reste, VITESSE * allure * dt)
        p.x += (dx / reste) * d
        p.z += (dz / reste) * d
        p.y = g.cible.y + Math.abs(Math.sin(t * 11 + i)) * 0.09
        g.corps.rotation.y = Math.atan2(dx, dz)
        g.corps.rotation.z = Math.sin(t * 11 + i) * 0.06
        g.corps.rotation.x = 0
      } else {
        p.set(g.cible.x, g.cible.y, g.cible.z)
        if (g.client === null) return this.liberer(g)
        attendre(g.corps, t, i)
      }
      g.bulle.position.set(p.x, 2.55, p.z)
    })
  }

  /** Le client dessiné sous ce rayon (corps ou bulle). */
  viser(rayon: THREE.Raycaster): number | null {
    let mieux: { id: number; d: number } | null = null
    const point = new THREE.Vector3()
    for (const g of this.gens) {
      if (g.client === null) continue
      point.copy(g.corps.position).setY(1.4)
      const d = rayon.ray.distanceToPoint(point)
      if (d < 0.75 && (!mieux || d < mieux.d)) mieux = { id: g.client, d }
    }
    return mieux?.id ?? null
  }
}
