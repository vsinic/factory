// Compare la partie avant et après un changement, pour prévenir le joueur.
import { PARFUMS } from '../sim/donnees'
import type { Partie } from '../sim/partie'
import type { Parfum, Phase, TypeMachine } from '../sim/types'
import { NOM_MACHINE } from './noms'

export interface Apercu {
  phase: Phase
  argent: number
  stock: Partial<Record<Parfum, number>>
  alertes: { id: number; type: TypeMachine }[]
  fondus: number
}

export function apercevoir({ etat, local }: Partie): Apercu {
  return {
    phase: etat.phase,
    argent: etat.argent,
    stock: { ...etat.stock },
    alertes: local.machines.filter(m => m.alerte).map(m => ({ id: m.id, type: m.type })),
    fondus: local.lotsFondus,
  }
}

export function detecter(avant: Apercu, apres: Apercu): string[] {
  const textes: string[] = []
  if (avant.phase === 'journee') {
    for (const p of PARFUMS) if ((avant.stock[p] ?? 0) > 0 && apres.stock[p] === 0) textes.push(`Plus de ${p} !`)
  }
  // Entre deux jours, seule l'aide de Mamie Jeanne fait monter l'argent.
  if (avant.phase !== 'matin' && apres.phase === 'matin' && apres.argent > avant.argent) {
    textes.push('Mamie Jeanne te prête 50 €.')
  }
  for (const a of apres.alertes) {
    if (!avant.alertes.some(b => b.id === a.id)) textes.push(`${NOM_MACHINE[a.type]} : un bruit bizarre…`)
  }
  if (apres.fondus > avant.fondus) textes.push('Un lot a fondu !')
  return textes
}
