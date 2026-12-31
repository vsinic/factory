// Souris et doigts : un appui touche, glisser déplace la vue, deux doigts ou la molette zooment.
export interface Actions {
  toucher: (x: number, y: number) => void
  glisser: (dx: number, dy: number) => void
  zoomer: (facteur: number) => void
}
const SEUIL = 12 // pixels : un doigt bouge un peu en touchant

export function ecouterGestes(cible: HTMLElement, a: Actions): () => void {
  const doigts = new Map<number, { x: number; y: number }>()
  let depart = { x: 0, y: 0 }
  let bouge = false
  let multiple = false
  let ecart = 0

  const mesurer = () => {
    const [p, q] = [...doigts.values()]
    return Math.hypot(p.x - q.x, p.y - q.y)
  }
  const appui = (e: PointerEvent) => {
    if (e.button !== 0) return
    cible.setPointerCapture(e.pointerId)
    doigts.set(e.pointerId, { x: e.offsetX, y: e.offsetY })
    if (doigts.size === 1) {
      depart = { x: e.offsetX, y: e.offsetY }
      bouge = multiple = false
    } else if (doigts.size === 2) {
      multiple = true
      ecart = mesurer()
    }
  }
  const mouvement = (e: PointerEvent) => {
    const avant = doigts.get(e.pointerId)
    if (!avant) return
    const [x, y] = [e.offsetX, e.offsetY]
    doigts.set(e.pointerId, { x, y })
    if (multiple) {
      a.glisser((x - avant.x) / 2, (y - avant.y) / 2)
      if (doigts.size === 2) {
        const d = mesurer()
        if (ecart > 0) a.zoomer(d / ecart)
        ecart = d
      }
      return
    }
    if (!bouge && Math.hypot(x - depart.x, y - depart.y) < SEUIL) return
    a.glisser(bouge ? x - avant.x : x - depart.x, bouge ? y - avant.y : y - depart.y)
    bouge = true
  }
  const fin = (e: PointerEvent) => {
    if (!doigts.delete(e.pointerId) || doigts.size > 0) return
    if (!multiple && !bouge && e.type === 'pointerup') a.toucher(e.offsetX, e.offsetY)
  }
  const molette = (e: WheelEvent) => {
    e.preventDefault()
    a.zoomer(Math.exp(-e.deltaY * 0.0012))
  }

  const ecoutes: [string, (e: never) => void][] = [['pointerdown', appui], ['pointermove', mouvement], ['pointerup', fin], ['pointercancel', fin]]
  for (const [n, f] of ecoutes) cible.addEventListener(n, f as EventListener)
  cible.addEventListener('wheel', molette, { passive: false })
  return () => {
    for (const [n, f] of ecoutes) cible.removeEventListener(n, f as EventListener)
    cible.removeEventListener('wheel', molette)
  }
}
