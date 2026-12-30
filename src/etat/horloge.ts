import { useEffect } from 'react'
import { useMagasin, type Vitesse } from './magasin'

export function intervalle(v: Vitesse): number | null {
  return { 0: null, 1: 300, 3: 100, 8: 38 }[v]
}

export function useHorloge(active: boolean): void {
  const vitesse = useMagasin(s => s.vitesse)
  useEffect(() => {
    const ms = intervalle(vitesse)
    if (!active || ms === null) return
    const id = setInterval(() => {
      const { partie, avancer } = useMagasin.getState()
      if (partie.etat.phase === 'journee' && !document.hidden) avancer()
    }, ms)
    return () => clearInterval(id)
  }, [vitesse, active])
}
