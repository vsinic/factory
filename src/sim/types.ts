// Tous les types du jeu. Les montants sont en CENTIMES (entiers) : 250 = 2,50 €.
export type Parfum = 'vanille' | 'fraise' | 'chocolat' | 'citron' | 'caramel' | 'pistache'
export type Lieu = 'plage' | 'lac' | 'marche' | 'boutique'
export type Meteo = 'canicule' | 'soleil' | 'nuageux' | 'orage'
export type Phase = 'matin' | 'journee' | 'soir' | 'hiver'

export type IdAmelioration =
  | 'cuilleres' | 'glaciere' | 'isolation' | 'enseigne' | 'parasols' | 'comptoir' | 'citron' | 'caramel' | 'pistache' | 'chantilly' | 'coulis' | 'cornets' | 'pourboires' | 'fournisseur' | 'melangeur' | 'refroidisseur' | 'entretien' | 'agrandissement'
export type IdSalarie = 'leo' | 'kevin' | 'sam' | 'gerard' | 'maite' | 'ines'
export type IdEvenement = 'vagues' | 'car' | 'fetelac' | 'brocante' | 'concurrent' | 'guepes' | 'journaliste' | 'promo'
  | 'musique' | 'juillet' | 'aout' | 'influenceur' | 'troisboules' | 'courses'
  | 'tiktok_fraise' | 'tiktok_chocolat' | 'tiktok_citron' | 'tiktok_caramel' | 'tiktok_pistache'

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

export type IdPoint = 'camion2' | 'camion3' | 'camion4' | 'mail' | 'hossegor' | 'biarritz'
/** Un point de vente acheté en plus. */
export interface Point { id: IdPoint; lieu: Lieu | null; journee: Journee | null }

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
  parfumsCoupes: Parfum[] // retirés de la carte par le joueur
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
  points: Point[] // camionnettes et boutiques achetées en plus
  objectifsReussis: number
  repere: { servis: number; recette: number; boules: number } // dernière journée, ramenée au beau temps
}

export type TypeMachine = 'lait' | 'sucre' | 'arome' | 'pasteurisateur' | 'cuve' | 'turbine' | 'froid' | 'vitrine' | 'regulateur'
/** Ce qui passe d'une brique à la suivante. */
export type Stade = 'lait' | 'sucre' | 'arome' | 'mix' | 'mur' | 'glace' | 'bac'

/** Une brique du labo. */
export interface Machine {
  id: number
  type: TypeMachine
  x: number // place dans la vue 3D, calculée par `disposer`
  y: number
  reste: number // minutes de travail restantes ; 0 = ne travaille pas
  enCours: Parfum | null // parfum de ce qui est en fabrication
  sortie: Parfum[] // produits finis qui attendent de la place
  recette: Parfum // utilisé seulement par l'arrivage d'arômes
  rendement: number // part du temps passée à travailler, 0 à 1 (moyenne glissante)
  alerte: boolean // « la machine fait un bruit » : panne demain si pas d'entretien
  panne: number // minutes de panne restantes
}

/** Ce qui a été rangé, à remettre gratuitement. */
export type Reserve = Partial<Record<TypeMachine, number>>

export interface Local {
  version: 3
  machines: Machine[]
  prochainId: number
  reserve: Reserve
  limites?: Partial<Record<Parfum, number>> // maximum de boules par parfum, lu par le régulateur
  tampons: Partial<Record<Stade, Parfum[]>> // produits en attente entre deux étages (leur parfum)
}
