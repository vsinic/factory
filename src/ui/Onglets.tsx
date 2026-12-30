import { usePartie } from '../etat/magasin'
import { AMELIORATIONS, COMPETENCES, PLACES_EQUIPE, SALARIES } from '../sim/donnees'
import { disponible, prixAmelioration } from '../sim/gestion'

export type Onglet = 'vente' | 'atelier' | 'equipe' | 'talents'
const NOMS: [Onglet, string][] = [['vente', 'Vente'], ['atelier', 'Atelier'], ['equipe', 'Équipe'], ['talents', 'Talents']]

export function Onglets({ actif, choisir }: { actif: Onglet; choisir: (o: Onglet) => void }) {
  const { etat } = usePartie()
  const aFaire: Record<Onglet, boolean> = {
    vente: false,
    atelier: AMELIORATIONS.some(a => (prixAmelioration(etat, a.id) ?? Infinity) <= etat.argent),
    equipe: etat.equipe.length < PLACES_EQUIPE[etat.chapitre] && SALARIES.some(s => disponible(etat, s) && !etat.equipe.includes(s.id)),
    talents: COMPETENCES.some(c => !etat.competences.includes(c.id) && c.cout <= etat.etoiles && (!c.requiert || etat.competences.includes(c.requiert))),
  }
  return (
    <nav className="onglets">
      {NOMS.map(([id, nom]) => (
        <button key={id} aria-pressed={actif === id} onClick={() => choisir(id)}>
          {nom}{aFaire[id] && <i className="point" title="Quelque chose à prendre" />}
        </button>
      ))}
    </nav>
  )
}
