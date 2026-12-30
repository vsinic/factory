import { useState } from 'react'
import { allerA, donner, partieDeCote, retrouver } from '../etat/debug'
import { useMagasin } from '../etat/magasin'
import { ETAPES } from '../sim/etapes'

export function Debug({ fermer }: { fermer: () => void }) {
  const annoncer = useMagasin(s => s.annoncer)
  const [deCote] = useState(partieDeCote)
  return (
    <div className="voile">
      <div className="page fiche" role="dialog" aria-label="Menu debug">
        <h2>Menu debug</h2>
        {deCote
          ? <button className="coup" onClick={() => { retrouver(); fermer() }}>Retrouver ma vraie partie</button>
          : <p className="note">Ta partie est mise de côté sur cet appareil. Tu la retrouveras ici.</p>}
        <h3>Commencer à une étape</h3>
        <div className="etapes-debug">
          {ETAPES.map(e => (
            <button
              key={e.id} className="secondaire"
              onClick={() => { if (allerA(e)) fermer(); else annoncer('Impossible de mettre ta partie de côté.') }}
            >
              {e.nom}<small>{e.detail}</small>
            </button>
          ))}
        </div>
        <h3>Dans la partie en cours</h3>
        <div className="choix">
          <button className="secondaire" onClick={() => donner(100_000, 0)}>+ 1 000 €</button>
          <button className="secondaire" onClick={() => donner(0, 5)}>+ 5 ★</button>
        </div>
        <button className="principal" onClick={fermer}>Fermer</button>
      </div>
    </div>
  )
}
