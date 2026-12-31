// Souris et doigts : glisser déplace la vue (ou dessine si un outil est actif), deux doigts ou la molette zooment.
export interface Actions {
  outilActif: () => boolean
  viser: (x: number, y: number) => void // survol, ou doigt posé
  tracer: (x: number, y: number) => void // glissé avec un outil
  toucher: (x: number, y: number) => void // appui court, ou relâché avec un outil
  quitter: () => void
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
      a.viser(e.offsetX, e.offsetY)
    } else if (doigts.size === 2) {
      multiple = true
      ecart = mesurer()
      a.quitter()
    }
  }
  const mouvement = (e: PointerEvent) => {
    const avant = doigts.get(e.pointerId)
    const [x, y] = [e.offsetX, e.offsetY]
    if (!avant) return a.viser(x, y)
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
    if (a.outilActif()) {
      if (!bouge) a.tracer(depart.x, depart.y)
      a.tracer(x, y)
    } else a.glisser(bouge ? x - avant.x : x - depart.x, bouge ? y - avant.y : y - depart.y)
    bouge = true
  }
  const fin = (e: PointerEvent) => {
    if (!doigts.delete(e.pointerId)) return
    if (doigts.size > 0) return
    if (!multiple && e.type === 'pointerup' && (!bouge || a.outilActif())) a.toucher(e.offsetX, e.offsetY)
    if (e.pointerType !== 'mouse') a.quitter()
  }
  const molette = (e: WheelEvent) => {
    e.preventDefault()
    a.zoomer(Math.exp(-e.deltaY * 0.0012))
  }

  const ecoutes: [string, (e: never) => void][] = [
    ['pointerdown', appui], ['pointermove', mouvement], ['pointerup', fin], ['pointercancel', fin],
    ['pointerleave', () => { if (doigts.size === 0) a.quitter() }],
  ]
  for (const [n, f] of ecoutes) cible.addEventListener(n, f as EventListener)
  cible.addEventListener('wheel', molette, { passive: false })
  return () => {
    for (const [n, f] of ecoutes) cible.removeEventListener(n, f as EventListener)
    cible.removeEventListener('wheel', molette)
  }
}
