import { fermerChantier, useChantier, type Outil } from '../etat/chantier'
import { usePartie } from '../etat/magasin'
import { NOM_MACHINE } from '../etat/noms'
import { LOCAL, MACHINES } from '../sim/donnees'
import type { Dir, TypeMachine } from '../sim/types'
import { euros } from './format'
import { recette } from './recette'

// à l'écran, la vue est tournée : l'est de la grille part vers le bas à droite
const FLECHES: [Dir, string, string][] = [['O', '↖', 'haut gauche'], ['N', '↗', 'haut droite'], ['S', '↙', 'bas gauche'], ['E', '↘', 'bas droite']]
const AIDE: Record<'tapis' | 'demolir', string> = {
  tapis: 'Glisse d’une machine à l’autre pour les relier. Un simple appui pose un tapis dans la direction choisie.',
  demolir: 'Touche un tapis ou une machine : la moitié du prix est remboursée.',
}
const AIDE_MACHINE: Record<TypeMachine, string> = {
  lait: 'Livre du lait sur un tapis qui part de lui.',
  sucre: 'Livre du sucre sur un tapis qui part de lui.',
  arome: 'Livre des arômes. Touche-le ensuite pour choisir le parfum.',
  pasteurisateur: 'Il lui faut du lait et du sucre.',
  cuve: 'Il lui faut du mix.',
  turbine: 'Il lui faut du mix mûr et un arôme.',
  froid: 'Il lui faut de la glace molle.',
  vitrine: 'Il lui faut de la glace dure.',
}

export function Amenager() {
  const { etat } = usePartie()
  const { outil, dir } = useChantier()
  const bouton = (o: Outil, nom: string, prix?: number) => (
    <button key={o} className="secondaire" aria-pressed={outil === o} disabled={prix !== undefined && etat.argent < prix} onClick={() => useChantier.setState({ outil: o, derniere: null })}>
      {nom}{prix !== undefined && <small>{euros(prix)}</small>}
    </button>
  )
  return (
    <>
      <h2>Aménager le labo</h2>
      <div className="choix outils">
        {bouton('tapis', 'Tapis', LOCAL.prixTapis)}
        {(Object.keys(MACHINES) as TypeMachine[]).map(t => bouton(t, NOM_MACHINE[t], MACHINES[t].prix))}
        {bouton('demolir', 'Démolir')}
      </div>
      {outil === 'tapis' && (
        <div className="choix fleches">
          {FLECHES.map(([d, signe, nom]) => (
            <button key={d} className="secondaire" aria-pressed={dir === d} aria-label={`Vers le ${nom}`} onClick={() => useChantier.setState({ dir: d })}>{signe}</button>
          ))}
        </div>
      )}
      {outil && <p className="note">{outil === 'tapis' || outil === 'demolir' ? AIDE[outil] : AIDE_MACHINE[outil]}</p>}
      {outil && outil !== 'tapis' && outil !== 'demolir' && <p className="note"><b>{recette(etat, outil)}</b></p>}
      <p className="note">Deux doigts ou la molette pour zoomer.</p>
      <button className="principal" onClick={fermerChantier}>Terminer</button>
    </>
  )
}
