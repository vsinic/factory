import { usePartie } from '../etat/magasin'
import { camionSorti, useRegard } from '../etat/regard'

/** Pour passer de la boutique à la camionnette pendant la journée. */
export function Regard() {
  const { etat } = usePartie()
  const camion = useRegard(s => s.camion)
  if (!camionSorti(etat)) return null
  return (
    <div className="page regard">
      <button aria-pressed={!camion} onClick={() => useRegard.setState({ camion: false })}>Boutique <b>{etat.journee?.file.length ?? 0}</b></button>
      <button aria-pressed={camion} onClick={() => useRegard.setState({ camion: true })}>Camionnette <b>{etat.tournee.journee?.file.length ?? 0}</b></button>
    </div>
  )
}
