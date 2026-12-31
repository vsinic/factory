import { NOM_PRODUIT } from '../etat/noms'
import { MACHINES } from '../sim/donnees'
import { debits } from '../sim/analyse'
import { duree, quantite } from '../sim/local'
import type { Etat, Stade, TypeMachine } from '../sim/types'

export const nombre = (n: number) => n.toLocaleString('fr-FR', { maximumFractionDigits: 2 })

/** « 2 lait + 1 sucre → 2 mix en 2 min » */
export function recette(e: Etat, type: TypeMachine): string {
  const { entrees, produit } = MACHINES[type]
  const gauche = (Object.entries(entrees) as [Stade, number][]).map(([s, n]) => `${n} ${NOM_PRODUIT[s]}`).join(' + ')
  if (!produit) return `${gauche} → 1 boule en stock`
  return `${gauche && `${gauche} `}→ ${quantite(e, type)} ${NOM_PRODUIT[produit]} en ${duree(e, type)} min`
}

/** Débits d'UNE machine qui ne s'arrête pas. */
export function cadences(e: Etat, type: TypeMachine): { entre: string; sort: string } {
  const { produit } = MACHINES[type]
  const d = debits(e, type)
  return {
    entre: !produit ? '' : d.entrees.map(([s, n]) => `${nombre(n)} ${NOM_PRODUIT[s]}/min`).join(', '),
    sort: produit ? `${nombre(d.sortie)} ${NOM_PRODUIT[produit]}/min` : '',
  }
}
