import { useMagasin, usePartie } from '../etat/magasin'
import { POINTS } from '../sim/donnees'
import { acheterPoint, manqueAvant, possede } from '../sim/points'
import { euros } from './format'

/** Acheter d'autres camionnettes et boutiques. */
export function Agrandir() {
  const { etat } = usePartie()
  const agir = useMagasin(s => s.agir)
  return (
    <section className="liste">
      <h3>De nouveaux points de vente</h3>
      <p className="note">Ils vendent ton stock en même temps que la boutique : pense à agrandir le labo.{etat.phase === 'journee' && ' Achat possible une fois la journée finie.'}</p>
      {POINTS.map(m => {
        const eu = possede(etat, m.id)
        const avant = manqueAvant(etat, m.id)
        return (
          <div className="achat" key={m.id}>
            <div>
              <b>{m.nom}</b>
              <small>{avant ? `Après la ${avant.nom.toLowerCase()}` : `${euros(m.charges)} par jour${m.type === 'camion' ? ', plus l’emplacement' : ''}`}{m.attrait > 1 && `, ${Math.round((m.attrait - 1) * 100)} % de monde en plus`}</small>
            </div>
            <button className="secondaire" disabled={eu || !!avant || etat.argent < m.prix || etat.phase === 'journee'} onClick={() => agir(p => acheterPoint(p.etat, m.id))}>
              {eu ? 'À toi' : euros(m.prix)}
            </button>
          </div>
        )
      })}
    </section>
  )
}
