// Les matières de l'affiche : des aplats à deux tons. Les couleurs sont ensuite ramenées aux encres (effets.ts).
import * as THREE from 'three'
import { ENCRER } from './encres'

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
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', ENCRER) }
  m.customProgramCacheKey = () => 'encres'
  cache.set(cle, m)
  return m
}
