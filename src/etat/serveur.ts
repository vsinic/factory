// Sauvegarde sur le serveur. localStorage reste la copie de travail : le jeu marche hors ligne.
import type { Partie } from '../sim/partie'

export interface Suivi {
  revision: number // dernière révision du serveur que cet appareil connaît (0 = aucune)
  modifie: boolean // le joueur a agi depuis le dernier envoi réussi
}
export type Decision = 'prendre-serveur' | 'envoyer' | 'rien' | 'conflit'
export type Lecture =
  | { type: 'ok'; revision: number; partie: Partie }
  | { type: 'vide' }
  | { type: 'hors-ligne' }
export type Envoi = { type: 'ok' | 'conflit'; revision: number } | { type: 'hors-ligne' }

export function decider(suivi: Suivi, revisionServeur: number | null, partieLocale: boolean): Decision {
  if (revisionServeur === null) return partieLocale ? 'envoyer' : 'rien'
  if (!partieLocale) return 'prendre-serveur'
  if (revisionServeur === suivi.revision) return suivi.modifie ? 'envoyer' : 'rien'
  return suivi.modifie ? 'conflit' : 'prendre-serveur'
}

const URL_API = '/api/sauvegarde'

export async function lireServeur(f: typeof fetch = fetch): Promise<Lecture> {
  try {
    const r = await f(URL_API, { redirect: 'error' })
    if (r.status === 404) return { type: 'vide' }
    if (!r.ok) return { type: 'hors-ligne' }
    const corps = await r.json()
    if (corps.partie?.etat?.version !== 1) return { type: 'hors-ligne' }
    return { type: 'ok', revision: corps.revision, partie: corps.partie }
  } catch {
    return { type: 'hors-ligne' }
  }
}

export async function envoyer(partie: Partie, revisionConnue: number, f: typeof fetch = fetch): Promise<Envoi> {
  try {
    const r = await f(URL_API, {
      method: 'PUT',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ revision_connue: revisionConnue, partie }),
    })
    if (!r.ok && r.status !== 409) return { type: 'hors-ligne' }
    const { revision } = await r.json()
    return { type: r.ok ? 'ok' : 'conflit', revision }
  } catch {
    return { type: 'hors-ligne' }
  }
}
