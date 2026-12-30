import { useMagasin, type Vitesse } from '../etat/magasin'

const CHOIX: [Vitesse, string][] = [[0, 'Pause'], [1, '×1'], [3, '×3'], [8, '×8']]

export function Vitesses() {
  const vitesse = useMagasin(s => s.vitesse)
  const regler = useMagasin(s => s.regler)
  return (
    <div className="choix">
      {CHOIX.map(([v, nom]) => (
        <button key={v} className="secondaire" aria-pressed={vitesse === v} onClick={() => regler(v)}>{nom}</button>
      ))}
    </div>
  )
}
