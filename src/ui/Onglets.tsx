import { usePartie } from '../etat/magasin'
import { analyser } from '../sim/analyse'
import { AMELIORATIONS, COMPETENCES, PLACES_EQUIPE, SALARIES } from '../sim/donnees'
import { disponible, prixAmelioration } from '../sim/gestion'

export type Onglet = 'vente' | 'labo' | 'atelier' | 'equipe' | 'talents'
const NOMS: [Onglet, string][] = [['vente', 'Vente'], ['labo', 'Labo'], ['atelier', 'Atelier'], ['equipe', 'Équipe'], ['talents', 'Talents']]

export function Onglets({ actif, choisir }: { actif: Onglet; choisir: (o: Onglet) => void }) {
  const { etat, local } = usePartie()
  const aFaire: Record<Onglet, boolean> = {
    vente: false,
    labo: etat.chapitre === 2 && (local.machines.some(m => m.alerte || m.panne > 0) || analyser(etat, local).malReliees.length > 0),
    atelier: AMELIORATIONS.some(a => (prixAmelioration(etat, a.id) ?? Infinity) <= etat.argent),
    equipe: etat.equipe.length < PLACES_EQUIPE[etat.chapitre] && SALARIES.some(s => disponible(etat, s) && !etat.equipe.includes(s.id)),
    talents: COMPETENCES.some(c => !etat.competences.includes(c.id) && c.cout <= etat.etoiles && (!c.requiert || etat.competences.includes(c.requiert))),
  }
  return (
    <nav className="onglets">
      {NOMS.filter(([id]) => id !== 'labo' || etat.chapitre === 2).map(([id, nom]) => (
        <button key={id} aria-pressed={actif === id} onClick={() => choisir(id)}>
          {nom}{aFaire[id] && <i className="point" title="Quelque chose à prendre" />}
        </button>
      ))}
    </nav>
  )
}
