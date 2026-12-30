import { useEffect, useState } from 'react'
import { fermerChantier, ouvrirChantier, useChantier } from './etat/chantier'
import { useHorloge } from './etat/horloge'
import { usePartie } from './etat/magasin'
import { useSynchro, type Synchro } from './etat/synchro'
import { Amenager } from './ui/Amenager'
import { Carnet } from './ui/Carnet'
import { Conflit } from './ui/Conflit'
import { Entete } from './ui/Entete'
import { FicheMachine } from './ui/FicheMachine'
import { Hiver } from './ui/Hiver'
import { HorsLigne } from './ui/HorsLigne'
import { Journee } from './ui/Journee'
import { Matin } from './ui/Matin'
import { Messages } from './ui/Messages'
import { NouvellePartie } from './ui/NouvellePartie'
import { Pastilles } from './ui/Pastilles'
import { useQualite } from './ui/qualite'
import { Soir } from './ui/Soir'
import { Vue3D } from './ui/Vue3D'

const ECRANS = { matin: Matin, journee: Journee, soir: Soir, hiver: Hiver }

export function App({ synchro }: { synchro: Synchro }) {
  const { etat } = usePartie()
  const pret = useSynchro(s => s.pret)
  const conflit = useSynchro(s => s.conflit)
  const chantier = useChantier(s => s.ouvert)
  const { qualite, basculer } = useQualite()
  const [fenetre, setFenetre] = useState<'carnet' | 'nouvelle' | null>(null)
  useHorloge(pret && conflit === null)
  const peutAmenager = etat.chapitre === 2 && (etat.phase === 'matin' || etat.phase === 'journee')
  useEffect(() => { if (!peutAmenager) fermerChantier() }, [peutAmenager])

  if (!pret) return <p className="chargement">Chargement…</p>
  const Ecran = ECRANS[etat.phase]
  return (
    <>
      <Vue3D />
      <div className="colonne">
        <Entete />
        <main className={`page menu ${etat.phase === 'hiver' ? 'large' : ''}`}>
          {chantier ? <Amenager /> : <Ecran />}
          {peutAmenager && !chantier && <button className="secondaire" onClick={ouvrirChantier}>Aménager le labo</button>}
          <footer>
            <button className="lien" onClick={() => setFenetre('carnet')}>Carnet</button>
            <button className="lien" onClick={basculer}>Image {qualite === 'haute' ? 'détaillée' : 'légère'}</button>
            <button className="lien" onClick={() => setFenetre('nouvelle')}>Nouvelle partie</button>
          </footer>
        </main>
      </div>
      <div className="haut-droite"><HorsLigne /><Pastilles /></div>
      <Messages />
      {!chantier && <FicheMachine />}
      {fenetre === 'carnet' && <Carnet fermer={() => setFenetre(null)} />}
      {fenetre === 'nouvelle' && <NouvellePartie fermer={() => setFenetre(null)} />}
      <Conflit synchro={synchro} />
    </>
  )
}
