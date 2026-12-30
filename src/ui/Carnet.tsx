import { usePartie } from '../etat/magasin'
import { pages } from './textes'

export function Carnet({ fermer }: { fermer: () => void }) {
  const { etat } = usePartie()
  return (
    <div className="page fiche cahier" role="dialog" aria-label="Carnet">
      <h2>Le carnet de Mamie Jeanne</h2>
      {pages(etat).map((p, i) => p
        ? <section key={i}><h3>{p.titre}</h3><p>{p.texte}</p></section>
        : <p key={i} className="tachee">Page tachée, illisible pour l’instant</p>)}
      <button className="principal" onClick={fermer}>Fermer</button>
    </div>
  )
}
