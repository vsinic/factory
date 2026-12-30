// Ce que la vue 3D montre : la boutique, ou la camionnette en tournée.
import { create } from 'zustand'
import type { Partie } from '../sim/partie'
import { vueCamion } from '../sim/tournee'
import type { Etat } from '../sim/types'
import { useChantier } from './chantier'

export const useRegard = create<{ camion: boolean }>()(() => ({ camion: false }))

export const camionSorti = (e: Etat) => e.chapitre === 2 && e.phase === 'journee' && e.tournee.journee !== null

export const surCamion = (e: Etat): boolean => useRegard.getState().camion && !useChantier.getState().ouvert && camionSorti(e)

/** La partie telle qu'il faut la dessiner. */
export const aDessiner = (p: Partie): Partie =>
  surCamion(p.etat) ? { etat: { ...vueCamion(p.etat), chapitre: 1 }, local: p.local } : p
