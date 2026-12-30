// Tous les types du jeu. Les montants sont en CENTIMES (entiers) : 250 = 2,50 €.
export type Parfum = 'vanille' | 'fraise' | 'chocolat'
export type Lieu = 'plage' | 'lac' | 'marche' | 'boutique'
export type Meteo = 'canicule' | 'soleil' | 'nuageux' | 'orage'
export type Phase = 'matin' | 'journee' | 'soir' | 'hiver'

export interface Client { boules: number; parfum: Parfum; attente: number }

export interface Journee {
  minute: number // 0 = 9 h 00, 600 = 19 h 00
  file: Client[]
  service: number // minutes restantes pour servir file[0] ; 0 = personne en cours
  clientsServis: number
  clientsPerdus: number
  boulesVendues: number
  recette: number
}

export interface Commande { parfum: Parfum; boules: number; prixTotal: number }

export interface Etat {
  version: 1
  rng: number // état du générateur aléatoire
  ete: number // 1, 2, 3…
  jour: number // 1 à 12
  phase: Phase
  chapitre: 1 | 2 // 1 = camionnette, 2 = petit local
  argent: number
  argentDebutEte: number
  reputation: number // 0 à 100
  etoiles: number
  competences: string[]
  stock: Record<Parfum, number> // en boules
  prix: number // prix d'une boule
  lieu: Lieu
  meteo: Meteo
  meteoDemain: Meteo
  panneCamion: boolean
  commande: Commande | null
  journee: Journee | null
}

export type Dir = 'N' | 'E' | 'S' | 'O'
export type TypeMachine = 'pasteurisateur' | 'cuve' | 'turbine' | 'froid' | 'vitrine'
export type Stade = 'mix' | 'mur' | 'molle' | 'bac'

export interface Lot { stade: Stade; parfum: Parfum; fraicheur: number; age: number }

export interface Machine {
  id: number
  type: TypeMachine
  x: number // colonne de la case en haut à gauche
  y: number // ligne de la case en haut à gauche
  reste: number // minutes de travail restantes ; 0 = ne travaille pas
  enCours: Lot | null
  sortie: Lot | null // produit fini qui attend un tapis libre
  recette: Parfum // utilisé seulement par le pasteurisateur
  alerte: boolean // « la machine fait un bruit » : panne demain si pas d'entretien
  panne: number // minutes de panne restantes
}

export interface Tapis { x: number; y: number; dir: Dir; lot: Lot | null }

export interface Local { machines: Machine[]; tapis: Tapis[]; prochainId: number; lotsFondus: number }
