import { useState } from 'react'
import { usePartie } from '../etat/magasin'
import { useSynchro, type Synchro } from '../etat/synchro'
import { euros } from './format'

export function Conflit({ synchro }: { synchro: Synchro }) {
  const conflit = useSynchro(s => s.conflit)
  const horsLigne = useSynchro(s => s.horsLigne)
  const { etat } = usePartie()
  const [occupe, setOccupe] = useState(false)
  if (conflit === null) return null
  const choisir = async (f: () => Promise<void>) => {
    setOccupe(true)
    await f()
    setOccupe(false)
  }
  return (
    <div className="voile">
      <div className="page fiche" role="alertdialog" aria-label="Deux parties">
        <h2>Une autre partie est sur le serveur</h2>
        <p>Tu as joué sur un autre appareil. Ici : été {etat.ete}, jour {etat.jour}, {euros(etat.argent)}. L’autre partie sera perdue.</p>
        {horsLigne && <p className="note">Le serveur ne répond pas. Réessaie dans un instant.</p>}
        <button className="principal" disabled={occupe} onClick={() => choisir(synchro.prendreServeur)}>Prendre celle du serveur</button>
        <button className="secondaire" disabled={occupe} onClick={() => choisir(synchro.garderCelleCi)}>Garder celle-ci</button>
      </div>
    </div>
  )
}
