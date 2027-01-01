// Règles de vente : journées, clients, stock. Sert au chapitre 1 ET au chapitre 2.
import { addition, affluence, dureeService, fileMax, loyer, niveau, patience, perteNuit, present, prixBac, salaires, talent } from './bonus'
import { AFFLUENCE, CHANCE_SUPPLEMENT, EVENEMENTS, METEO, PARFUMS, PART_TENDANCE, REGLES, SUPPLEMENTS } from './donnees'
import { bilan, PREMIER_OBJECTIF, tirerEvenement, tirerObjectif } from './quotidien'
import { tirer } from './rng'
import { carte, stockTotal } from './stock'
import type { Etat, Meteo } from './types'

export { accepterCommande, acheterBac, basculerParfum, carte, connus, peutProduire, remplir, reparerCamion, stockTotal } from './stock'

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
    competences: [], parfumsCoupes: [], points: [], stock: { vanille: 0, fraise: 0, chocolat: 0, citron: 0, caramel: 0, pistache: 0 }, prix: REGLES.prixDepart,
    lieu: 'plage', meteo: 'soleil', meteoDemain: 'soleil', panneCamion: false, commande: null, journee: null,
    tournee: { lieu: 'plage', journee: null }, ameliorations: {}, investi: 0, equipe: [], evenement: null, evenementDemain: null,
    objectif: { ...PREMIER_OBJECTIF }, objectifsReussis: 0, repere: { servis: 50, recette: 20000, boules: 80 },
  }
  e.meteoDemain = tirerMeteo(e)
  e.evenementDemain = tirerEvenement(e)
  return e
}

export function ouvrir(e: Etat): boolean {
  if (e.phase !== 'matin') return false
  e.argent -= loyer(e) + salaires(e) // peut passer sous zéro : c'est voulu
  e.phase = 'journee'
  e.journee = {
    minute: e.panneCamion ? REGLES.retardPanneCamion : 0,
    file: [], service: 0, clientsServis: 0, clientsPerdus: 0, boulesVendues: 0, recette: 0,
  }
  return true
}

/** Part des passants que le prix ne rebute pas. */
export const facteurPrix = (e: Etat) => borner(1 - (e.prix - (talent(e, 'carnet3') ? 50 : 0) - 250) / 250, 0.3, 1.3)

export function chanceClient(e: Etat, minute: number, attrait = 1): number {
  const parHeure = AFFLUENCE[e.lieu][Math.floor(minute / 60)] ?? 0
  const fRep = 0.5 + e.reputation / 100
  return (parHeure * METEO[e.meteo].facteur * facteurPrix(e) * fRep * affluence(e, minute) * attrait) / 60
}

const echo = (e: Etat) => (e.evenement === 'journaliste' ? 2 : 1)

function perdre(e: Etat) {
  e.journee!.clientsPerdus++
  e.reputation = borner(e.reputation - 0.5 * echo(e), 0, 100)
}

/** Avance d'UNE minute de jeu. Ordre fixe : arrivée, service, patience, heure. */
export function minuteVente(e: Etat, attrait = 1): void {
  const j = e.journee
  if (e.phase !== 'journee' || !j) return

  // 1. arrivée d'un client
  if (tirer(e) < chanceClient(e, j.minute, attrait)) {
    const r = tirer(e)
    const boules = e.evenement === 'troisboules' ? 3 : r < 0.5 ? 1 : r < 0.9 ? 2 : 3
    const choix = carte(e)
    const mode = EVENEMENTS.find(v => v.id === e.evenement)?.parfum
    const suit = mode !== undefined && choix.includes(mode) && tirer(e) < PART_TENDANCE
    const parfum = suit ? mode : choix[Math.floor(tirer(e) * choix.length)]
    let extra = 0
    for (const [id, prix] of SUPPLEMENTS) if (niveau(e, id) > 0 && tirer(e) < CHANCE_SUPPLEMENT) extra += prix
    j.prochain = (j.prochain ?? 0) + 1
    if (j.file.length >= fileMax(e)) perdre(e)
    else j.file.push({ boules, parfum, attente: 0, id: j.prochain, extra })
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
      j.service = dureeService(e)
      if (present(e, 'sam') && tirer(e) < 0.5) e.stock[c.parfum] = Math.max(0, e.stock[c.parfum] - 1)
    }
  }
  if (j.service > 0) {
    j.service--
    if (j.service === 0) {
      const c = j.file.shift()!
      const casse = present(e, 'kevin') && tirer(e) < 0.05
      const gain = casse ? 0 : addition(e, c)
      e.argent += gain
      j.recette += gain
      j.boulesVendues += c.boules
      j.vendues = { ...j.vendues, [c.parfum]: (j.vendues?.[c.parfum] ?? 0) + c.boules }
      j.clientsServis++
      e.reputation = borner(e.reputation + 0.25 * echo(e), 0, 100)
    }
  }

  // 3. patience (le client en cours de service n'attend plus)
  const limite = patience(e)
  for (let i = j.file.length - 1; i >= (j.service > 0 ? 1 : 0); i--) {
    j.file[i].attente++
    if (j.file[i].attente > limite) {
      j.file.splice(i, 1)
      perdre(e)
    }
  }

  // 4. heure
  if (j.coupDeFeu) j.coupDeFeu--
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
  bilan(e)
}

export function etoilesDeLEte(e: Etat): number {
  const benefice = e.argent + e.investi - e.argentDebutEte
  const parArgent = borner(Math.floor(benefice / 100000), 0, 5)
  return parArgent + (e.reputation >= 60 ? 1 : 0) + (e.reputation >= 80 ? 1 : 0)
}

function preparerMatin(e: Etat) {
  e.phase = 'matin'
  e.journee = null
  e.tournee.journee = null
  for (const p of e.points) p.journee = null
  e.meteo = e.meteoDemain
  e.meteoDemain = tirerMeteo(e)
  e.evenement = e.evenementDemain
  e.evenementDemain = tirerEvenement(e)
  e.objectif = tirerObjectif(e, carte(e))
  e.panneCamion = e.chapitre === 1 && !present(e, 'gerard') && tirer(e) < REGLES.chancePanneCamion
  e.commande = null
  if (tirer(e) < REGLES.chanceCommande) {
    const choix = carte(e)
    const parfum = choix[Math.floor(tirer(e) * choix.length)]
    const boules = 30 + Math.floor(tirer(e) * 4) * 10
    e.commande = { parfum, boules, prixTotal: Math.round(boules * e.prix * 1.5) }
  }
  if (e.argent < Math.min(...carte(e).map(p => prixBac(e, p))) && stockTotal(e) < REGLES.boulesParBac) e.argent += REGLES.aideMamie
}

export function jourSuivant(e: Etat): void {
  if (e.phase !== 'soir') return
  const perte = perteNuit(e)
  for (const p of PARFUMS) e.stock[p] -= Math.floor(e.stock[p] * perte)
  if (e.jour >= REGLES.joursParEte) {
    e.etoiles += etoilesDeLEte(e)
    e.phase = 'hiver'
    e.journee = null
    e.tournee.journee = null
    for (const p of e.points) p.journee = null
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
  e.investi = 0
  for (const p of PARFUMS) e.stock[p] = 0
  preparerMatin(e)
}
