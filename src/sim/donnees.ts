// Tous les nombres du jeu. Pour équilibrer, on change CE fichier et rien d'autre.
import type { IdAmelioration, IdEvenement, IdPoint, IdSalarie, Lieu, Meteo, Parfum, Stade, TypeMachine } from './types'

export const PARFUMS: Parfum[] = ['vanille', 'fraise', 'chocolat', 'citron', 'caramel', 'pistache']

/** Prix d'un bac chez le grossiste. */
export const PRIX_BAC: Record<Parfum, number> = { vanille: 1500, chocolat: 1800, fraise: 2100, citron: 1900, caramel: 2300, pistache: 2900 }

export const REGLES = {
  joursParEte: 12,
  minutesParJour: 600,
  argentDepart: 12000,
  prixDepart: 250,
  prixMin: 150,
  prixMax: 400,
  pasPrix: 10,
  boulesParBac: 40,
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
  salaireConducteur: 3000,
  dureeCoupDeFeu: 60,
  objectifsParEtoile: 2,
  chanceEvenement: 0.55,
} as const

// Clients attendus PAR HEURE, de 9 h à 18 h (10 valeurs).
export const AFFLUENCE: Record<Lieu, number[]> = {
  plage: [8, 12, 16, 14, 12, 16, 22, 24, 18, 10],
  lac: [6, 8, 11, 10, 10, 14, 16, 16, 13, 9],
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

/** `duree` : minutes par cycle. `entrees` → `quantite` × `produit`. */
export interface ModeleMachine {
  l: number; h: number; duree: number; prix: number
  entrees: Partial<Record<Stade, number>>; produit: Stade | null; quantite: number
}
export const MACHINES: Record<TypeMachine, ModeleMachine> = {
  lait: { l: 1, h: 1, duree: 1, prix: 30000, entrees: {}, produit: 'lait', quantite: 1 },
  sucre: { l: 1, h: 1, duree: 2, prix: 20000, entrees: {}, produit: 'sucre', quantite: 1 },
  arome: { l: 1, h: 1, duree: 2, prix: 30000, entrees: {}, produit: 'arome', quantite: 1 },
  pasteurisateur: { l: 2, h: 2, duree: 2, prix: 150000, entrees: { lait: 2, sucre: 1 }, produit: 'mix', quantite: 2 },
  cuve: { l: 2, h: 2, duree: 3, prix: 100000, entrees: { mix: 1 }, produit: 'mur', quantite: 1 },
  turbine: { l: 2, h: 1, duree: 4, prix: 200000, entrees: { mur: 2, arome: 1 }, produit: 'glace', quantite: 2 },
  froid: { l: 2, h: 1, duree: 2, prix: 150000, entrees: { glace: 1 }, produit: 'bac', quantite: 1 },
  vitrine: { l: 3, h: 1, duree: 0, prix: 80000, entrees: { bac: 1 }, produit: null, quantite: 0 },
  regulateur: { l: 1, h: 1, duree: 0, prix: 40000, entrees: {}, produit: null, quantite: 0 },
}

/** Combien d'unités de chaque produit il faut pour une boule. */
export const PAR_BOULE: Record<Stade, number> = { lait: 1, sucre: 0.5, arome: 0.5, mix: 1, mur: 1, glace: 1, bac: 1 }

export const LOCAL = {
  prixLait: 8,
  prixSucre: 6,
  prixArome: { vanille: 42, fraise: 62, chocolat: 22, citron: 26, caramel: 46, pistache: 86 } as Record<Parfum, number>,
  largeur: 12,
  hauteur: 10,
  maxParType: 4,
  chanceAlerte: 0.05,
  dureePanne: 180,
  prixEntretien: 3000,
}

export interface Competence { id: string; nom: string; cout: number; requiert: string | null; effet: string }
export const COMPETENCES: Competence[] = [
  { id: 'labo1', nom: 'Turbine nerveuse', cout: 2, requiert: null, effet: 'Turbine : 3 min par cycle au lieu de 4' },
  { id: 'labo2', nom: 'Cuve isolée', cout: 3, requiert: 'labo1', effet: 'Cuve : 2 min par cycle au lieu de 3' },
  { id: 'labo3', nom: 'Fournisseur du coin', cout: 4, requiert: 'labo2', effet: 'Arômes 25 % moins chers' },
  { id: 'labo4', nom: 'Turbine généreuse', cout: 4, requiert: 'labo3', effet: 'Turbine : 3 glaces au lieu de 2' },
  { id: 'vente1', nom: 'Coup de cuillère', cout: 2, requiert: null, effet: 'Service : 2 min au lieu de 3' },
  { id: 'vente2', nom: 'Grand auvent', cout: 3, requiert: 'vente1', effet: 'File : 9 clients au lieu de 6' },
  { id: 'vente3', nom: 'Banc à l’ombre', cout: 4, requiert: 'vente2', effet: 'Patience : 25 min au lieu de 15' },
  { id: 'vente4', nom: 'Bouche à oreille', cout: 4, requiert: 'vente3', effet: '15 % de clients en plus' },
  { id: 'carnet1', nom: 'Page des fraises', cout: 2, requiert: null, effet: 'Fraise maison' },
  { id: 'carnet2', nom: 'Page du cacao', cout: 3, requiert: 'carnet1', effet: 'Chocolat maison' },
  { id: 'carnet3', nom: 'La recette secrète', cout: 5, requiert: 'carnet2', effet: 'Les clients acceptent 0,50 € de plus' },
  { id: 'carnet4', nom: 'Boules du chef', cout: 4, requiert: 'carnet3', effet: '+0,30 € par boule vendue' },
]

/** Ce qu'une boule de ces parfums rapporte en plus du prix affiché. */
export const SUPPLEMENT_PARFUM: Partial<Record<Parfum, number>> = { citron: 20, caramel: 40, pistache: 60 }

/** Achetables avec de l'argent, à tout moment. Un prix par niveau. */
export interface Amelioration { id: IdAmelioration; groupe: 'stand' | 'carte' | 'labo'; nom: string; effet: string; prix: number[] }
export const AMELIORATIONS: Amelioration[] = [
  { id: 'comptoir', groupe: 'stand', nom: 'Comptoir plus long', effet: '2 clients de plus dans la file', prix: [6000, 20000] },
  { id: 'parasols', groupe: 'stand', nom: 'Parasols et bancs', effet: 'Les clients patientent 5 min de plus', prix: [7000, 18000] },
  { id: 'cuilleres', groupe: 'stand', nom: 'Cuillères chauffantes', effet: 'Service 1 min plus rapide', prix: [30000] },
  { id: 'enseigne', groupe: 'stand', nom: 'Belle enseigne', effet: '10 % de clients en plus', prix: [12000, 35000, 80000] },
  { id: 'glaciere', groupe: 'stand', nom: 'Grande glacière', effet: '80 boules de stock en plus', prix: [8000, 20000, 45000] },
  { id: 'isolation', groupe: 'stand', nom: 'Glacière isolée', effet: 'Moitié moins de fonte la nuit, puis zéro', prix: [9000, 22000] },
  { id: 'citron', groupe: 'carte', nom: 'Citron', effet: 'Nouveau parfum, +0,20 € la boule, 5 % de clients en plus', prix: [10000] },
  { id: 'caramel', groupe: 'carte', nom: 'Caramel au beurre salé', effet: 'Nouveau parfum, +0,40 € la boule, 5 % de clients en plus', prix: [25000] },
  { id: 'pistache', groupe: 'carte', nom: 'Pistache', effet: 'Nouveau parfum, +0,60 € la boule, 5 % de clients en plus', prix: [50000] },
  { id: 'pourboires', groupe: 'stand', nom: 'Bocal à pourboires', effet: '+0,10 € par boule', prix: [15000, 40000] },
  { id: 'fournisseur', groupe: 'labo', nom: 'Fournisseur du village', effet: 'Lait et sucre 25 % moins chers par niveau', prix: [15000, 40000] },
  { id: 'melangeur', groupe: 'labo', nom: 'Mélangeur rapide', effet: 'Pasteurisateur : 1 min au lieu de 2', prix: [60000] },
  { id: 'refroidisseur', groupe: 'labo', nom: 'Grand froid', effet: 'Froid : 1 min au lieu de 2', prix: [50000] },
  { id: 'agrandissement', groupe: 'labo', nom: 'Agrandir le labo', effet: '4 briques de plus par famille et 800 boules de stock en plus', prix: [500000, 1500000] },
  { id: 'entretien', groupe: 'labo', nom: 'Contrat d’entretien', effet: 'Plus aucune machine en panne', prix: [35000] },
  { id: 'chantilly', groupe: 'carte', nom: 'Chantilly', effet: 'Un client sur trois en prend, +0,60 €', prix: [15000] },
  { id: 'coulis', groupe: 'carte', nom: 'Coulis de fruits', effet: 'Un client sur trois en prend, +0,50 €', prix: [22000] },
  { id: 'cornets', groupe: 'carte', nom: 'Cornets croustillants', effet: 'Un client sur trois en prend, +0,80 €', prix: [40000] },
]
export const SUPPLEMENTS: [IdAmelioration, number][] = [['chantilly', 60], ['coulis', 50], ['cornets', 80]]
export const CHANCE_SUPPLEMENT = 0.33

/** `des` : premier jour où il ou elle propose ses services (au 1er été). `chapitre` : à partir de quel lieu. */
export interface Salarie { id: IdSalarie; nom: string; metier: string; qualite: string; defaut: string; salaire: number; des: number; chapitre: 1 | 2 }
export const SALARIES: Salarie[] = [
  { id: 'kevin', nom: 'Kevin', metier: 'neveu du maire', qualite: 'Loyer à moitié prix', defaut: 'Casse un cornet sur vingt, oublie le frigo', salaire: 1000, des: 2, chapitre: 1 },
  { id: 'leo', nom: 'Léo', metier: 'saisonnier surfeur', qualite: '20 % de clients en plus', defaut: 'Absent quand les vagues sont belles', salaire: 2500, des: 2, chapitre: 1 },
  { id: 'gerard', nom: 'Gérard', metier: 'bricoleur retraité', qualite: 'Plus aucune panne, clients amusés : +5 min de patience', defaut: 'Bavard : 5 % de clients en moins', salaire: 2000, des: 4, chapitre: 1 },
  { id: 'sam', nom: 'Sam', metier: 'mains d’or', qualite: 'Service 1 min plus rapide', defaut: 'Boules énormes : une de plus pour deux clients', salaire: 4000, des: 6, chapitre: 1 },
  { id: 'maite', nom: 'Maïté', metier: 'ancienne pâtissière', qualite: '+0,40 € par boule', defaut: 'Service 1 min plus lent', salaire: 4500, des: 1, chapitre: 2 },
  { id: 'ines', nom: 'Inès', metier: 'étudiante en agro', qualite: 'Rien ne fond la nuit', defaut: 'Reprend ses cours après le 8e jour', salaire: 1500, des: 1, chapitre: 2 },
]
export const PLACES_EQUIPE = { 1: 1, 2: 3 } as const

/** Annoncés la veille. `lieux` : multiplie les clients. `heures` : seulement entre ces minutes. */
export interface Evenement {
  parfum?: Parfum // tendance : ce que les clients réclament
  jour?: number // rendez-vous à date fixe, jamais tiré au sort
  id: IdEvenement; nom: string; texte: string; lieux: Partial<Record<Lieu, number>>; heures?: [number, number]; chapitres: (1 | 2)[]
}
const tendance = (id: IdEvenement, parfum: Parfum, nom: string): Evenement => ({
  id, parfum, nom, texte: 'La plupart des clients le réclament, et il vient plus de monde.',
  lieux: { plage: 1.25, lac: 1.25, marche: 1.25, boutique: 1.25 }, chapitres: [1, 2],
})

export const EVENEMENTS: Evenement[] = [
  { id: 'vagues', nom: 'Belles vagues', texte: 'Les surfeurs débarquent : 40 % de clients en plus à la plage.', lieux: { plage: 1.4, boutique: 1.15 }, chapitres: [1, 2] },
  { id: 'car', nom: 'Un car de touristes', texte: 'Deux fois plus de monde entre 11 h et 13 h à la plage.', lieux: { plage: 2, boutique: 2 }, heures: [120, 240], chapitres: [1, 2] },
  { id: 'fetelac', nom: 'Fête au lac', texte: 'Musique et baignade : deux fois et demie plus de clients au lac.', lieux: { lac: 2.5 }, chapitres: [1, 2] },
  { id: 'brocante', nom: 'Grande brocante', texte: 'Moitié plus de clients au marché.', lieux: { marche: 1.5 }, chapitres: [1, 2] },
  { id: 'concurrent', nom: 'Un concurrent à la plage', texte: 'Un autre glacier s’installe à la plage : moitié moins de clients là-bas.', lieux: { plage: 0.5 }, chapitres: [1, 2] },
  { id: 'guepes', nom: 'Invasion de guêpes', texte: 'Les clients patientent 5 minutes de moins.', lieux: {}, chapitres: [1, 2] },
  { id: 'journaliste', nom: 'Une journaliste goûte', texte: 'Ta réputation bouge deux fois plus vite, en bien comme en mal.', lieux: {}, chapitres: [1, 2] },
  { id: 'promo', nom: 'Promotion chez le grossiste', texte: 'Tous les bacs sont un tiers moins chers.', lieux: {}, chapitres: [1, 2] },
  { id: 'influenceur', nom: 'Un influenceur au lac', texte: 'Ses abonnés débarquent : deux fois plus de monde au lac.', lieux: { lac: 2 }, chapitres: [1, 2] },
  { id: 'troisboules', nom: 'Défi TikTok des trois boules', texte: 'Tout le monde commande trois boules.', lieux: {}, chapitres: [1, 2] },
  { id: 'courses', nom: 'Course landaise aux arènes', texte: 'Le bourg se remplit : 60 % de clients en plus au marché et à la boutique.', lieux: { marche: 1.6, boutique: 1.6 }, chapitres: [1, 2] },
  tendance('tiktok_fraise', 'fraise', 'La fraise fait le buzz sur TikTok'),
  tendance('tiktok_chocolat', 'chocolat', 'Le chocolat fait le buzz sur TikTok'),
  tendance('tiktok_citron', 'citron', 'Le citron glacé devient viral'),
  tendance('tiktok_caramel', 'caramel', 'Le caramel fait le buzz sur TikTok'),
  tendance('tiktok_pistache', 'pistache', 'La pistache est partout sur TikTok'),
  // Les rendez-vous du calendrier : toujours les mêmes jours, annoncés la veille.
  { id: 'musique', jour: 3, nom: 'Fête de la musique', texte: 'À partir de 16 h, la foule sort : plage, lac et boutique débordent.', lieux: { plage: 2, lac: 2.5, boutique: 2 }, heures: [420, 600], chapitres: [1, 2] },
  { id: 'juillet', jour: 6, nom: '14 juillet', texte: 'Grand monde dès 15 h en attendant le feu d’artifice sur le lac.', lieux: { plage: 1.8, lac: 2.5, boutique: 1.6 }, heures: [360, 600], chapitres: [1, 2] },
  { id: 'aout', jour: 9, nom: '15 août', texte: 'Le plus gros jour de l’été : du monde partout, toute la journée.', lieux: { plage: 2, lac: 1.8, marche: 1.8, boutique: 1.7 }, chapitres: [1, 2] },
]
/** Part d'une promotion sur le prix d'un bac. */
export const PART_PROMO = 2 / 3
/** Part des clients qui demandent le parfum à la mode. */
export const PART_TENDANCE = 0.6

/** Points de vente à acheter au chapitre 2. `charges` : payées à chaque ouverture (les camionnettes paient en plus leur emplacement). */
export interface ModelePoint {
  id: IdPoint; type: 'camion' | 'boutique'; nom: string; prix: number; charges: number; attrait: number; apres?: IdPoint
}
export const POINTS: ModelePoint[] = [
  { id: 'camion2', type: 'camion', nom: 'Deuxième camionnette', prix: 600000, charges: 3000, attrait: 1 },
  { id: 'camion3', type: 'camion', nom: 'Troisième camionnette', prix: 900000, charges: 3000, attrait: 1, apres: 'camion2' },
  { id: 'camion4', type: 'camion', nom: 'Quatrième camionnette', prix: 1200000, charges: 3000, attrait: 1, apres: 'camion3' },
  { id: 'mail', type: 'boutique', nom: 'Boutique du mail', prix: 1200000, charges: 12000, attrait: 1 },
  { id: 'hossegor', type: 'boutique', nom: 'Boutique d’Hossegor', prix: 2200000, charges: 20000, attrait: 1.3 },
  { id: 'biarritz', type: 'boutique', nom: 'Boutique de Biarritz', prix: 4000000, charges: 35000, attrait: 1.6 },
]
