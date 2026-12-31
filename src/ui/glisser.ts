// Faire glisser une brique au doigt : un fantôme suit le doigt, on la lâche sur sa place.
import { useRef, useState, type PointerEvent } from 'react'
import type { TypeMachine } from '../sim/types'

/** `id` : brique déjà posée ; absent : elle sort de la boîte. */
export interface Prise { type: TypeMachine; id?: number }
export interface EnMain extends Prise { x: number; y: number }

const SEUIL = 8 // pixels : en dessous, c'est un appui
const BORD = 36 // à cette distance d'un bord, la liste défile toute seule

/** Où on lâche : sur l'étage de ce type (pose), sur la boîte (range), ou nulle part. */
export function resultat(prise: Prise, etage: string | null, surBoite: boolean): 'poser' | 'ranger' | null {
  if (prise.id !== undefined) return surBoite ? 'ranger' : null
  return etage?.split(' ').includes(prise.type) ? 'poser' : null
}

export function useGlisser(lacher: (p: Prise, action: 'poser' | 'ranger') => void, toucher: (p: Prise) => void) {
  const [enMain, setEnMain] = useState<EnMain | null>(null)
  const geste = useRef<{ prise: Prise; x: number; y: number; bouge: boolean } | null>(null)

  const defiler = (y: number) => {
    const liste = document.querySelector('.chaine-vue')
    if (!liste) return
    const r = liste.getBoundingClientRect()
    if (y < r.top + BORD) liste.scrollBy(0, -12)
    else if (y > r.bottom - BORD && y < r.bottom) liste.scrollBy(0, 12)
  }
  const fin = () => { geste.current = null; setEnMain(null) }

  const poignee = (prise: Prise) => ({
    onPointerDown(e: PointerEvent<HTMLElement>) {
      e.currentTarget.setPointerCapture(e.pointerId)
      geste.current = { prise, x: e.clientX, y: e.clientY, bouge: false }
    },
    onPointerMove(e: PointerEvent) {
      const g = geste.current
      if (!g) return
      if (!g.bouge && Math.hypot(e.clientX - g.x, e.clientY - g.y) < SEUIL) return
      if (!g.bouge && g.prise.id === undefined) // on amène sa place sous les yeux
        document.querySelector(`[data-etage~="${g.prise.type}"]`)?.scrollIntoView({ block: 'center' })
      g.bouge = true
      defiler(e.clientY)
      setEnMain({ ...g.prise, x: e.clientX, y: e.clientY })
    },
    onPointerUp(e: PointerEvent) {
      const g = geste.current
      fin()
      if (!g) return
      if (!g.bouge) return toucher(g.prise)
      const sous = document.elementFromPoint(e.clientX, e.clientY)
      const etage = sous?.closest('[data-etage]')?.getAttribute('data-etage') ?? null
      const action = resultat(g.prise, etage, !!sous?.closest('.boite'))
      if (action) lacher(g.prise, action)
    },
    onPointerCancel: fin,
  })
  return { enMain, poignee }
}
