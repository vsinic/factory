// Les matières de l'affiche : des aplats à deux tons. Les couleurs sont ensuite ramenées aux encres (effets.ts).
import * as THREE from 'three'
import { ENCRER } from './encres'
import { TEMPS } from './vie'

/** Ce que le vent agite : houppiers et oyats (amplitude). */
const VENT: Record<string, number> = { '#5e7350': 0.07, '#a6bd96': 0.08, '#9fae5c': 0.09, '#c2bf6e': 0.09 }


type Options = THREE.MeshToonMaterialParameters
const cache = new Map<string, THREE.MeshToonMaterial>()
let tons: THREE.DataTexture | undefined
function deuxTons(): THREE.DataTexture {
  if (tons) return tons
  tons = new THREE.DataTexture(new Uint8Array([190, 255]), 2, 1, THREE.RedFormat)
  tons.needsUpdate = true
  return tons
}

export function mat(couleur: string, options: Options = {}): THREE.MeshToonMaterial {
  const cle = couleur + JSON.stringify(options)
  const deja = cache.get(cle)
  if (deja) return deja
  const p: Options = { color: couleur, gradientMap: deuxTons(), ...options }
  if (p.transparent) p.depthWrite = false
  const m = new THREE.MeshToonMaterial(p)
  const vent = VENT[couleur]
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', ENCRER)
    if (!vent) return
    s.uniforms.temps = TEMPS
    s.vertexShader = 'uniform float temps;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float phase = position.x * .7 + position.z * .9;
      transformed.x += sin(temps * 1.7 + phase) * ${vent.toFixed(3)} + sin(temps * 3.9 + phase * 2.3) * ${(vent * 0.35).toFixed(3)};
      transformed.z += cos(temps * 1.3 + phase) * ${(vent * 0.6).toFixed(3)};`)
  }
  m.customProgramCacheKey = () => `encres${vent ?? ''}`
  cache.set(cle, m)
  return m
}
