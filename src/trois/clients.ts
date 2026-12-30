import type { Etat } from '../sim/types'
import { personnage } from './decor/elements'
import { fusionner, groupe } from './formes'

const TENUES: [string, string, string][] = [
  ['#ffd35c', '#f2c39b', '#5a3b2a'], ['#6aa9e0', '#c98f66', '#2d231f'], ['#f28ab2', '#f2c39b', '#5a3b2a'],
  ['#8fc97a', '#e8b48c', '#d8a24a'], ['#b38ad8', '#8a5a3c', '#1f1a18'], ['#ff9f6b', '#f2c39b', '#c0552f'],
  ['#5fc2b8', '#c98f66', '#3a2a22'], ['#f4efe6', '#e8b48c', '#777777'], ['#e2605c', '#8a5a3c', '#2d231f'],
]

/** Les 9 personnages sont créés une fois, puis seulement montrés, cachés et déplacés. */
export class Clients {
  readonly groupe = groupe(null)
  private readonly gens = TENUES.map(t => fusionner(personnage(this.groupe, ...t)))

  actualiser(etat: Etat): void {
    const n = etat.journee?.file.length ?? 0
    this.gens.forEach((g, i) => {
      g.visible = i < n
      if (etat.chapitre === 1) g.position.set(-0.9 + i * 0.95, 0, 1.35 + i * 0.4)
      else g.position.set(4.6 - i * 0.95, 0.06, 6 + (i % 2) * 0.25)
    })
  }

  animer(t: number): void {
    this.gens.forEach((g, i) => {
      g.rotation.z = Math.sin(t * 2 + i * 1.3) * 0.03
      g.rotation.y = Math.PI / 5 + Math.sin(t * 0.7 + i * 2) * 0.12
    })
  }
}
