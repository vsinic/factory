import { create } from 'zustand'
import { creerPartie, minute, type Partie } from '../sim/partie'
import { completerLocal } from '../sim/migration'
import { completer } from '../sim/quotidien'
import { apercevoir, detecter } from './messages'
import { ecrire } from './sauvegarde'

export type Vitesse = 0 | 1 | 3 | 8
export interface Message { id: number; texte: string }

export interface Magasin {
  partie: Partie
  version: number // augmente à chaque changement visible
  changements: number // augmente seulement quand le joueur fait avancer SA partie (pas quand on la charge)
  vitesse: Vitesse
  messages: Message[]
  /** Applique une action du joueur. Rend false si l'action a été refusée. */
  agir: (f: (p: Partie) => boolean | void) => boolean
  /** Une minute de jeu. */
  avancer: () => void
  remplacer: (p: Partie) => void
  nouvelle: (graine: number) => void
  regler: (v: Vitesse) => void
  annoncer: (texte: string) => void
}

let prochainMessage = 1
const DUREE_MESSAGE = 3000

export const useMagasin = create<Magasin>()((set, get) => {
  const changer = (f: (p: Partie) => boolean | void, sauver: (p: Partie, phaseAvant: string) => boolean) => {
    const { partie, version, changements, vitesse } = get()
    const avant = apercevoir(partie)
    const ok = f(partie) !== false
    if (!ok) return false
    const phase = partie.etat.phase
    set({
      version: version + 1,
      changements: changements + 1,
      vitesse: avant.phase !== 'journee' && phase === 'journee' ? 1 : vitesse,
    })
    for (const texte of detecter(avant, apercevoir(partie))) get().annoncer(texte)
    if (sauver(partie, avant.phase)) ecrire(partie)
    return true
  }

  return {
    partie: creerPartie(1),
    version: 0,
    changements: 0,
    vitesse: 1,
    messages: [],
    agir: f => changer(f, () => true),
    avancer: () => {
      changer(minute, ({ etat }, avant) => etat.phase !== avant || (etat.journee?.minute ?? 0) % 30 === 0)
    },
    remplacer: partie => {
      completer(partie.etat) // partie commencée avec une ancienne version du jeu
      completerLocal(partie)
      set(s => ({ partie, version: s.version + 1, vitesse: 1 }))
    },
    nouvelle: graine => {
      const partie = creerPartie(graine)
      set(s => ({ partie, version: s.version + 1, changements: s.changements + 1, vitesse: 1, messages: [] }))
      ecrire(partie)
    },
    regler: vitesse => set({ vitesse }),
    annoncer: texte => {
      const id = prochainMessage++
      set(s => ({ messages: [...s.messages.filter(m => m.texte !== texte), { id, texte }].slice(-4) }))
      setTimeout(() => set(s => ({ messages: s.messages.filter(m => m.id !== id) })), DUREE_MESSAGE)
    },
  }
})

/** La partie, relue à chaque changement. */
export function usePartie(): Partie {
  useMagasin(s => s.version)
  return useMagasin.getState().partie
}

export const graineAleatoire = () => Math.floor(Math.random() * 2 ** 31)
