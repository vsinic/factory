// Menu debug : des parties toutes prêtes, à différents moments du jeu.
import { remplir } from './camion'
import { poserMachine, poserTapis } from './local'
import { acheterLocal, commencerEte, creerPartie, type Partie } from './partie'
import type { IdAmelioration } from './types'

const STAND: IdAmelioration[] = ['cuilleres', 'comptoir', 'parasols', 'enseigne', 'citron', 'chantilly']

function camion(graine: number, jour: number, argent: number, equipe = false): Partie {
  const p = creerPartie(graine)
  const e = p.etat
  Object.assign(e, { jour, argent, argentDebutEte: 12000, reputation: 65, panneCamion: false })
  if (equipe) {
    for (const id of STAND) e.ameliorations[id] = 1
    e.equipe = ['leo']
    e.etoiles = 2
    e.objectifsReussis = 4
    e.repere = { servis: 180, recette: 90000, boules: 290 }
  }
  remplir(e)
  return p
}

function hiver(graine: number): Partie {
  const p = camion(graine, 12, 600_000, true)
  Object.assign(p.etat, { phase: 'hiver', etoiles: 8, argent: 550_000 })
  return p
}

function local(graine: number): Partie {
  const p = hiver(graine)
  acheterLocal(p)
  commencerEte(p)
  p.etat.panneCamion = false
  p.etat.commande = null
  return p
}

function grandLabo(graine: number): Partie {
  const p = local(graine)
  const { etat: e, local: l } = p
  e.competences = ['vente1', 'carnet1', 'carnet2']
  e.jour = 6
  e.argent = 2_000_000
  poserMachine(e, l, 'cuve', 10, 1)
  for (let x = 4; x < 10; x++) poserTapis(e, l, x, 0, 'E')
  poserTapis(e, l, 10, 0, 'S')
  poserTapis(e, l, 10, 3, 'S')
  poserTapis(e, l, 10, 4, 'O')
  poserTapis(e, l, 9, 4, 'O')
  poserTapis(e, l, 8, 4, 'S')
  e.argent = 800_000
  return p
}

function panne(graine: number): Partie {
  const p = local(graine)
  p.local.machines.find(m => m.type === 'turbine')!.alerte = true
  p.local.machines.find(m => m.type === 'froid')!.panne = 120
  return p
}

export interface Etape { id: string; nom: string; detail: string; creer: (graine: number) => Partie }
export const ETAPES: Etape[] = [
  { id: 'debut', nom: 'Tout début', detail: 'Jour 1, 120 €', creer: creerPartie },
  { id: 'camion', nom: 'Camionnette équipée', detail: 'Jour 6, six améliorations et Léo', creer: g => camion(g, 6, 80_000, true) },
  { id: 'avantlocal', nom: 'Juste avant le local', detail: 'Jour 9, assez d’argent pour l’acheter', creer: g => camion(g, 9, 350_000, true) },
  { id: 'hiver', nom: 'Premier hiver', detail: '8 étoiles et 5 500 €', creer: hiver },
  { id: 'local', nom: 'Petit local', detail: 'Été 2, labo de départ et camionnette en tournée', creer: local },
  { id: 'grandlabo', nom: 'Labo agrandi', detail: 'Deux cuves en parallèle, trois parfums maison', creer: grandLabo },
  { id: 'panne', nom: 'Labo en panne', detail: 'Une machine arrêtée, une autre à entretenir', creer: panne },
]
