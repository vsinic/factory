import { useEffect, useRef } from 'react'
import { apercu, toucher, tracer, useChantier } from '../etat/chantier'
import { intervalle } from '../etat/horloge'
import { useMagasin } from '../etat/magasin'
import { aDessiner, surCamion, useRegard } from '../etat/regard'
import { offrirGouter } from '../sim/gestion'
import { vueCamion } from '../sim/tournee'
import { ecouterGestes } from '../trois/gestes'
import { Monde } from '../trois/monde'
import type { Case } from '../trois/repere'
import { useQualite } from './qualite'

/** La partie de l'écran que les menus laissent libre. */
function zoneLibre(l: number, h: number) {
  const menu = document.querySelector('.menu')?.getBoundingClientRect()
  if (!menu) return { x: 0, y: 0, l, h }
  if (l < 700) {
    const haut = document.querySelector('.entete')?.getBoundingClientRect().bottom ?? 0
    return { x: 8, y: haut, l: l - 16, h: Math.max(120, menu.top - haut) }
  }
  return { x: menu.right + 16, y: 70, l: Math.max(200, l - menu.right - 32), h: h - 90 }
}

/** En train de choisir : la machine dessinée sous le doigt. En train de poser : la case du sol. */
function caseVisee(monde: Monde, x: number, y: number): Case | null {
  const { outil, deplace } = useChantier.getState()
  if (!outil && deplace === null) {
    const id = monde.machineA(x, y)
    const m = useMagasin.getState().partie.local.machines.find(a => a.id === id)
    if (m) return [m.x, m.y]
  }
  return monde.caseA(x, y)
}

export function Vue3D() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const parent = ref.current!
    const monde = new Monde(parent)
    const actualiser = () => {
      const { partie, vitesse } = useMagasin.getState()
      monde.actualiser(aDessiner(partie), intervalle(vitesse))
    }
    const redimensionner = () => {
      const { clientWidth: l, clientHeight: h } = parent
      monde.redimensionner(l, h, zoneLibre(l, h))
    }
    monde.qualite(useQualite.getState().qualite)
    actualiser()
    redimensionner()
    monde.cadrage.recentrer()

    const observateur = new ResizeObserver(redimensionner)
    observateur.observe(parent)
    const menu = document.querySelector('.menu')
    if (menu) observateur.observe(menu)
    const arrets = [
      useMagasin.subscribe(actualiser),
      useRegard.subscribe(actualiser),
      useQualite.subscribe(s => monde.qualite(s.qualite)),
      useChantier.subscribe((s, avant) => {
        if (s.ouvert !== avant.ouvert) actualiser()
        if (s.ouvert) monde.surligner(apercu())
        else if (avant.ouvert) monde.surligner(null)
      }),
      ecouterGestes(monde.toile, {
        outilActif: () => useChantier.getState().outil === 'tapis',
        viser: () => {},
        tracer: (x, y) => tracer(monde.caseA(x, y)),
        toucher: (x, y) => {
          // on vise la machine dessinée sous le doigt, sinon la case du sol
          if (useChantier.getState().ouvert) return toucher(caseVisee(monde, x, y))
          const client = monde.clientA(x, y)
          if (client === null) return useChantier.setState({ machine: monde.machineA(x, y) })
          const { agir, annoncer } = useMagasin.getState()
          if (agir(p => offrirGouter(surCamion(p.etat) ? vueCamion(p.etat) : p.etat, client))) annoncer('Une boule offerte : ce client reprend patience.')
        },
        quitter: () => useChantier.setState({ derniere: null, traceEnCours: false }),
        glisser: (dx, dy) => { monde.cadrage.glisser(dx, dy); monde.redessiner() },
        zoomer: f => { monde.cadrage.zoomer(f); monde.redessiner() },
      }),
    ]
    return () => {
      observateur.disconnect()
      arrets.forEach(a => a())
      monde.detruire()
    }
  }, [])
  return <div className="vue" ref={ref} />
}
