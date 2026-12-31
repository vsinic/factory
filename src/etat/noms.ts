import type { Lieu, Meteo, Sorte, Stade, TypeMachine } from '../sim/types'

export const NOM_MACHINE: Record<TypeMachine, string> = {
  lait: 'Arrivage de lait',
  sucre: 'Arrivage de sucre',
  arome: 'Arrivage d’arômes',
  pasteurisateur: 'Pasteurisateur',
  cuve: 'Cuve',
  turbine: 'Turbine',
  froid: 'Cellule de froid',
  vitrine: 'Vitrine',
}
export const NOM_PRODUIT: Record<Stade, string> = {
  lait: 'lait', sucre: 'sucre', arome: 'arôme', mix: 'mix', mur: 'mix mûr', glace: 'glace molle', bac: 'glace dure',
}
export const NOM_SORTE: Record<Sorte, string> = { repartiteur: 'Répartiteur', fusion: 'Fusion' }
export const NOM_METEO: Record<Meteo, string> = {
  canicule: 'Canicule', soleil: 'Soleil', nuageux: 'Nuageux', orage: 'Orage',
}
export const NOM_LIEU: Record<Lieu, string> = { plage: 'Plage', lac: 'Lac', marche: 'Marché', boutique: 'Boutique' }
