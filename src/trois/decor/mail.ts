// La boutique du mail, entre les maisons à colombages et les platanes.
import type * as THREE from 'three'
import { boite, fusionner, groupe } from '../formes'
import { devanture } from './devanture'
import { guirlande } from './loisirs'
import { flaneur, mouette } from './faune'
import { landaise, platane } from './marche'
import { parasol } from './elements'
import { socle } from './outils'

export function decorMail(): THREE.Group {
  const g = groupe(null)
  socle(g, '#e5dec7')
  for (const [x, l, c] of [[-6.6, 2.8, '#ee3b3b'], [-3.5, 2.6, '#5e7350'], [5, 2.4, '#33555e'], [7.4, 2, '#ee3b3b']] as const) landaise(g, x, -3.4, l, c)
  for (let i = 0; i < 16; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) boite(g, 0.95, 0.03, 0.95, '#fbf3db', -7.6 + i * 1.01, 0.015, -1.4 + j * 0.98, 0)
  devanture(g, '#fbe1cf', '#ee3b3b', 'GLACIER DU MAIL')
  for (const [x, z] of [[-6.8, 1], [-4, 0.4], [6.6, 0.6], [7.6, 4.6], [-7.6, 4.6]]) platane(g, x, z, 0.9)
  parasol(g, -4.6, 5, '#ee3b3b', false); parasol(g, 5, 5.2, '#33555e', false)
  const d = fusionner(g)
  guirlande(d, -6.8, -2.2, 2.7, 1.2); guirlande(d, 3.6, 7.6, 2.7, 1.2)
  flaneur(d, [-7, 3.4], [-2.5, 5.4], '#ffffff', 22, 0.2, true)
  flaneur(d, [7, 3.6], [1, 5.6], '#33555e', 26, 0.6)
  mouette(d, 0, 4.6, -3, 3.5, 0.4, 1)
  return d
}
