// Tous les nombres du jeu. Pour équilibrer, on change CE fichier et rien d'autre.
import type { Lieu, Meteo, Parfum, TypeMachine } from './types'

export const PARFUMS: Parfum[] = ['vanille', 'fraise', 'chocolat']

export const REGLES = {
  joursParEte: 12,
  minutesParJour: 600,
  argentDepart: 12000,
  prixDepart: 250,
  prixMin: 150,
  prixMax: 400,
  pasPrix: 10,
  boulesParBac: 40,
  prixBac: 1800,
  capaciteStock: { 1: 240, 2: 400 },
  fileMax: 6,
  dureeService: 3,
  patience: 15,
  perteNuit: 0.1,
  aideMamie: 5000,
  reparationCamion: 5000,
  retardPanneCamion: 120,
  chancePanneCamion: 0.05,
  chanceCommande: 0.08,
  prixLocal: 300000,
} as const

// Clients attendus PAR HEURE, de 9 h à 18 h (10 valeurs).
export const AFFLUENCE: Record<Lieu, number[]> = {
  plage: [4, 8, 14, 10, 8, 16, 22, 24, 18, 10],
  lac: [3, 6, 9, 8, 8, 12, 14, 14, 12, 8],
  marche: [18, 24, 26, 20, 0, 0, 0, 0, 0, 0],
  boutique: [6, 10, 14, 14, 10, 14, 20, 22, 18, 14],
}

export const LOYER: Record<Lieu, number> = { plage: 1500, lac: 800, marche: 2000, boutique: 4000 }

export const METEO: Record<Meteo, { facteur: number; chance: number; temperature: number }> = {
  canicule: { facteur: 1.5, chance: 0.15, temperature: 34 },
  soleil: { facteur: 1.0, chance: 0.55, temperature: 27 },
  nuageux: { facteur: 0.7, chance: 0.2, temperature: 22 },
  orage: { facteur: 0.3, chance: 0.1, temperature: 19 },
}

export const MACHINES: Record<TypeMachine, { l: number; h: number; duree: number; prix: number }> = {
  pasteurisateur: { l: 2, h: 2, duree: 30, prix: 150000 },
  cuve: { l: 2, h: 2, duree: 60, prix: 100000 },
  turbine: { l: 2, h: 1, duree: 20, prix: 200000 },
  froid: { l: 2, h: 1, duree: 30, prix: 150000 },
  vitrine: { l: 3, h: 1, duree: 0, prix: 80000 },
}

export const LOCAL = {
  largeur: 12,
  hauteur: 10,
  boulesParLot: 20,
  minutesParCase: 2,
  fraicheur: { canicule: 20, soleil: 30, nuageux: 35, orage: 35 } as Record<Meteo, number>,
  coutRecette: { vanille: 640, fraise: 740, chocolat: 540 } as Record<Parfum, number>,
  prixTapis: 1000,
  chanceAlerte: 0.05,
  dureePanne: 180,
  prixEntretien: 3000,
}

export interface Competence { id: string; nom: string; cout: number; requiert: string | null; effet: string }
export const COMPETENCES: Competence[] = [
  { id: 'labo1', nom: 'Turbine nerveuse', cout: 2, requiert: null, effet: 'Turbine : 15 min au lieu de 20' },
  { id: 'labo2', nom: 'Cuve isolée', cout: 3, requiert: 'labo1', effet: 'Cuve : 45 min au lieu de 60' },
  { id: 'labo3', nom: 'Tapis motorisés', cout: 4, requiert: 'labo2', effet: 'Tapis : 1 case par minute' },
  { id: 'vente1', nom: 'Coup de cuillère', cout: 2, requiert: null, effet: 'Service : 2 min au lieu de 3' },
  { id: 'vente2', nom: 'Grand auvent', cout: 3, requiert: 'vente1', effet: 'File : 9 clients au lieu de 6' },
  { id: 'vente3', nom: 'Banc à l’ombre', cout: 4, requiert: 'vente2', effet: 'Patience : 25 min au lieu de 15' },
  { id: 'carnet1', nom: 'Page des fraises', cout: 2, requiert: null, effet: 'Fraise maison' },
  { id: 'carnet2', nom: 'Page du cacao', cout: 3, requiert: 'carnet1', effet: 'Chocolat maison' },
  { id: 'carnet3', nom: 'La recette secrète', cout: 5, requiert: 'carnet2', effet: 'Les clients acceptent 0,50 € de plus' },
]
