// Passage entre les cases de la grille et le monde 3D.

/** Centre [X, Z] d'un objet de l × h cases dont le coin haut-gauche est (x, y). */
export const centre = (x: number, y: number, l = 1, h = 1): [number, number] => [
  x - 5.5 + (l - 1) / 2,
  y - 4.5 + (h - 1) / 2,
]
