import { useEffect, useRef, useState } from 'react'
import { fermerChantier, useChantier } from './etat/chantier'
import { useHorloge } from './etat/horloge'
import { usePartie } from './etat/magasin'
import { useRegard } from './etat/regard'
import { useSynchro, type Synchro } from './etat/synchro'
import { useAideLabo } from './ui/aide'
import { AideLabo } from './ui/AideLabo'
import { Amenager } from './ui/Amenager'
import { Atelier } from './ui/Atelier'
import { Carnet } from './ui/Carnet'
import { Conflit } from './ui/Conflit'
import { Debug } from './ui/Debug'
import { Entete } from './ui/Entete'
import { Equipe } from './ui/Equipe'
import { FicheMachine } from './ui/FicheMachine'
import { Hiver } from './ui/Hiver'
import { HorsLigne } from './ui/HorsLigne'
import { Journee } from './ui/Journee'
import { Labo } from './ui/Labo'
import { Matin } from './ui/Matin'
import { Messages } from './ui/Messages'
import { NouvellePartie } from './ui/NouvellePartie'
import { Onglets, type Onglet } from './ui/Onglets'
import { Pastilles } from './ui/Pastilles'
import { useQualite } from './ui/qualite'
import { Regard } from './ui/Regard'
import { Soir } from './ui/Soir'
import { Talents } from './ui/Talents'
import { Vue3D } from './ui/Vue3D'

const PAGES = { atelier: Atelier, equipe: Equipe, talents: Talents }
const ECRANS = { matin: Matin, journee: Journee, soir: Soir, hiver: Hiver }

export function App({ synchro }: { synchro: Synchro }) {
  const { etat } = usePartie()
  const pret = useSynchro(s => s.pret)
  const conflit = useSynchro(s => s.conflit)
  const chantier = useChantier(s => s.ouvert)
  const [onglet, setOnglet] = useState<Onglet>('vente')
  const { qualite, basculer } = useQualite()
  const [fenetre, setFenetre] = useState<'carnet' | 'nouvelle' | 'debug' | null>(null)
  const menu = useRef<HTMLElement>(null)
  useEffect(() => { menu.current?.scrollTo(0, 0) }, [onglet, etat.phase, chantier])
  useHorloge(pret && conflit === null)
  const peutAmenager = etat.chapitre === 2 && (etat.phase === 'matin' || etat.phase === 'journee')
  useEffect(() => { if (!peutAmenager) fermerChantier() }, [peutAmenager])

  const aide = useAideLabo(pret && etat.chapitre === 2)
  const page = etat.chapitre === 1 && onglet === 'labo' ? 'vente' : onglet // nouvelle partie
  useEffect(() => { if (onglet === 'labo') useRegard.setState({ camion: false }) }, [onglet])

  if (!pret) return <p className="chargement">Chargement…</p>
  const Ecran = page === 'vente' ? ECRANS[etat.phase] : page === 'labo' ? null : PAGES[page]
  return (
    <>
      <Vue3D />
      <div className="colonne">
        <Entete />
        {page !== 'labo' && !chantier && <Regard />}
        <main ref={menu} className={`page menu ${etat.phase === 'hiver' && onglet === 'vente' || onglet === 'talents' ? 'large' : ''}`}>
          {chantier ? <Amenager /> : Ecran ? <Ecran /> : <Labo aide={aide.ouvrir} />}
          {page !== 'vente' && !chantier && etat.phase === 'journee' && <button className="principal" onClick={() => setOnglet('vente')}>Retour à la vente</button>}
          <footer>
            <button className="lien" onClick={() => setFenetre('carnet')}>Carnet</button>
            <button className="lien" onClick={basculer}>Image {qualite === 'haute' ? 'détaillée' : 'légère'}</button>
            <button className="lien" onClick={() => setFenetre('nouvelle')}>Nouvelle partie</button>
            <button className="lien" onClick={() => setFenetre('debug')}>Debug</button>
          </footer>
        </main>
        {!chantier && <Onglets actif={page} choisir={setOnglet} />}
      </div>
      <div className="haut-droite"><HorsLigne /><Pastilles /></div>
      <Messages />
      {!chantier && <FicheMachine />}
      {fenetre === 'carnet' && <Carnet fermer={() => setFenetre(null)} />}
      {fenetre === 'nouvelle' && <NouvellePartie fermer={() => setFenetre(null)} />}
      {fenetre === 'debug' && <Debug fermer={() => setFenetre(null)} />}
      {aide.ouverte && <AideLabo fermer={aide.fermer} />}
      <Conflit synchro={synchro} />
    </>
  )
}
