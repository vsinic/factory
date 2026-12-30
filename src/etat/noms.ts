import type { Lieu, Meteo, TypeMachine } from '../sim/types'

export const NOM_MACHINE: Record<TypeMachine, string> = {
  pasteurisateur: 'Pasteurisateur',
  cuve: 'Cuve',
  turbine: 'Turbine',
  froid: 'Cellule de froid',
  vitrine: 'Vitrine',
}
export const NOM_METEO: Record<Meteo, string> = {
  canicule: 'Canicule', soleil: 'Soleil', nuageux: 'Nuageux', orage: 'Orage',
}
export const NOM_LIEU: Record<Lieu, string> = { plage: 'Plage', lac: 'Lac', marche: 'Marché', boutique: 'Boutique' }
