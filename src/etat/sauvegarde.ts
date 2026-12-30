import type { Partie } from '../sim/partie'
import type { Suivi } from './serveur'

export type Stockage = Pick<Storage, 'getItem' | 'setItem'>
const CLE = 'glacier.sauvegarde.v1'
const CLE_SYNCHRO = 'glacier.sync.v1'

const navigateur = (): Stockage | null => {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null // stockage interdit par le navigateur
  }
}

export function lireJson(cle: string, stockage: Stockage | null): unknown {
  try {
    return JSON.parse(stockage?.getItem(cle) ?? 'null')
  } catch {
    return null
  }
}

function ecrireJson(cle: string, valeur: unknown, stockage: Stockage | null): void {
  try {
    stockage?.setItem(cle, JSON.stringify(valeur))
  } catch {
    // navigation privée ou stockage plein : le jeu continue sans sauvegarde locale
  }
}

export const ecrire = (partie: Partie, stockage = navigateur()) => ecrireJson(CLE, partie, stockage)

export function lire(stockage = navigateur()): Partie | null {
  const p = lireJson(CLE, stockage) as Partial<Partie> | null
  return p?.etat?.version === 1 && p.local ? (p as Partie) : null
}

export const ecrireSuivi = (suivi: Suivi, stockage = navigateur()) => ecrireJson(CLE_SYNCHRO, suivi, stockage)

export function lireSuivi(stockage = navigateur()): Suivi {
  const s = lireJson(CLE_SYNCHRO, stockage) as Partial<Suivi> | null
  return { revision: Number(s?.revision) || 0, modifie: s?.modifie === true }
}
