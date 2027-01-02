// Ce que la vue 3D montre : la boutique, la camionnette en tournée, ou un point de vente acheté.
import { create } from 'zustand'
import type { Partie } from '../sim/partie'
import { ouverts } from '../sim/points'
import { vueCamion } from '../sim/tournee'
import type { Etat, IdPoint, Lieu } from '../sim/types'

export type Decor = Lieu | 'mail' | 'hossegor' | 'biarritz'
export interface Vue { id: 'boutique' | 'camion' | IdPoint; nom: string; decor: Decor; etat: Etat }

const NOM: Record<IdPoint, string> = {
  camion2: 'Camion 2', camion3: 'Camion 3', camion4: 'Camion 4', mail: 'Le mail', hossegor: 'Hossegor', biarritz: 'Biarritz',
}

/** `labo` : on range les machines, il faut voir toute la pièce. */
export const useRegard = create<{ vue: Vue['id']; labo: boolean }>()(() => ({ vue: 'boutique', labo: false }))

/** Tout ce qu'on peut aller voir. La première est toujours la boutique (ou la camionnette du début). */
export function vues(e: Etat): Vue[] {
  const principale: Vue = { id: 'boutique', nom: 'Boutique', decor: e.chapitre === 2 ? 'boutique' : e.lieu, etat: e }
  if (e.chapitre !== 2) return [principale]
  const enJeu = e.phase === 'journee'
  const liste = [principale]
  const { lieu, journee } = e.tournee
  if (lieu) liste.push({ id: 'camion', nom: 'Camionnette', decor: lieu, etat: { ...vueCamion(e), chapitre: 1, journee: enJeu ? journee : null } })
  for (const p of ouverts(e)) {
    const decor: Decor = p.id === 'mail' || p.id === 'hossegor' || p.id === 'biarritz' ? p.id : p.lieu!
    const etat: Etat = { ...e, chapitre: 1, lieu: p.lieu!, journee: enJeu ? p.journee : null, equipe: [], objectif: null }
    liste.push({ id: p.id, nom: NOM[p.id], decor, etat })
  }
  return liste
}

/** La vue choisie, ou la boutique si elle n'existe plus. */
export function vueActive(e: Etat): Vue {
  const liste = vues(e)
  return liste.find(v => v.id === useRegard.getState().vue) ?? liste[0]
}

/** La partie telle qu'il faut la dessiner. */
export function aDessiner({ etat, local }: Partie) {
  const v = vueActive(etat)
  const pres = etat.phase === 'journee' && !useRegard.getState().labo // de près : la file
  return { etat: v.etat, local, decor: v.decor, vue: v.id, pres }
}
