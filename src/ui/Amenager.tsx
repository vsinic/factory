import { useState } from 'react'
import { annuler, apercu, choisirOutil, confirmer, fermerChantier, surChoix, useChantier } from '../etat/chantier'
import { usePartie } from '../etat/magasin'
import { NOM_MACHINE } from '../etat/noms'
import { machineEn, tapisEn } from '../sim/local'
import { abordable, prix } from '../sim/reserve'
import { Catalogue } from './Catalogue'
import { euros } from './format'

export function Amenager() {
  const { etat, local } = usePartie()
  const { outil, choix, deplace, cible, avant } = useChantier()
  const [liste, setListe] = useState(false)
  const machine = choix ? machineEn(local, ...choix) : undefined
  const tapis = choix ? tapisEn(local, ...choix) : undefined
  const enMain = deplace !== null ? local.machines.find(m => m.id === deplace)?.type : outil !== 'tapis' ? outil : null
  const action = (nom: string, faire: () => void, inactif = false, classe = 'secondaire') =>
    <button className={classe} disabled={inactif} onClick={faire}>{nom}</button>

  let corps
  if (enMain) corps = (
    <>
      <p><b>{NOM_MACHINE[enMain]}</b> : touche le sol pour choisir sa place.{deplace === null && !abordable(etat, local, enMain) && ' Pas assez d’argent.'}</p>
      <div className="choix">
        {action('Poser ici', confirmer, !cible || !apercu()?.possible, 'principal')}
        {action('Laisser tomber', () => choisirOutil(null))}
      </div>
    </>
  )
  else if (outil === 'tapis') corps = (
    <>
      <p>Glisse le doigt d’une machine à l’autre ({euros(prix('tapis'))} la case{(local.reserve?.tapis ?? 0) > 0 && `, ${local.reserve!.tapis} en réserve`}). Deux doigts pour bouger la vue.</p>
      {action('J’ai fini les tapis', () => choisirOutil(null))}
    </>
  )
  else if (liste) corps = <Catalogue choisir={t => { setListe(false); choisirOutil(t) }} fermer={() => setListe(false)} />
  else if (machine || tapis) corps = (
    <>
      <p><b>{machine ? NOM_MACHINE[machine.type] : 'Tapis'}</b></p>
      <div className="choix">
        {machine ? action('Déplacer', () => surChoix('deplacer')) : action('Tourner', () => surChoix('tourner'))}
        {action('Ranger', () => surChoix('ranger'))}
        {action(`Vendre ${euros(prix(machine?.type ?? 'tapis') / 2)}`, () => surChoix('vendre'))}
      </div>
    </>
  )
  else corps = (
    <>
      <p className="note">Touche une machine ou un tapis pour le déplacer, le ranger ou le vendre. Glisse pour bouger la vue.</p>
      <div className="choix">
        {action('+ Ajouter', () => setListe(true))}
        {action('Tracer des tapis', () => choisirOutil('tapis'))}
      </div>
    </>
  )
  return (
    <>
      <div className="ligne"><h2>Aménager</h2><button className="lien" disabled={!avant.length} onClick={annuler}>↶ Annuler</button></div>
      {corps}
      <button className="principal" onClick={fermerChantier}>Terminer</button>
    </>
  )
}
