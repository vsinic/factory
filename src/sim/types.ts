// Tous les types du jeu. Les montants sont en CENTIMES (entiers) : 250 = 2,50 €.
export type Parfum = 'vanille' | 'fraise' | 'chocolat' | 'citron' | 'caramel' | 'pistache'
export type Lieu = 'plage' | 'lac' | 'marche' | 'boutique'
export type Meteo = 'canicule' | 'soleil' | 'nuageux' | 'orage'
export type Phase = 'matin' | 'journee' | 'soir' | 'hiver'

export type IdAmelioration =
  | 'cuilleres' | 'glaciere' | 'isolation' | 'enseigne' | 'parasols' | 'comptoir' | 'citron' | 'caramel' | 'pistache' | 'chantilly' | 'coulis' | 'cornets'
export type IdSalarie = 'leo' | 'kevin' | 'sam' | 'gerard' | 'maite' | 'ines'
export type IdEvenement = 'vagues' | 'car' | 'fetelac' | 'brocante' | 'concurrent' | 'guepes' | 'journaliste' | 'promo'

export interface Client {
  boules: number
  parfum: Parfum
  attente: number
  id?: number // unique dans la journée : la vue 3D suit chaque client
  extra?: number // suppléments choisis, en centimes
  goute?: boolean // on lui a déjà offert une cuillère à goûter
}

export type TypeObjectif = 'servir' | 'recette' | 'parfum' | 'perdus'
export interface Objectif { type: TypeObjectif; cible: number; parfum: Parfum | null; prime: number; reussi: boolean }

export interface Journee {
  minute: number // 0 = 9 h 00, 600 = 19 h 00
  file: Client[]
  service: number // minutes restantes pour servir file[0] ; 0 = personne en cours
  clientsServis: number
  clientsPerdus: number
  boulesVendues: number
  recette: number
  prochain?: number // identifiant du prochain client
  vendues?: Partial<Record<Parfum, number>>
  coupDeFeu?: number // minutes restantes ; absent = pas encore utilisé aujourd'hui
}

/** La camionnette, une fois le local acheté. `lieu` null : elle reste au garage. */
export interface Tournee { lieu: Lieu | null; journee: Journee | null }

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
  ameliorations: Partial<Record<IdAmelioration, number>> // niveau acheté
  investi: number // dépensé en améliorations cet été : ne fait pas baisser les étoiles
  equipe: IdSalarie[]
  evenement: IdEvenement | null
  evenementDemain: IdEvenement | null
  objectif: Objectif | null
  tournee: Tournee
  objectifsReussis: number
  repere: { servis: number; recette: number; boules: number } // dernière journée, ramenée au beau temps
}

export type Dir = 'N' | 'E' | 'S' | 'O'
export type TypeMachine = 'lait' | 'sucre' | 'arome' | 'pasteurisateur' | 'cuve' | 'turbine' | 'froid' | 'vitrine'
/** Ce qui circule sur les tapis. */
export type Stade = 'lait' | 'sucre' | 'arome' | 'mix' | 'mur' | 'glace' | 'bac'

export interface Lot { stade: Stade; parfum: Parfum; age: number }

export interface Machine {
  id: number
  type: TypeMachine
  x: number // colonne de la case en haut à gauche
  y: number // ligne de la case en haut à gauche
  entrees: Partial<Record<Stade, number>> // ingrédients en attente
  aromes: Parfum[] // parfums des ingrédients en attente (turbine, cellule de froid)
  reste: number // minutes de travail restantes ; 0 = ne travaille pas
  enCours: Lot | null
  sortie: Lot[] // produits finis qui attendent un tapis libre
  recette: Parfum // utilisé seulement par l'arrivage d'arômes
  rendement: number // part du temps passée à travailler, 0 à 1 (moyenne glissante)
  alerte: boolean // « la machine fait un bruit » : panne demain si pas d'entretien
  panne: number // minutes de panne restantes
}

/** Répartiteur : une entrée, ses sorties servies à tour de rôle. Fusion : ses entrées passent à tour de rôle. */
export type Sorte = 'repartiteur' | 'fusion'
export interface Tapis { x: number; y: number; dir: Dir; lot: Lot | null; sorte?: Sorte; tour?: number }

/** Ce qui a été mis en réserve, à reposer gratuitement. */
export type Piece = TypeMachine | 'tapis' | Sorte
export type Reserve = Partial<Record<Piece, number>>
export interface Local { version: 2; machines: Machine[]; tapis: Tapis[]; prochainId: number; reserve?: Reserve }
