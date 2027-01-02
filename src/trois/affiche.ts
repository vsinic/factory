// L'image finale façon affiche de voyage : aplats sans traits, ciel bleu pâle, soleil jaune, nuages plats.
export const SOMMETS = 'varying vec2 uv0; void main(){ uv0 = uv; gl_Position = vec4(position.xy, 0., 1.); }'

const vec = (h: string) => `vec3(${[0, 2, 4].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(',')})`

export const FRAGMENT = `
precision highp float;
uniform sampler2D couleur;
uniform vec2 taille;
uniform float gris, temps;
varying vec2 uv0;
/* un nuage : des bosses posées sur un dessous bien plat */
float nuage(vec2 p, vec2 c, float t){
  vec2 q = (p - c) / t;
  float d = min(min(length(q) - 1., length(q - vec2(1.2, -.25)) - .75), length(q + vec2(1.15, .35)) - .65);
  d = min(d, max(abs(q.x) - 3.2, abs(q.y + .68) - .16));
  return step(d, 0.) * step(-.84, q.y);
}
float mouette(vec2 p, vec2 c, float t){
  vec2 q = (p - c) / t; q.x = abs(q.x);
  return step(abs(q.y - (.3 + .25 * sin(temps * 5. + c.x * 40.)) * sin(q.x * 3.14159)), .14 * (1. - q.x * .6)) * step(q.x, 1.);
}
vec3 ciel(vec2 uv){
  float rapport = taille.x / taille.y;
  vec2 p = vec2(uv.x * rapport, uv.y);
  vec3 fond = mix(${vec('b6dbf7')}, vec3(.70,.74,.77), gris);
  if (length(p - vec2(.84 * rapport, .81)) < .09 * min(rapport, 1.)) fond = mix(${vec('ffc800')}, fond, gris * .9);
  float large = rapport + .24;
  float n = max(nuage(p, vec2(mod(.70 * rapport + temps * .007, large) - .12, .775), .03), nuage(p, vec2(mod(.17 * rapport + temps * .012, large) - .12, .70), .022));
  fond = mix(fond, vec3(.95,.98,.99), n);
  p.x += sin(temps * .21) * .03; p.y += sin(temps * .33) * .008;
  float m = max(mouette(p, vec2(.80 * rapport, .69), .022), max(mouette(p, vec2(.90 * rapport, .66), .015), mouette(p, vec2(.86 * rapport, .63), .013)));
  return mix(fond, vec3(1.), m);
}
void main(){
  vec4 t = texture2D(couleur, uv0);
  vec3 c = pow(max(t.rgb / max(t.a, .001), 0.), vec3(1./2.2));
  gl_FragColor = vec4(mix(ciel(uv0), c, t.a), 1.);
}`
