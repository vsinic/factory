// Les encres de l'affiche : chaque matière, une fois éclairée, prend la plus proche.
// Fait dans la matière elle-même, pour que les bords restent lissés.
const vec = (h: string) => `vec3(${[0, 2, 4].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(',')})`
const ENCRES = [
  'b6dbf7', 'fbf3db', 'e5dec7', 'a9c8cc', '849fa6', '526a6e', '33555e', 'a6bd96', '5e7350', '2f382b',
  'ad735e', '6e3b29', 'bd9462', '8e3434', 'ee3b3b', 'ff9469', 'ffc800', 'd69e88', 'ffffff', 'fbe1cf', '141414',
]

const liste = ENCRES.map((h, i) => `p[${i}]=${vec(h)};`).join(' ')

export const ENCRER = `#include <opaque_fragment>
{
  vec3 p[${ENCRES.length}]; ${liste}
  vec3 c = pow(max(gl_FragColor.rgb, 0.), vec3(1./2.2)); float d = 9.; vec3 r = c;
  for (int i = 0; i < ${ENCRES.length}; i++) { vec3 e = c - p[i]; float v = dot(e*e, vec3(.3,.5,.2)); if (v < d) { d = v; r = p[i]; } }
  gl_FragColor.rgb = pow(r, vec3(2.2));
}`
