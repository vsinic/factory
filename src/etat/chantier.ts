// L'aménagement du labo au doigt : toucher choisit, rien n'est créé sans « Poser ici », et tout s'annule.
import { create } from 'zustand'
import { ajuster, deplacer, peutAller, ranger, tourner } from '../sim/amenagement'
import { MACHINES } from '../sim/donnees'
import { demolir, libre, machineEn, poserMachine, poserTapis, tapisEn } from '../sim/local'
import { peutPoserSorte } from '../sim/sortes'
import { poserSorte } from '../sim/sortes'
import { abordable } from '../sim/reserve'
import type { Partie } from '../sim/partie'
import type { Sorte, TypeMachine } from '../sim/types'
import { chemin, direction, type Case } from '../trois/repere'
import { useMagasin } from './magasin'

/** null : on touche pour choisir. 'tapis' : on glisse pour tracer. Une machine : on cherche où la poser. */
export type Outil = 'tapis' | Sorte | TypeMachine
export const estSorte = (o: Outil | null): o is Sorte => o === 'repartiteur' || o === 'fusion'
interface Chantier {
  ouvert: boolean
  outil: Outil | null
  choix: Case | null // élément touché
  deplace: number | null // machine en cours de déplacement
  cible: Case | null // emplacement proposé, en attente de « Poser ici »
  machine: number | null // fiche ouverte
  derniere: Case | null // dernière case du tracé en cours
  avant: { local: string; argent: number }[] // pour « Annuler »
  traceEnCours: boolean // un glissé ne compte que pour une annulation
}
const REPOS = { outil: null, choix: null, deplace: null, cible: null, derniere: null, traceEnCours: false }
export const useChantier = create<Chantier>()(() => ({ ouvert: false, machine: null, avant: [], ...REPOS }))

const c = () => useChantier.getState()
const m = () => useMagasin.getState()

export function ouvrirChantier(): void {
  m().regler(0)
  useChantier.setState({ ...REPOS, ouvert: true, machine: null, avant: [] })
}
export function fermerChantier(): void {
  if (!c().ouvert) return
  useChantier.setState({ ...REPOS, ouvert: false, avant: [] })
  m().regler(1)
}
export const choisirOutil = (outil: Outil | null) => useChantier.setState({ ...REPOS, outil })

/** Fait une modification et la retient pour « Annuler ». */
function modifier(f: (p: Partie) => boolean, retenir = true): boolean {
  const { etat, local } = m().partie
  const photo = { local: JSON.stringify(local), argent: etat.argent }
  if (!m().agir(f)) return false
  const paye = photo.argent - etat.argent
  const [passe, dernier] = [c().avant.slice(0, -1), c().avant.at(-1)]
  if (retenir || !dernier) useChantier.setState({ avant: [...c().avant.slice(-29), { local: photo.local, argent: paye }] })
  else useChantier.setState({ avant: [...passe, { local: dernier.local, argent: dernier.argent + paye }] }) // suite du même tracé
  return true
}

export function annuler(): void {
  const dernier = c().avant.at(-1)
  if (!dernier) return
  m().agir(p => {
    Object.assign(p.local, { reserve: {} }, JSON.parse(dernier.local))
    p.etat.argent += dernier.argent
  })
  useChantier.setState({ ...REPOS, outil: c().outil, avant: c().avant.slice(0, -1) })
}

/** Coin haut-gauche d'une machine pour qu'elle soit posée autour de la case visée. */
export function coin(type: TypeMachine, [x, y]: Case): Case {
  const { l, h } = MACHINES[type]
  return [x - Math.floor((l - 1) / 2), y - Math.floor((h - 1) / 2)]
}

const deplacee = () => m().partie.local.machines.find(x => x.id === c().deplace)

/** L'emplacement proposé pour ce qu'on a en main, et s'il convient. */
function propose() {
  const { outil, cible, deplace } = c()
  const { etat, local } = m().partie
  if (!cible) return null
  if (estSorte(outil)) {
    return { x: cible[0], y: cible[1], l: 1, h: 1, possible: peutPoserSorte(local, ...cible) && abordable(etat, local, outil) }
  }
  const machine = deplace !== null ? deplacee() : undefined
  const type = machine?.type ?? (outil !== 'tapis' ? outil : null)
  if (!type) return null
  const { l, h } = MACHINES[type]
  const rentre = (x: number, y: number) => machine ? peutAller(local, machine, x, y) : libre(local, x, y, l, h)
  const trouve = ajuster(...coin(type, cible), l, h, rentre)
  const [x, y] = trouve ?? coin(type, cible)
  return { x, y, l, h, possible: !!trouve && (!!machine || abordable(etat, local, type)) }
}

/** Le rectangle à surligner : l'emplacement proposé, sinon l'élément choisi. */
export function apercu() {
  const { choix } = c()
  const { local } = m().partie
  const ici = propose()
  if (ici || !choix) return ici
  const sous = machineEn(local, ...choix)
  if (sous) return { x: sous.x, y: sous.y, l: MACHINES[sous.type].l, h: MACHINES[sous.type].h, possible: true }
  return tapisEn(local, ...choix) ? { x: choix[0], y: choix[1], l: 1, h: 1, possible: true } : null
}

/** Appui court. Ne crée jamais rien. */
export function toucher(vise: Case | null): void {
  const { outil, deplace } = c()
  useChantier.setState({ derniere: null, traceEnCours: false })
  if (outil === 'tapis' || !vise) return
  if (outil || deplace !== null) return useChantier.setState({ cible: vise })
  const { local } = m().partie
  useChantier.setState({ choix: machineEn(local, ...vise) || tapisEn(local, ...vise) ? vise : null })
}

/** « Poser ici » : valide l'emplacement proposé. */
export function confirmer(): void {
  const { outil, deplace } = c()
  const ici = propose()
  if (!ici?.possible || outil === 'tapis') return
  const { x, y } = ici
  if (deplace !== null) modifier(p => deplacer(p.local, deplace, x, y))
  else if (estSorte(outil)) modifier(p => poserSorte(p.etat, p.local, outil, x, y))
  else if (outil) modifier(p => poserMachine(p.etat, p.local, outil, x, y))
  useChantier.setState({ ...REPOS })
}

export function surChoix(action: 'deplacer' | 'ranger' | 'vendre' | 'tourner'): void {
  const { choix } = c()
  if (!choix) return
  if (action === 'deplacer') return useChantier.setState({ deplace: machineEn(m().partie.local, ...choix)?.id ?? null, choix: null })
  modifier(p => action === 'ranger' ? ranger(p.local, ...choix) : action === 'tourner' ? tourner(p.local, ...choix) : demolir(p.etat, p.local, ...choix))
  if (action !== 'tourner') useChantier.setState({ choix: null })
}

/** Glissé avec l'outil tapis : chaque tapis pointe vers la case suivante. */
export function tracer(vise: Case | null): void {
  if (c().outil !== 'tapis' || !vise) return
  const { derniere } = c()
  if (!derniere) return useChantier.setState({ derniere: vise })
  let avant = derniere
  for (const suivante of chemin(derniere, vise)) {
    const dir = direction(avant, suivante)
    const { local } = m().partie
    const poser = ([x, y]: Case) => {
      if (modifier(p => poserTapis(p.etat, p.local, x, y, dir), !c().traceEnCours)) useChantier.setState({ traceEnCours: true })
      else if (!tapisEn(local, x, y) && libre(local, x, y, 1, 1)) m().annoncer('Pas assez d’argent.')
    }
    if (!machineEn(local, ...avant)) poser(avant)
    if (!machineEn(local, ...suivante) && !tapisEn(local, ...suivante)) poser(suivante)
    avant = suivante
  }
  useChantier.setState({ derniere: avant })
}
