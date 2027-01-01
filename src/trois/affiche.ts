// L'image finale façon affiche de 1960 : encres limitées, points d'imprimerie, grain, traits et grand soleil.
export const SOMMETS = 'varying vec2 uv0; void main(){ uv0 = uv; gl_Position = vec4(position.xy, 0., 1.); }'

export const FRAGMENT = `
precision highp float;
uniform sampler2D couleur, normales, profondeur;
uniform vec2 taille;
uniform float finesse, traits, gris;
varying vec2 uv0;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float bruit(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float bord(vec2 uv){
  vec2 d = 1.1 * finesse / taille; float z = texture2D(profondeur, uv).r; vec3 n = texture2D(normales, uv).rgb; float r = 0.;
  for (int i = 0; i < 4; i++) {
    vec2 o = i == 0 ? vec2(d.x, 0) : i == 1 ? vec2(-d.x, 0) : i == 2 ? vec2(0, d.y) : vec2(0, -d.y);
    r = max(r, step(.0018, abs(texture2D(profondeur, uv+o).r - z)));
    r = max(r, step(.45, length(texture2D(normales, uv+o).rgb - n)));
  }
  return r;
}
vec3 ciel(vec2 uv){
  vec2 c = vec2(.84, .80); float rapport = taille.x / taille.y;
  vec2 d = vec2((uv.x - c.x) * rapport, uv.y - c.y);
  float s = length(d), rayon = .11 * min(rapport, 1.);
  vec3 fond = mix(vec3(.95,.72,.27), vec3(.70,.72,.66), gris);
  if (s < rayon) return mix(vec3(.91,.36,.22), vec3(.93,.90,.82), gris);
  if (s > rayon * 1.25 && mod(atan(d.y, d.x) * 9., 2.) < 1.) fond = mix(fond, vec3(.93,.62,.30), .55 * (1. - gris));
  return fond;
}
vec3 encre(vec3 c){
  vec3 p[10];
  p[0]=vec3(.96,.91,.78); p[1]=vec3(.91,.36,.22); p[2]=vec3(.96,.71,.24); p[3]=vec3(.13,.36,.45); p[4]=vec3(.36,.66,.62);
  p[5]=vec3(.20,.17,.22); p[6]=vec3(.55,.62,.33); p[7]=vec3(.93,.62,.48); p[8]=vec3(.58,.35,.22); p[9]=vec3(.73,.84,.76);
  vec3 s = mix(vec3(dot(c, vec3(.3,.6,.1))), c, 1.35);
  float d = 9.; vec3 r = c;
  for (int i = 0; i < 10; i++) { vec3 e = s - p[i]; float v = dot(e*e, vec3(.3,.5,.2)); if (v < d) { d = v; r = p[i]; } }
  return r;
}
void main(){
  vec2 px = uv0 * taille / finesse;
  vec4 t = texture2D(couleur, uv0);
  vec3 c = pow(max(t.rgb / max(t.a, .001), 0.), vec3(1./2.2));
  float l = dot(c, vec3(.3,.6,.1));
  c = mix(ciel(uv0), encre(c), t.a);
  vec2 q = mat2(.866, .5, -.5, .866) * px;
  float point = length(fract(q / 6.) - .5);
  if (t.a > .5 && point < (1. - l) * .42 - .08) c *= .74;
  c *= .94 + .09 * bruit(px / 1.6);
  if (traits > .5) c = mix(c, vec3(.20,.17,.22), bord(uv0) * .55);
  gl_FragColor = vec4(c, 1.);
}`
