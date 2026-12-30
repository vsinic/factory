import type { Etat } from '../sim/types'

export interface PageCarnet { titre: string; texte: string }

const PAGES: (PageCarnet & { visible: (e: Etat) => boolean })[] = [
  {
    titre: 'Pour toi', visible: () => true,
    texte: 'La camionnette tousse un peu le matin, mais elle démarre. Va là où il y a du monde, garde toujours un bac d’avance, et souris. Le reste viendra. Mamie Jeanne.',
  },
  {
    titre: 'Le premier hiver', visible: e => e.ete > 1 || e.phase === 'hiver',
    texte: 'L’hiver, à Vieux-Boucau, on entend l’océan depuis la cuisine. C’est le moment de compter les sous et de rêver plus grand.',
  },
  {
    titre: 'Vanille', visible: e => e.chapitre === 2,
    texte: 'Une gousse fendue, du lait bien frais, et surtout de la patience : le mix doit mûrir. La glace qui sort de la turbine n’attend pas, elle. File vite au froid !',
  },
  {
    titre: 'Fraise', visible: e => e.competences.includes('carnet1'),
    texte: 'Les fraises du matin, jamais celles de la veille. Écrase-les à la fourchette, il doit rester des morceaux.',
  },
  {
    titre: 'Chocolat', visible: e => e.competences.includes('carnet2'),
    texte: 'Une pincée de sel dans le cacao. Ton grand-père n’a jamais deviné, alors garde-le pour toi.',
  },
  {
    titre: 'La recette secrète', visible: e => e.competences.includes('carnet3'),
    texte: 'Il n’y a pas d’ingrédient secret, mon petit. Les gens reviennent parce qu’on se souvient de leur parfum préféré.',
  },
]

export const pages = (e: Etat) => PAGES.map(p => (p.visible(e) ? { titre: p.titre, texte: p.texte } : null))
