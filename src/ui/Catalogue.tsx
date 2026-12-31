import { usePartie } from '../etat/magasin'
import { NOM_MACHINE } from '../etat/noms'
import { MACHINES } from '../sim/donnees'
import { abordable } from '../sim/reserve'
import type { TypeMachine } from '../sim/types'
import { euros } from './format'
import { recette } from './recette'

/** Ce qu'on peut ajouter : d'abord ce qui dort en réserve, sinon on achète. */
export function Catalogue({ choisir, fermer }: { choisir: (t: TypeMachine) => void; fermer: () => void }) {
  const { etat, local } = usePartie()
  return (
    <>
      <div className="choix outils">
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
