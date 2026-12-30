// Garde la même partie sur tous les appareils. Voir docs/04-progression.md.
import { create } from 'zustand'
import { useMagasin } from './magasin'
import { ecrire, ecrireSuivi, lireSuivi, type Stockage } from './sauvegarde'
import { decider, envoyer, lireServeur, type Lecture } from './serveur'

export interface EtatSynchro {
  pret: boolean
  horsLigne: boolean
  /** Révision du serveur en désaccord avec la partie locale. */
  conflit: number | null
}
export const useSynchro = create<EtatSynchro>()(() => ({ pret: false, horsLigne: false, conflit: null }))

const ATTENTE_MAX = 3000

export function creerSynchro(f: typeof fetch, stockage?: Stockage) {
  let suivi = lireSuivi(stockage)
  let envoiEnCours = false
  const noter = (s: typeof suivi) => {
    suivi = s
    ecrireSuivi(s, stockage)
  }

  useMagasin.subscribe((s, avant) => {
    if (s.changements !== avant.changements && !suivi.modifie) noter({ ...suivi, modifie: true })
  })

  function prendre(lecture: Lecture & { type: 'ok' }) {
    noter({ revision: lecture.revision, modifie: false })
    ecrire(lecture.partie, stockage)
    useMagasin.getState().remplacer(lecture.partie)
  }

  function signalerConflit(revision: number) {
    useMagasin.getState().regler(0)
    useSynchro.setState({ conflit: revision, horsLigne: false })
  }

  async function pousser(revisionConnue: number): Promise<void> {
    if (envoiEnCours) return
    envoiEnCours = true
    try {
      const { partie, changements } = useMagasin.getState()
      const r = await envoyer(partie, revisionConnue, f)
      if (r.type === 'conflit') return signalerConflit(r.revision)
      useSynchro.setState({ horsLigne: r.type === 'hors-ligne' })
      if (r.type === 'ok') {
        noter({ revision: r.revision, modifie: useMagasin.getState().changements !== changements })
        useSynchro.setState({ conflit: null })
      }
    } finally {
      envoiEnCours = false
    }
  }

  /** Compare avec le serveur et applique la décision. `partieLocale` : une partie existait sur cet appareil. */
  async function verifier(partieLocale: boolean): Promise<void> {
    if (envoiEnCours || useSynchro.getState().conflit !== null) return
    const lecture = await lireServeur(f)
    if (envoiEnCours) return
    useSynchro.setState({ horsLigne: lecture.type === 'hors-ligne' })
    if (lecture.type === 'hors-ligne') return
    const revision = lecture.type === 'ok' ? lecture.revision : null
    const decision = decider(suivi, revision, partieLocale || suivi.modifie)
    if (decision === 'envoyer') await pousser(revision ?? 0)
    else if (decision === 'conflit') signalerConflit(revision ?? 0)
    else if (decision === 'prendre-serveur' && lecture.type === 'ok') prendre(lecture)
  }

  return {
    verifier,
    /** Au lancement : on n'attend jamais le serveur plus de 3 secondes. */
    async demarrer(partieLocale: boolean): Promise<void> {
      const limite = new Promise<void>(fin => setTimeout(fin, ATTENTE_MAX))
      await Promise.race([verifier(partieLocale), limite])
      useSynchro.setState({ pret: true })
    },
    async envoyerSiBesoin(): Promise<void> {
      if (suivi.modifie && useSynchro.getState().conflit === null) await pousser(suivi.revision)
    },
    async garderCelleCi(): Promise<void> {
      await pousser(useSynchro.getState().conflit ?? suivi.revision)
    },
    async prendreServeur(): Promise<void> {
      const lecture = await lireServeur(f)
      useSynchro.setState({ horsLigne: lecture.type === 'hors-ligne' })
      if (lecture.type !== 'ok') return
      prendre(lecture)
      useSynchro.setState({ conflit: null })
    },
  }
}
export type Synchro = ReturnType<typeof creerSynchro>
