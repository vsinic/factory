// Ombres de contact et lumière rebondie, calculées à partir de l'image (24 rebonds, 12 pas).
export const PLEIN_ECRAN = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }'

export const REBONDS = `
uniform sampler2D tColor,tDepth,tNormal; uniform mat4 proj,inv; uniform vec3 sunDir; uniform vec2 res; varying vec2 v;
vec3 pos(vec2 u){ vec4 p=inv*vec4(u*2.-1., texture2D(tDepth,u).x*2.-1., 1.); return p.xyz/p.w; }
float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  if(texture2D(tDepth,v).x>.9999){ gl_FragColor=vec4(0,0,0,1); return; }
  vec3 P=pos(v), N=normalize(texture2D(tNormal,v).xyz*2.-1.);
  float a0=hash(v*res)*6.2831, j=hash(v*res+3.1);
  vec3 gi=vec3(0); const int K=24; float R=2.2;
  for(int i=0;i<K;i++){
    float t=(float(i)+j)/float(K), a=a0+float(i)*2.39996, rad=R*sqrt(t);
    vec4 c=proj*vec4(P+vec3(cos(a),sin(a),0.)*rad,1.); vec2 u=c.xy/c.w*.5+.5;
    if(u.x<0.||u.x>1.||u.y<0.||u.y>1.) continue;
    vec3 Q=pos(u), D=Q-P; float d=length(D); if(d<.05) continue; D/=d;
    vec3 NQ=normalize(texture2D(tNormal,u).xyz*2.-1.);
    float w=max(dot(N,D),0.)*max(dot(NQ,-D),0.)/(1.+d*d*.8);
    gi+=min(texture2D(tColor,u).rgb,vec3(2.))*w;
  }
  gi*=6.8/float(K);
  float sh=0.; const int S=12; float L=.55;
  if(dot(N,sunDir)>0.) for(int i=1;i<=S;i++){
    vec3 X=P+N*.015+sunDir*L*(float(i)-j*.5)/float(S);
    vec4 c=proj*vec4(X,1.); vec2 u=c.xy/c.w*.5+.5; float dz=pos(u).z-X.z;
    if(dz>.02 && dz<.45){ sh=1.-float(i)/float(S)*.6; break; }
  }
  gl_FragColor=vec4(gi, 1.-sh*.55);
}`

export const APPLIQUER = `
uniform sampler2D tDiffuse,tGI,tDepth; uniform vec2 res; varying vec2 v;
void main(){
  float z=texture2D(tDepth,v).x; vec4 s=vec4(0); float W=0.;
  for(int x=-3;x<=3;x++) for(int y=-3;y<=3;y++){
    vec2 u=v+vec2(x,y)*2.4/res;
    float w=exp(-abs(texture2D(tDepth,u).x-z)*3000.)*exp(-float(x*x+y*y)/8.);
    s+=texture2D(tGI,u)*w; W+=w;
  }
  s/=W; vec3 c=texture2D(tDiffuse,v).rgb; vec3 albedo=c/(max(max(c.r,c.g),c.b)+.25);
  gl_FragColor=vec4(c*s.a + s.rgb*albedo, 1.);
}`
