// Menu debug : met la vraie partie de côté sur cet appareil avant d'en essayer une autre.
import type { Etape } from '../sim/etapes'
import type { Partie } from '../sim/partie'
import { graineAleatoire, useMagasin } from './magasin'
import { lireJson, type Stockage } from './sauvegarde'

const CLE = 'glacier.debug.v1'
const defaut = (): Stockage | null => {
  try { return globalThis.localStorage ?? null } catch { return null }
}

const deCote = (s: Stockage | null) => lireJson(CLE, s) as Partie | null
export const partieDeCote = (s = defaut()): boolean => deCote(s) !== null

/** Rend false, sans rien changer, si la vraie partie n'a pas pu être mise de côté. */
export function allerA(etape: Etape, s = defaut()): boolean {
  if (!partieDeCote(s)) {
    try { s?.setItem(CLE, JSON.stringify(useMagasin.getState().partie)) } catch { return false }
    if (!partieDeCote(s)) return false
  }
  return charger(etape.creer(graineAleatoire()))
}

export function retrouver(s = defaut()): boolean {
  const p = deCote(s)
  if (!p) return false
  charger(p)
  try { s?.setItem(CLE, 'null') } catch { /* elle restera de côté : sans conséquence */ }
  return true
}

function charger(p: Partie): boolean {
  const m = useMagasin.getState()
  m.remplacer(p)
  return m.agir(() => true) // compte comme un changement : enregistré ici et sur le serveur
}

export const donner = (argent: number, etoiles: number) => useMagasin.getState().agir(({ etat }) => {
  etat.argent += argent
  etat.investi -= argent // ne fausse pas les étoiles de fin d'été
  etat.etoiles += etoiles
})
