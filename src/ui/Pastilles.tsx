import { usePartie } from '../etat/magasin'
import { NOM_METEO } from '../etat/noms'
import { METEO } from '../sim/donnees'
import { euros } from './format'

export function Pastilles() {
  const { etat } = usePartie()
  return (
    <div className="pastilles">
      <span className="pastille" aria-label="Argent">{euros(etat.argent)}</span>
      {etat.phase !== 'hiver' && <span className="pastille">{NOM_METEO[etat.meteo]}, {METEO[etat.meteo].temperature} °C</span>}
      <span className="pastille" aria-label="Étoiles">★ {etat.etoiles}</span>
    </div>
  )
}
