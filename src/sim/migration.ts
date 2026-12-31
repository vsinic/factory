// Un local d'avant la version 2 du labo (sans arrivages) : on remet la ligne offerte et on rembourse le reste.
import { LOCAL, MACHINES } from './donnees'
import { nouveauLocal } from './local'
import { installerLigneDeDepart } from './depart'
import type { Partie } from './partie'

const OFFERTES = ['pasteurisateur', 'cuve', 'turbine', 'froid', 'vitrine'] as const

export function completerLocal(p: Partie): void {
  const ancien = p.local as { version?: number; machines?: { type: keyof typeof MACHINES }[]; tapis?: unknown[] }
  if (ancien.version === 2) return
  p.local = nouveauLocal()
  if (p.etat.chapitre !== 2) return
  const paye = (ancien.machines ?? []).reduce((s, m) => s + MACHINES[m.type].prix, 0) + (ancien.tapis?.length ?? 0) * LOCAL.prixTapis
  const offert = OFFERTES.reduce((s, t) => s + MACHINES[t].prix, 0) + 4 * LOCAL.prixTapis
  p.etat.argent += Math.max(0, paye - offert)
  installerLigneDeDepart(p.etat, p.local)
}
