import { usePartie } from '../etat/magasin'
import { useRegard, vueActive, vues } from '../etat/regard'

/** Pour passer d'un point de vente à l'autre. */
export function Regard() {
  const { etat } = usePartie()
  useRegard(s => s.vue)
  const liste = vues(etat)
  if (liste.length < 2) return null
  const active = vueActive(etat).id
  return (
    <div className="page regard">
      {liste.map(v => (
        <button key={v.id} aria-pressed={v.id === active} onClick={() => useRegard.setState({ vue: v.id })}>
          {v.nom}{etat.phase === 'journee' && <> <b>{v.etat.journee?.file.length ?? 0}</b></>}
        </button>
      ))}
    </div>
  )
}
