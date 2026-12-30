import { usePartie } from '../etat/magasin'
import { NOM_LIEU } from '../etat/noms'
import { REGLES } from '../sim/donnees'
import { heure, pluriel } from './format'

export function Entete() {
  const { etat } = usePartie()
  const j = etat.phase === 'journee' ? etat.journee : null
  return (
    <header className="page entete">
      <h1>{etat.phase === 'hiver' ? `Hiver, après l’été ${etat.ete}` : `Été ${etat.ete}, jour ${etat.jour}/${REGLES.joursParEte}`}</h1>
      {j && <p>{NOM_LIEU[etat.lieu]}, {heure(j.minute)}<br />{j.file.length ? `${pluriel(j.file.length, 'client')} dans la file` : 'Personne dans la file'}</p>}
    </header>
  )
}
