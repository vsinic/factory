import { createRoot } from 'react-dom/client'
import { App } from './App'
import { graineAleatoire, useMagasin } from './etat/magasin'
import { ecrire, lire } from './etat/sauvegarde'
import { creerSynchro } from './etat/synchro'
import { creerPartie } from './sim/partie'
import './styles.css'

const PAUSE_ENTRE_ENVOIS = 5000

const sauvee = lire()
useMagasin.getState().remplacer(sauvee ?? creerPartie(graineAleatoire()))
const synchro = creerSynchro((...a) => fetch(...a))
void synchro.demarrer(sauvee !== null)
setInterval(() => void synchro.envoyerSiBesoin(), PAUSE_ENTRE_ENVOIS)
document.addEventListener('visibilitychange', () => {
  const { partie, changements } = useMagasin.getState()
  if (!document.hidden) void synchro.verifier(true)
  else {
    if (changements > 0) ecrire(partie)
    void synchro.envoyerSiBesoin()
  }
})

createRoot(document.getElementById('root')!).render(<App synchro={synchro} />)
