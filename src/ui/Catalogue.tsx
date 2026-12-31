import { usePartie } from '../etat/magasin'
import { NOM_MACHINE, NOM_SORTE } from '../etat/noms'
import { MACHINES } from '../sim/donnees'
import { abordable, prix } from '../sim/reserve'
import type { Sorte, TypeMachine } from '../sim/types'
import { euros } from './format'
import { recette } from './recette'

/** Ce qu'on peut ajouter : d'abord ce qui dort en réserve, sinon on achète. */
export function Catalogue({ choisir, fermer }: { choisir: (t: TypeMachine | Sorte) => void; fermer: () => void }) {
  const { etat, local } = usePartie()
  return (
    <>
      <div className="choix outils">
        {(Object.keys(NOM_SORTE) as Sorte[]).map(s => (
          <button key={s} className="secondaire" disabled={!abordable(etat, local, s)} onClick={() => choisir(s)}>
            {NOM_SORTE[s]}<small>{(local.reserve?.[s] ?? 0) > 0 ? `${local.reserve![s]} en réserve` : euros(prix(s))}</small>
          </button>
        ))}
        {(Object.keys(MACHINES) as TypeMachine[]).map(t => {
          const reserve = local.reserve?.[t] ?? 0
          return (
            <button key={t} className="secondaire" title={recette(etat, t)} disabled={!abordable(etat, local, t)} onClick={() => choisir(t)}>
              {NOM_MACHINE[t]}<small>{reserve > 0 ? `${reserve} en réserve` : euros(MACHINES[t].prix)}</small>
            </button>
          )
        })}
      </div>
      <button className="secondaire" onClick={fermer}>Retour</button>
    </>
  )
}
