// La ligne de production offerte à l'achat du local.
import { poserMachine, poserTapis } from './local'
import type { Dir, Etat, Local } from './types'

/** La ligne offerte avec le local : trois arrivages, puis pasteurisateur → cuve → turbine → froid → vitrine. */
export function installerLigneDeDepart(e: Etat, l: Local): void {
  const argent = e.argent
  e.argent = 10_000_000
  const tapis = (x: number, y: number, dir: Dir) => poserTapis(e, l, x, y, dir)
  poserMachine(e, l, 'lait', 0, 1)
  tapis(1, 1, 'E'); tapis(2, 1, 'E')
  poserMachine(e, l, 'sucre', 0, 4)
  tapis(1, 4, 'E'); tapis(2, 4, 'E'); tapis(3, 4, 'N'); tapis(3, 3, 'N')
  poserMachine(e, l, 'pasteurisateur', 3, 1)
  tapis(5, 1, 'E'); tapis(6, 1, 'E')
  poserMachine(e, l, 'cuve', 7, 1)
  tapis(7, 3, 'S'); tapis(7, 4, 'S')
  poserMachine(e, l, 'turbine', 7, 5)
  poserMachine(e, l, 'arome', 10, 5)
  tapis(9, 5, 'O')
  tapis(7, 6, 'S'); tapis(7, 7, 'O'); tapis(6, 7, 'O')
  poserMachine(e, l, 'froid', 4, 7)
  tapis(3, 7, 'O')
  poserMachine(e, l, 'vitrine', 0, 7)
  e.argent = argent
}
