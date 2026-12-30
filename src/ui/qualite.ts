import { create } from 'zustand'
import type { Qualite } from '../trois/effets'

const CLE = 'glacier.qualite'
function depart(): Qualite {
  try {
    const q = localStorage.getItem(CLE)
    if (q === 'haute' || q === 'basse') return q
  } catch { /* stockage interdit : valeur par défaut */ }
  return matchMedia('(pointer: coarse)').matches ? 'basse' : 'haute'
}
export const useQualite = create<{ qualite: Qualite; basculer: () => void }>()((set, get) => ({
  qualite: depart(),
  basculer: () => {
    const qualite = get().qualite === 'haute' ? 'basse' : 'haute'
    try { localStorage.setItem(CLE, qualite) } catch { /* rien à faire */ }
    set({ qualite })
  },
}))
