// Règles de vente : journées, clients, stock. Sert au chapitre 1 ET au chapitre 2.
import { AFFLUENCE, LOYER, METEO, PARFUMS, REGLES } from './donnees'
import { tirer } from './rng'
import type { Etat, Meteo, Parfum } from './types'

const a = (e: Etat, id: string) => e.competences.includes(id)
const borner = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x))

export function tirerMeteo(e: Etat): Meteo {
  const r = tirer(e)
  let cumul = 0
  for (const m of ['canicule', 'soleil', 'nuageux', 'orage'] as Meteo[]) {
    cumul += METEO[m].chance
    if (r < cumul) return m
  }
  return 'soleil'
}

export function nouvellePartie(graine: number): Etat {
  const e: Etat = {
    version: 1, rng: graine, ete: 1, jour: 1, phase: 'matin', chapitre: 1,
    argent: REGLES.argentDepart, argentDebutEte: REGLES.argentDepart, reputation: 50, etoiles: 0,
    competences: [], stock: { vanille: 0, fraise: 0, chocolat: 0 }, prix: REGLES.prixDepart,
    lieu: 'plage', meteo: 'soleil', meteoDemain: 'soleil', panneCamion: false, commande: null, journee: null,
  }
  e.meteoDemain = tirerMeteo(e)
  return e
}

export function peutProduire(e: Etat, p: Parfum): boolean {
  if (p === 'fraise') return a(e, 'carnet1')
  if (p === 'chocolat') return a(e, 'carnet2')
  return true
}

/** Parfums que les clients peuvent demander. Au local : ceux qu'on sait faire ou qu'on a en stock. */
export function carte(e: Etat): Parfum[] {
  return e.chapitre === 1 ? PARFUMS : PARFUMS.filter(p => peutProduire(e, p) || e.stock[p] > 0)
}

export const stockTotal = (e: Etat) => PARFUMS.reduce((s, p) => s + e.stock[p], 0)

export function acheterBac(e: Etat, p: Parfum): boolean {
  if (e.phase !== 'matin' && e.phase !== 'journee') return false
  if (e.argent < REGLES.prixBac) return false
  if (stockTotal(e) + REGLES.boulesParBac > REGLES.capaciteStock[e.chapitre]) return false
  e.argent -= REGLES.prixBac
  e.stock[p] += REGLES.boulesParBac
  return true
}

export function reparerCamion(e: Etat): boolean {
  if (!e.panneCamion || e.argent < REGLES.reparationCamion) return false
  e.argent -= REGLES.reparationCamion
  e.panneCamion = false
  return true
}

export function accepterCommande(e: Etat): boolean {
  const c = e.commande
  if (!c || e.stock[c.parfum] < c.boules) return false
  e.stock[c.parfum] -= c.boules
  e.argent += c.prixTotal
  e.commande = null
  return true
}

export function ouvrir(e: Etat): boolean {
  if (e.phase !== 'matin') return false
  e.argent -= LOYER[e.lieu] // peut passer sous zéro : c'est voulu
  e.phase = 'journee'
  e.journee = {
    minute: e.panneCamion ? REGLES.retardPanneCamion : 0,
    file: [], service: 0, clientsServis: 0, clientsPerdus: 0, boulesVendues: 0, recette: 0,
  }
  return true
}

export function chanceClient(e: Etat, minute: number): number {
  const parHeure = AFFLUENCE[e.lieu][Math.floor(minute / 60)] ?? 0
  const prixRessenti = e.prix - (a(e, 'carnet3') ? 50 : 0)
  const fPrix = borner(1 - (prixRessenti - 250) / 250, 0.3, 1.3)
  const fRep = 0.5 + e.reputation / 100
  return (parHeure * METEO[e.meteo].facteur * fPrix * fRep) / 60
}

function perdre(e: Etat) {
  e.journee!.clientsPerdus++
  e.reputation = borner(e.reputation - 0.5, 0, 100)
}

/** Avance d'UNE minute de jeu. Ordre fixe : arrivée, service, patience, heure. */
export function minuteVente(e: Etat): void {
  const j = e.journee
  if (e.phase !== 'journee' || !j) return

  // 1. arrivée d'un client
  if (tirer(e) < chanceClient(e, j.minute)) {
    const fileMax = a(e, 'vente2') ? 9 : REGLES.fileMax
    const r = tirer(e)
    const boules = r < 0.5 ? 1 : r < 0.9 ? 2 : 3
    const choix = carte(e)
    const parfum = choix[Math.floor(tirer(e) * choix.length)]
    if (j.file.length >= fileMax) perdre(e)
    else j.file.push({ boules, parfum, attente: 0 })
  }

  // 2. service du premier de la file
  if (j.service === 0) {
    while (j.file.length > 0 && e.stock[j.file[0].parfum] < j.file[0].boules) {
      j.file.shift()
      perdre(e)
    }
    if (j.file.length > 0) {
      const c = j.file[0]
      e.stock[c.parfum] -= c.boules // on réserve les boules tout de suite
      j.service = a(e, 'vente1') ? 2 : REGLES.dureeService
    }
  }
  if (j.service > 0) {
    j.service--
    if (j.service === 0) {
      const c = j.file.shift()!
      const gain = c.boules * e.prix
      e.argent += gain
      j.recette += gain
      j.boulesVendues += c.boules
      j.clientsServis++
      e.reputation = borner(e.reputation + 0.25, 0, 100)
    }
  }

  // 3. patience (le client en cours de service n'attend plus)
  const patience = a(e, 'vente3') ? 25 : REGLES.patience
  for (let i = j.file.length - 1; i >= (j.service > 0 ? 1 : 0); i--) {
    j.file[i].attente++
    if (j.file[i].attente > patience) {
      j.file.splice(i, 1)
      perdre(e)
    }
  }

  // 4. heure
  j.minute++
  const fin = e.lieu === 'marche' ? 240 : REGLES.minutesParJour
  if (j.minute >= fin) fermer(e)
}

export function fermer(e: Etat): void {
  const j = e.journee!
  if (j.service > 0) { // le client en cours repart : on rend ses boules au stock
    const c = j.file[0]
    e.stock[c.parfum] += c.boules
  }
  j.file = []
  j.service = 0
  e.phase = 'soir'
}

export function etoilesDeLEte(e: Etat): number {
  const benefice = e.argent - e.argentDebutEte
  const parArgent = borner(Math.floor(benefice / 100000), 0, 5)
  return parArgent + (e.reputation >= 60 ? 1 : 0) + (e.reputation >= 80 ? 1 : 0)
}

function preparerMatin(e: Etat) {
  e.phase = 'matin'
  e.journee = null
  e.meteo = e.meteoDemain
  e.meteoDemain = tirerMeteo(e)
  e.panneCamion = e.chapitre === 1 && tirer(e) < REGLES.chancePanneCamion
  e.commande = null
  if (tirer(e) < REGLES.chanceCommande) {
    const choix = carte(e)
    const parfum = choix[Math.floor(tirer(e) * choix.length)]
    const boules = 30 + Math.floor(tirer(e) * 4) * 10
    e.commande = { parfum, boules, prixTotal: Math.round(boules * e.prix * 1.5) }
  }
  if (e.argent < REGLES.prixBac && stockTotal(e) < REGLES.boulesParBac) e.argent += REGLES.aideMamie
}

export function jourSuivant(e: Etat): void {
  if (e.phase !== 'soir') return
  for (const p of PARFUMS) e.stock[p] -= Math.floor(e.stock[p] * REGLES.perteNuit)
  if (e.jour >= REGLES.joursParEte) {
    e.etoiles += etoilesDeLEte(e)
    e.phase = 'hiver'
    e.journee = null
    return
  }
  e.jour++
  preparerMatin(e)
}

export function eteSuivant(e: Etat): void {
  if (e.phase !== 'hiver') return
  e.ete++
  e.jour = 1
  e.argentDebutEte = e.argent
  e.stock = { vanille: 0, fraise: 0, chocolat: 0 }
  preparerMatin(e)
}
