import { useEffect, useRef } from 'react'
import { useFiche } from '../etat/fiche'
import { intervalle } from '../etat/horloge'
import { useMagasin } from '../etat/magasin'
import { aDessiner, useRegard, vueActive } from '../etat/regard'
import { offrirGouter } from '../sim/gestion'
import { ecouterGestes } from '../trois/gestes'
import { Monde } from '../trois/monde'
import { useQualite } from './qualite'

/** La partie de l'écran que les menus laissent libre. */
function zoneLibre(l: number, h: number) {
  const menu = document.querySelector('.menu')?.getBoundingClientRect()
  if (!menu) return { x: 0, y: 0, l, h }
  if (l < 700) {
    // sous l'en-tête, et sous les boutons des points de vente quand il y en a
    const haut = Math.max(0, ...[...document.querySelectorAll('.entete, .regard')].map(e => e.getBoundingClientRect().bottom))
    return { x: 8, y: haut, l: l - 16, h: Math.max(120, menu.top - haut) }
  }
  return { x: menu.right + 16, y: 70, l: Math.max(200, l - menu.right - 32), h: h - 90 }
}

export function Vue3D() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const parent = ref.current!
    const monde = new Monde(parent)
    const actualiser = () => {
      const { partie, vitesse } = useMagasin.getState()
      monde.actualiser(aDessiner(partie), intervalle(vitesse))
      requestAnimationFrame(redimensionner) // les boutons au-dessus ont pu apparaître
    }
    const redimensionner = () => {
      if (!parent.isConnected) return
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
      ecouterGestes(monde.toile, {
        toucher: (x, y) => {
          const client = monde.clientA(x, y)
          if (client === null) return useFiche.setState({ machine: monde.machineA(x, y) })
          const { agir, annoncer } = useMagasin.getState()
          if (agir(p => offrirGouter(vueActive(p.etat).etat, client))) annoncer('Une boule offerte : ce client reprend patience.')
        },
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
