import { useMagasin, usePartie } from '../etat/magasin'
import { present } from '../sim/bonus'
import { PLACES_EQUIPE, SALARIES } from '../sim/donnees'
import { disponible, engager, remercier } from '../sim/gestion'
import { euros } from './format'

export function Equipe() {
  const { etat } = usePartie()
  const agir = useMagasin(s => s.agir)
  const places = PLACES_EQUIPE[etat.chapitre]
  const ouvert = etat.phase === 'journee'
  return (
    <>
      <h2>L’équipe</h2>
      <p className="note">
        {etat.equipe.length} / {places} {places > 1 ? 'places' : 'place'}{etat.chapitre === 1 && ', 3 dans le petit local'}. Le salaire est payé chaque matin.
        {ouvert && ' Tu pourras changer l’équipe ce soir.'}
      </p>
      <section className="liste">
        {SALARIES.map(s => {
          const engage = etat.equipe.includes(s.id)
          if (!engage && !disponible(etat, s)) {
            return <p className="tachee" key={s.id}>{s.nom}, {s.metier} : {etat.chapitre < s.chapitre ? 'viendra au petit local' : `arrive le jour ${s.des}`}</p>
          }
          return (
            <div className="achat" key={s.id}>
              <div>
                <b>{s.nom}</b>, {s.metier}
                <small className="plus">{s.qualite}</small>
                <small className="moins">{s.defaut}</small>
                {engage && !present(etat, s.id) && <small><b>Pas là aujourd’hui</b> (pas de salaire)</small>}
              </div>
              <button
                className="secondaire" aria-pressed={engage} disabled={ouvert || (!engage && etat.equipe.length >= places)}
                onClick={() => agir(p => (engage ? remercier(p.etat, s.id) : engager(p.etat, s.id)))}
              >
                {engage ? 'Remercier' : 'Engager'}<small>{euros(s.salaire)} / jour</small>
              </button>
            </div>
          )
        })}
      </section>
    </>
  )
}
