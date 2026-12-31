// Ce qui est en réserve se repose gratuitement ; le reste s'achète.
import { LOCAL, MACHINES } from './donnees'
import type { Etat, Local, Piece } from './types'

export const prix = (quoi: Piece) =>
  quoi === 'tapis' ? LOCAL.prixTapis : quoi === 'repartiteur' || quoi === 'fusion' ? LOCAL.prixSorte : MACHINES[quoi].prix
export const abordable = (e: Etat, l: Local, quoi: Piece) => (l.reserve?.[quoi] ?? 0) > 0 || e.argent >= prix(quoi)

/** La réserve sert d'abord : on ne paie que ce qu'on n'a pas. */
export function payer(e: Etat, l: Local, quoi: Piece, montant: number) {
  if ((l.reserve?.[quoi] ?? 0) > 0) l.reserve![quoi]!--
  else e.argent -= montant
}
