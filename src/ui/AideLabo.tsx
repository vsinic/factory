import { LOCAL, REGLES } from '../sim/donnees'
import { euros } from './format'

const parBoule = (prix: number, boules: number) => euros(Math.round(prix / boules))

export function AideLabo({ fermer }: { fermer: () => void }) {
  return (
    <div className="voile">
      <div className="page fiche" role="dialog" aria-label="Comment marche le labo">
        <h2>Ton labo fabrique ta glace</h2>
        <p>Une boule de vanille maison coûte <b>{parBoule(LOCAL.coutRecette.vanille, LOCAL.boulesParLot)}</b>, contre {parBoule(REGLES.prixBac, REGLES.boulesParBac)} en bac. Tout se fait seul, tant que la boutique est ouverte.</p>
        <ol className="etapes">
          <li><b>Pasteurisateur</b> : achète les ingrédients et prépare le mélange. Touche-le pour choisir le parfum.</li>
          <li><b>Cuve</b> : le mélange repose.</li>
          <li><b>Turbine</b> : il devient de la glace molle.</li>
          <li><b>Cellule de froid</b> : la glace durcit. Garde le tapis court avant elle, sinon la glace fond !</li>
          <li><b>Vitrine</b> : 20 boules de plus à vendre.</li>
        </ol>
        <p><b>Pour produire plus :</b> trouve l’étape la plus lente dans l’onglet Labo, ajoute la même machine, puis glisse le doigt d’une machine à l’autre pour poser les tapis.</p>
        <button className="principal" onClick={fermer}>Compris</button>
      </div>
    </div>
  )
}
