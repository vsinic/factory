// Ce qui est en réserve se repose gratuitement ; le reste s'achète.
import { LOCAL, MACHINES } from './donnees'
import type { Etat, Local, TypeMachine } from './types'

export const prix = (quoi: TypeMachine | 'tapis') => quoi === 'tapis' ? LOCAL.prixTapis : MACHINES[quoi].prix
export const abordable = (e: Etat, l: Local, quoi: TypeMachine | 'tapis') => (l.reserve?.[quoi] ?? 0) > 0 || e.argent >= prix(quoi)

/** La réserve sert d'abord : on ne paie que ce qu'on n'a pas. */
export function payer(e: Etat, l: Local, quoi: TypeMachine | 'tapis', montant: number) {
  if ((l.reserve?.[quoi] ?? 0) > 0) l.reserve![quoi]!--
  else e.argent -= montant
}
