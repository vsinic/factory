// Ce que le joueur est en train de poser dans le labo.
import { create } from 'zustand'
import { MACHINES } from '../sim/donnees'
import { demolir, libre, machineEn, poserMachine, poserTapis, tapisEn } from '../sim/local'
import type { Dir, TypeMachine } from '../sim/types'
import { chemin, direction, type Case } from '../trois/repere'
import { useMagasin } from './magasin'

export type Outil = 'tapis' | 'demolir' | TypeMachine
interface Chantier {
  ouvert: boolean
  outil: Outil | null
  dir: Dir
  machine: number | null // fiche ouverte
  derniere: Case | null // dernière case du tracé en cours
}
export const useChantier = create<Chantier>()(() => ({ ouvert: false, outil: null, dir: 'E', machine: null, derniere: null }))

const c = () => useChantier.getState()
const m = () => useMagasin.getState()

export function ouvrirChantier(): void {
  m().regler(0)
  useChantier.setState({ ouvert: true, outil: 'tapis', machine: null, derniere: null })
}
export function fermerChantier(): void {
  if (!c().ouvert) return
  useChantier.setState({ ouvert: false, outil: null, derniere: null })
  m().regler(1)
}

/** Coin haut-gauche d'une machine pour qu'elle soit posée autour de la case visée. */
export function coin(type: TypeMachine, [x, y]: Case): Case {
  const { l, h } = MACHINES[type]
  return [x - Math.floor((l - 1) / 2), y - Math.floor((h - 1) / 2)]
}

export function apercu(vise: Case | null) {
  const { outil } = c()
  if (!vise || !outil) return null
  const { etat, local } = m().partie
  const [x, y] = vise
  if (outil === 'demolir') return { x, y, l: 1, h: 1, possible: !!(machineEn(local, x, y) || tapisEn(local, x, y)) }
  if (outil === 'tapis') return { x, y, l: 1, h: 1, possible: !!tapisEn(local, x, y) || libre(local, x, y, 1, 1) }
  const [cx, cy] = coin(outil, vise)
  const { l, h, prix } = MACHINES[outil]
  return { x: cx, y: cy, l, h, possible: libre(local, cx, cy, l, h) && etat.argent >= prix }
}

function poserUnTapis([x, y]: Case, dir: Dir): boolean {
  const { etat, local } = m().partie
  const possible = tapisEn(local, x, y) || libre(local, x, y, 1, 1)
  const ok = m().agir(p => poserTapis(p.etat, p.local, x, y, dir))
  if (!ok && possible && etat.argent < 1000) m().annoncer('Pas assez d’argent.')
  return ok
}

/** Glissé avec l'outil tapis : chaque tapis pointe vers la case suivante. */
export function tracer(vise: Case | null): void {
  if (c().outil !== 'tapis' || !vise) return
  const { derniere } = c()
  if (!derniere) {
    useChantier.setState({ derniere: vise })
    return
  }
  let avant = derniere
  for (const suivante of chemin(derniere, vise)) {
    const dir = direction(avant, suivante)
    const { local } = m().partie
    if (!machineEn(local, ...avant)) poserUnTapis(avant, dir)
    if (!machineEn(local, ...suivante) && !tapisEn(local, ...suivante)) poserUnTapis(suivante, dir)
    useChantier.setState({ dir })
    avant = suivante
  }
  useChantier.setState({ derniere: avant })
}

/** Appui sur une case, ou fin d'un glissé. */
export function toucher(vise: Case | null): void {
  const { outil, derniere, dir } = c()
  useChantier.setState({ derniere: null })
  if (!outil || !vise) return
  if (outil === 'tapis') {
    if (!derniere) poserUnTapis(vise, dir)
    return
  }
  if (outil === 'demolir') {
    m().agir(p => demolir(p.etat, p.local, ...vise))
    return
  }
  const place = apercu(vise)
  if (m().agir(p => poserMachine(p.etat, p.local, outil, ...coin(outil, vise)))) return
  if (place && !place.possible && m().partie.etat.argent < MACHINES[outil].prix) m().annoncer('Pas assez d’argent.')
}
