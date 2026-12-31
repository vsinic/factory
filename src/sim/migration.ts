// Un local d'une version précédente (grille et tapis) devient des briques. Les machines sont gardées,
// les tapis achetés sont remboursés.
import { ajouter, installerLigneDeDepart } from './briques'
import { LOCAL, MACHINES } from './donnees'
import { nouveauLocal } from './local'
import type { Partie } from './partie'
import type { TypeMachine } from './types'

interface Ancien {
  version?: number
  machines?: { type: TypeMachine; recette?: Partie['local']['machines'][number]['recette'] }[]
  tapis?: { sorte?: string }[]
  reserve?: Partial<Record<string, number>>
}

export function completerLocal(p: Partie): void {
  const ancien = p.local as unknown as Ancien
  if (ancien.version === 3) return
  const local = nouveauLocal()
  p.local = local
  if (p.etat.chapitre !== 2) return
  const machines = ancien.machines ?? []
  if (ancien.version !== 2) { // tout premier labo : pas d'arrivages, on repart de la ligne offerte
    const offert = (['pasteurisateur', 'cuve', 'turbine', 'froid', 'vitrine'] as const).reduce((s, t) => s + MACHINES[t].prix, 0) + 4000
    p.etat.argent += Math.max(0, machines.reduce((s, m) => s + MACHINES[m.type].prix, 0) + (ancien.tapis?.length ?? 0) * 1000 - offert)
    installerLigneDeDepart(local)
    return
  }
  const tapis = ancien.tapis ?? []
  const speciaux = tapis.filter(t => t.sorte).length
  p.etat.argent += Math.max(0, tapis.length - speciaux - 15) * 1000 + speciaux * 3000 // 15 tapis étaient offerts
  for (const type of Object.keys(MACHINES) as TypeMachine[]) {
    local.reserve[type] = (ancien.reserve?.[type] ?? 0) + machines.filter(m => m.type === type).length
    for (let i = 0; i < LOCAL.maxParType && local.reserve[type]! > (ancien.reserve?.[type] ?? 0); i++) ajouter(p.etat, local, type)
  }
  for (const m of local.machines.filter(x => x.type === 'arome')) m.recette = machines.find(a => a.type === 'arome')?.recette ?? 'vanille'
}
