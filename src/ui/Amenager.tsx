import { fermerChantier, useChantier, type Outil } from '../etat/chantier'
import { usePartie } from '../etat/magasin'
import { NOM_MACHINE } from '../etat/noms'
import { LOCAL, MACHINES } from '../sim/donnees'
import type { Dir, TypeMachine } from '../sim/types'
import { euros } from './format'

// à l'écran, la vue est tournée : l'est de la grille part vers le bas à droite
const FLECHES: [Dir, string, string][] = [['O', '↖', 'haut gauche'], ['N', '↗', 'haut droite'], ['S', '↙', 'bas gauche'], ['E', '↘', 'bas droite']]
const AIDE: Record<'tapis' | 'demolir', string> = {
  tapis: 'Glisse d’une machine à l’autre pour les relier. Un simple appui pose un tapis dans la direction choisie.',
  demolir: 'Touche un tapis ou une machine : la moitié du prix est remboursée.',
}
const AIDE_MACHINE: Record<TypeMachine, string> = {
  pasteurisateur: 'Prépare le mix tout seul, puis le pose sur un tapis voisin.',
  cuve: 'Reçoit le mix et le laisse mûrir une heure.',
  turbine: 'Transforme le mix mûr en glace molle, qui fond si elle traîne.',
  froid: 'Reçoit la glace molle et la durcit en bac.',
  vitrine: 'Reçoit les bacs : 20 boules de plus à vendre.',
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
      <p className="note">Deux doigts ou la molette pour zoomer.</p>
      <button className="principal" onClick={fermerChantier}>Terminer</button>
    </>
  )
}
