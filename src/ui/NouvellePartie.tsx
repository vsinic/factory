import { graineAleatoire, useMagasin } from '../etat/magasin'

export function NouvellePartie({ fermer }: { fermer: () => void }) {
  const nouvelle = useMagasin(s => s.nouvelle)
  return (
    <div className="page fiche" role="dialog" aria-label="Nouvelle partie">
      <h2>Recommencer ?</h2>
      <p>Ta partie actuelle sera effacée sur tous tes appareils.</p>
      <button className="principal" onClick={() => { nouvelle(graineAleatoire()); fermer() }}>Effacer et recommencer</button>
      <button className="secondaire" onClick={fermer}>Garder ma partie</button>
    </div>
  )
}
