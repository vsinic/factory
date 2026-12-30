// Le ciel éclaire la scène et se reflète dans l'inox et les vernis (éclairage par image).
import * as THREE from 'three'
import type { Meteo } from '../sim/types'
import { toile } from './textures'

const FRAGMENT = `varying vec3 d; void main(){ float h=d.y;
  vec3 c = h>0. ? mix(vec3(1.0,.82,.62), vec3(.22,.45,.9), pow(h,.55)) : mix(vec3(.75,.55,.35), vec3(.28,.2,.14), -h);
  float s=max(dot(d,normalize(vec3(.25,.6,.75))),0.);
  c += vec3(1.,.85,.6)*(pow(s,600.)*30.+pow(s,12.)*.6); gl_FragColor=vec4(c,1.);}`

function environnement(rendu: THREE.WebGLRenderer): THREE.Texture {
  const s = new THREE.Scene()
  s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: FRAGMENT,
  })))
  for (const [x, y, z] of [[30, 22, -5], [-8, 26, 28]]) {
    const matiere = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.8, 2.5) })
    const panneau = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), matiere)
    panneau.position.set(x, y, z)
    panneau.lookAt(0, 0, 0)
    s.add(panneau)
  }
  const generateur = new THREE.PMREMGenerator(rendu)
  const texture = generateur.fromScene(s, 0.02).texture
  generateur.dispose()
  return texture
}

function degrade(haut: string, bas: string): THREE.Texture {
  const t = toile(4, 256, g => {
    const d = g.createLinearGradient(0, 0, 0, 256)
    d.addColorStop(0, haut)
    d.addColorStop(1, bas)
    g.fillStyle = d
    g.fillRect(0, 0, 4, 256)
  })
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

const SOLEIL: Record<Meteo, number> = { canicule: 4, soleil: 3.3, nuageux: 2.2, orage: 1.2 }

export class Ciel {
  readonly soleil = new THREE.DirectionalLight('#ffd9a8', 3.3)
  private readonly fonds = { beau: degrade('#6fa9d8', '#f3dcc0'), gris: degrade('#8fa1ad', '#c9ccca') }

  constructor(private readonly scene: THREE.Scene, rendu: THREE.WebGLRenderer) {
    scene.environment = environnement(rendu)
    const s = this.soleil
    s.castShadow = true
    Object.assign(s.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 45 })
    s.shadow.radius = 3
    s.shadow.bias = -0.0003
    s.shadow.normalBias = 0.02
    scene.add(s)
  }

  /** Taille de la carte d'ombres. */
  ombres(taille: number): void {
    this.soleil.shadow.mapSize.set(taille, taille)
    this.soleil.shadow.map?.dispose()
    this.soleil.shadow.map = null
  }

  regler(meteo: Meteo, chapitre: 1 | 2): void {
    if (chapitre === 1) this.soleil.position.set(5, 11, 13)
    else this.soleil.position.set(9, 15, 11)
    this.soleil.intensity = SOLEIL[meteo]
    this.scene.background = meteo === 'orage' ? this.fonds.gris : this.fonds.beau
    this.scene.environmentIntensity = (chapitre === 1 ? 0.72 : 0.62) * (meteo === 'orage' ? 0.75 : 1)
  }
}
