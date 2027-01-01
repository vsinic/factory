// Ce qui rend chaque journée différente : événement annoncé la veille et objectif du jour.
import { EVENEMENTS, METEO, PARFUMS, REGLES } from './donnees'
import { tirer } from './rng'
import { connus } from './stock'
import type { Etat, IdEvenement, Journee, Objectif, Parfum, TypeObjectif } from './types'

const TYPES: TypeObjectif[] = ['servir', 'recette', 'parfum', 'perdus']

/** L'événement de DEMAIN : le rendez-vous du calendrier, sinon peut-être une surprise. */
export function tirerEvenement(e: Etat): IdEvenement | null {
  const fete = EVENEMENTS.find(v => v.jour === e.jour + 1)
  if (fete) return fete.id
  if (tirer(e) >= REGLES.chanceEvenement) return null
  const choix = EVENEMENTS.filter(v => !v.jour && v.chapitres.includes(e.chapitre) && v.id !== e.evenement
    && (!v.parfum || connus(e).includes(v.parfum) && !e.parfumsCoupes.includes(v.parfum)))
  return choix[Math.floor(tirer(e) * choix.length)].id
}

export const PREMIER_OBJECTIF: Objectif = { type: 'servir', cible: 30, parfum: null, prime: 2000, reussi: false }

/** Un peu mieux que la dernière journée, en tenant compte de la météo. */
export function tirerObjectif(e: Etat, carte: Parfum[]): Objectif {
  const type = TYPES[Math.floor(tirer(e) * TYPES.length)]
  const parfum = carte[Math.floor(tirer(e) * carte.length)]
  const f = Math.min(1.2, METEO[e.meteo].facteur) * 1.1
  const { servis, recette, boules } = e.repere
  const cible = {
    servir: Math.max(15, Math.round(servis * f)),
    recette: Math.max(5000, Math.round((recette * f) / 1000) * 1000),
    parfum: Math.max(10, Math.round((boules * f * 1.1) / carte.length)),
    perdus: 5,
  }[type]
  const prime = Math.max(2000, Math.round(recette / 1000) * 100)
  return { type, cible, parfum: type === 'parfum' ? parfum : null, prime, reussi: false }
}

/** Les ventes du jour, boutique et camionnette réunies. */
export function ventes(e: Etat): Pick<Journee, 'clientsServis' | 'clientsPerdus' | 'boulesVendues' | 'recette'> & { parParfum: (p: Parfum) => number } {
  const js = [e.journee, e.tournee.journee, ...e.points.map(p => p.journee)].filter(j => j !== null)
  const somme = (f: (j: Journee) => number) => js.reduce((s, j) => s + f(j), 0)
  return {
    clientsServis: somme(j => j.clientsServis), clientsPerdus: somme(j => j.clientsPerdus),
    boulesVendues: somme(j => j.boulesVendues), recette: somme(j => j.recette), parParfum: p => somme(j => j.vendues?.[p] ?? 0),
  }
}

export function avancement(e: Etat): number {
  const [o, j] = [e.objectif, ventes(e)]
  if (!o) return 0
  if (o.type === 'servir') return j.clientsServis
  if (o.type === 'recette') return j.recette
  if (o.type === 'parfum') return j.parParfum(o.parfum!)
  return j.clientsPerdus
}

/** À la fermeture : prime, étoile éventuelle, et repère pour demain. */
export function bilan(e: Etat): void {
  const [o, j] = [e.objectif, ventes(e)]
  const f = METEO[e.meteo].facteur
  e.repere = { servis: j.clientsServis / f, recette: j.recette / f, boules: j.boulesVendues / f }
  if (!o || o.reussi) return
  o.reussi = o.type === 'perdus' ? j.clientsPerdus <= o.cible && j.clientsServis >= 15 : avancement(e) >= o.cible
  if (!o.reussi) return
  e.argent += o.prime
  e.objectifsReussis++
  if (e.objectifsReussis % REGLES.objectifsParEtoile === 0) e.etoiles++
}

/** Une partie d'une ancienne version : ajoute ce qui n'existait pas. */
export function completer(e: Etat): void {
  const defaut: Partial<Etat> = {
    tournee: { lieu: 'plage', journee: null }, points: [],
    ameliorations: {}, investi: 0, equipe: [], evenement: null, evenementDemain: null, parfumsCoupes: [],
    objectif: null, objectifsReussis: 0, repere: { servis: 50, recette: 20000, boules: 80 },
  }
  for (const [cle, valeur] of Object.entries(defaut)) if (!(cle in e)) Object.assign(e, { [cle]: valeur })
  for (const p of PARFUMS) e.stock[p] ??= 0
}
