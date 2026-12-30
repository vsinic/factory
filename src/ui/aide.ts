import { useEffect, useState } from 'react'
import { useMagasin } from '../etat/magasin'

const CLE = 'glacier.aide-labo'
const vue = (): boolean => {
  try { return localStorage.getItem(CLE) !== null } catch { return false }
}

/** L'aide du labo s'ouvre seule la première fois, et met la journée en pause. */
export function useAideLabo(auLocal: boolean) {
  const [ouverte, setOuverte] = useState(false)
  const ouvrir = () => {
    useMagasin.getState().regler(0)
    setOuverte(true)
  }
  const fermer = () => {
    try { localStorage.setItem(CLE, '1') } catch { /* l'aide reviendra la prochaine fois */ }
    useMagasin.getState().regler(1)
    setOuverte(false)
  }
  useEffect(() => { if (auLocal && !vue()) ouvrir() }, [auLocal])
  return { ouverte, ouvrir, fermer }
}
