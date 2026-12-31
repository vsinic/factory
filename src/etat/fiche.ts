// La brique dont la fiche est ouverte.
import { create } from 'zustand'

export const useFiche = create<{ machine: number | null }>()(() => ({ machine: null }))
