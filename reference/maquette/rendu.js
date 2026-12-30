import * as THREE from 'three';

// ---------- textures procédurales ----------
let seed = 7; const rnd = () => (seed = (seed*16807) % 2147483647) / 2147483647;
function tex(draw, repeat=1, color=false) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); draw(g);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat,repeat); t.anisotropy = 8;
  if (color) t.colorSpace = THREE.SRGBColorSpace; return t;
}
const speckle = (base, amp, n, size) => g => { g.fillStyle = `rgb(${base},${base},${base})`; g.fillRect(0,0,512,512);
  for (let i=0;i<n;i++){ const v = base + (rnd()-.5)*amp|0; g.fillStyle=`rgba(${v},${v},${v},.7)`; const s=1+rnd()*size; g.beginPath(); g.arc(rnd()*512,rnd()*512,s,0,7); g.fill(); } };
const wood = g => { g.fillStyle='#d8d8d8'; g.fillRect(0,0,512,512);
  for (let i=0;i<150;i++){ const y=rnd()*512, v=130+rnd()*125|0; g.strokeStyle=`rgba(${v},${v},${v},.55)`; g.lineWidth=1+rnd()*5; g.beginPath(); g.moveTo(0,y); g.bezierCurveTo(170,y+rnd()*14-7,340,y+rnd()*14-7,512,y); g.stroke(); } };
const brushed = g => { g.fillStyle='#999'; g.fillRect(0,0,512,512); for(let i=0;i<2500;i++){ const v=90+rnd()*130|0; g.fillStyle=`rgba(${v},${v},${v},.35)`; g.fillRect(rnd()*512-100,rnd()*512,60+rnd()*200,1); } };
let T;
function textures() { return T ||= {
  grain: tex(speckle(210,110,14000,2.2), .45, true), grainB: tex(speckle(128,200,14000,2.2), .45),
  plaster: tex(speckle(232,36,3500,9), .3, true), plasterB: tex(speckle(128,120,6000,5), .5),
  wood: tex(wood, .55, true), woodB: tex(wood, .55), brushed: tex(brushed, .7),
  asphalt: tex(speckle(205,150,16000,2), .5, true), waves: tex(speckle(128,110,500,26), .28),
};}

// ---------- matériaux PBR ----------
const cache = {};
export function mat(c, o={}) {
  const k = c + JSON.stringify(o); if (cache[k]) return cache[k];
  const t = textures(); let p = {color:c, roughness:.55};
  const is = (...l) => l.includes(c);
  if (is('#d9dee6','#c9ced8','#eef2f6','#8b93a3','#777f8c')) p = {color:c, metalness:1, roughness:.34, roughnessMap:null, bumpMap:t.brushed, bumpScale:.25};
  else if (is('#d99a4e','#c99b6d','#9a6b47','#e8c497')) p = {color:c, roughness:.6, map:t.wood, bumpMap:t.woodB, bumpScale:1.2};
  else if (is('#f1d9a6')) p = {color:c, roughness:.95, map:t.grain, bumpMap:t.grainB, bumpScale:1.4};
  else if (is('#b9b3b8')) p = {color:'#8d8990', roughness:.9, map:t.asphalt, bumpMap:t.grainB, bumpScale:1.5};
  else if (is('#fffaf0','#ffe3cf','#fff1dc')) p = {color:c, roughness:.9, map:t.plaster, bumpMap:t.plasterB, bumpScale:.5};
  else if (is('#d96c4f','#b56b4a')) p = {color:c, roughness:.75, bumpMap:t.grainB, bumpScale:.8};
  else if (is('#fff4e0','#7fd0bd','#ff9d8f','#9fc9ec','#ef6f6c','#f5b83d','#3b6fa8','#c8443f','#3f8f6b')) p = {color:c, roughness:.32, clearcoat:1, clearcoatRoughness:.12};
  else if (is('#fbf1e0','#bfe3d6')) p = {color:c, roughness:.16, clearcoat:.6, clearcoatRoughness:.08, bumpMap:t.plasterB, bumpScale:.3};
  else if (is('#55bfd0')) p = {color:'#1f93a8', roughness:.09, metalness:.15, bumpMap:t.waves, bumpScale:7};
  else if (is('#9fd8ee','#bfe9f5','#cfe6fa')) p = {color:c, roughness:.05, metalness:.5};
  else if (is('#3d3a45','#4c4a58')) p = {color:c, roughness:.85, bumpMap:t.grainB, bumpScale:1};
  else if (is('#5f9e73')) p = {color:'#4e8f5c', roughness:.9, map:t.grain, bumpMap:t.grainB, bumpScale:2.5};
  else if (is('#ffb3c1','#fff1b8','#a8d86e','#a9764f','#ff8f7a','#c9a7e8')) p = {color:c, roughness:.5, sheen:.5, sheenColor:'#ffffff', bumpMap:t.grainB, bumpScale:2};
  else if (is('#e2423f')) p = {color:c, roughness:.35, clearcoat:.5, bumpMap:t.grainB, bumpScale:2};
  Object.assign(p, o); if (p.transparent) Object.assign(p, {roughness:.03, metalness:.1, depthWrite:false});
  delete p.roughnessMap;
  return cache[k] = new THREE.MeshPhysicalMaterial(p);
}
// UV en unités du monde, pour que le grain ait la même taille partout
export function uvBox(geo) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv; if (!uv || geo.type==='SphereGeometry' || geo.type==='CylinderGeometry') return;
  for (let i=0;i<p.count;i++){ const ax=Math.abs(n.getX(i)), ay=Math.abs(n.getY(i)), az=Math.abs(n.getZ(i));
    if (ay>=ax && ay>=az) uv.setXY(i,p.getX(i),p.getZ(i)); else if (ax>=az) uv.setXY(i,p.getZ(i),p.getY(i)); else uv.setXY(i,p.getX(i),p.getY(i)); }
}

// ---------- ciel (éclairage par image) et soleil ----------
export function setup(r, scene, which) {
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(50,48,32), new THREE.ShaderMaterial({side:THREE.BackSide,
    vertexShader:'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d; void main(){ float h=d.y;
      vec3 c = h>0. ? mix(vec3(1.0,.82,.62), vec3(.22,.45,.9), pow(h,.55)) : mix(vec3(.75,.55,.35), vec3(.28,.2,.14), -h);
      float s=max(dot(d,normalize(vec3(.25,.6,.75))),0.); c += vec3(1.,.85,.6)*(pow(s,600.)*30.+pow(s,12.)*.6); gl_FragColor=vec4(c,1.);}`})));
  // grands panneaux clairs : reflets sur l'inox et les vernis
  for (const [x,y,z] of [[30,22,-5],[-8,26,28]]) { const m=new THREE.Mesh(new THREE.PlaneGeometry(14,9), new THREE.MeshBasicMaterial({color:new THREE.Color(3,2.8,2.5)})); m.position.set(x,y,z); m.lookAt(0,0,0); env.add(m); }
  scene.environment = new THREE.PMREMGenerator(r).fromScene(env, .02).texture;
  scene.environmentIntensity = which==='camion' ? .72 : .62;
  const bg = document.createElement('canvas'); bg.width=4; bg.height=256; const g=bg.getContext('2d'), gr=g.createLinearGradient(0,0,0,256);
  gr.addColorStop(0,'#6fa9d8'); gr.addColorStop(1,'#f3dcc0'); g.fillStyle=gr; g.fillRect(0,0,4,256);
  scene.background = new THREE.CanvasTexture(bg); scene.background.colorSpace = THREE.SRGBColorSpace;
  const sun = new THREE.DirectionalLight('#ffd9a8', 3.3); which==='camion' ? sun.position.set(5,11,13) : sun.position.set(9,15,11);
  sun.castShadow = true; sun.shadow.mapSize.set(4096,4096); Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18});
  sun.shadow.radius=3; sun.shadow.bias=-.0003; sun.shadow.normalBias=.02; scene.add(sun);
  return sun;
}

// ---------- ombres de contact + lumière rebondie (espace écran) ----------
const quad = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
const gather = `
uniform sampler2D tColor,tDepth,tNormal; uniform mat4 proj,inv; uniform vec3 sunDir; uniform vec2 res; varying vec2 v;
vec3 pos(vec2 u){ vec4 p=inv*vec4(u*2.-1., texture2D(tDepth,u).x*2.-1., 1.); return p.xyz/p.w; }
float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  if(texture2D(tDepth,v).x>.9999){ gl_FragColor=vec4(0,0,0,1); return; }
  vec3 P=pos(v), N=normalize(texture2D(tNormal,v).xyz*2.-1.);
  float a0=hash(v*res)*6.2831, j=hash(v*res+3.1);
  // rebonds
  vec3 gi=vec3(0); const int K=80; float R=2.2;
  for(int i=0;i<K;i++){
    float t=(float(i)+j)/float(K), a=a0+float(i)*2.39996, rad=R*sqrt(t);
    vec4 c=proj*vec4(P+vec3(cos(a),sin(a),0.)*rad,1.); vec2 u=c.xy/c.w*.5+.5;
    if(u.x<0.||u.x>1.||u.y<0.||u.y>1.) continue;
    vec3 Q=pos(u), D=Q-P; float d=length(D); if(d<.05) continue; D/=d;
    vec3 NQ=normalize(texture2D(tNormal,u).xyz*2.-1.);
    float w=max(dot(N,D),0.)*max(dot(NQ,-D),0.)/(1.+d*d*.8);
    gi+=min(texture2D(tColor,u).rgb,vec3(2.))*w;
  }
  gi*=3.4/float(K)*2.;
  // ombre de contact : courte marche vers le soleil
  float sh=0.; const int S=40; float L=.55;
  if(dot(N,sunDir)>0.) for(int i=1;i<=S;i++){
    vec3 X=P+N*.015+sunDir*L*(float(i)-j*.5)/float(S);
    vec4 c=proj*vec4(X,1.); vec2 u=c.xy/c.w*.5+.5; float dz=pos(u).z-X.z;
    if(dz>.012 && dz<.45){ sh=1.-float(i)/float(S)*.6; break; }
  }
  gl_FragColor=vec4(gi, 1.-sh*.55);
}`;
const apply = `
uniform sampler2D tDiffuse,tGI,tDepth; uniform vec2 res; varying vec2 v;
void main(){
  float z=texture2D(tDepth,v).x; vec4 s=vec4(0); float W=0.;
  for(int x=-5;x<=5;x++) for(int y=-5;y<=5;y++){ vec2 u=v+vec2(x,y)*1.6/res; float w=exp(-abs(texture2D(tDepth,u).x-z)*3000.)*exp(-float(x*x+y*y)/18.); s+=texture2D(tGI,u)*w; W+=w; }
  s/=W; vec3 c=texture2D(tDiffuse,v).rgb; vec3 albedo=c/(max(max(c.r,c.g),c.b)+.25);
  gl_FragColor=vec4(c*s.a + s.rgb*albedo, 1.);
}`;

function lutTexture() { const n=33, d=new Uint8Array(n*n*n*4); let i=0;
  const cl=x=>Math.max(0,Math.min(1,x)), curve=x=>x*x*(3-2*x)*.32+x*.68;
  for(let b=0;b<n;b++) for(let g=0;g<n;g++) for(let r=0;r<n;r++){ let R=r/(n-1),G=g/(n-1),B=b/(n-1); const l=.213*R+.715*G+.072*B;
    R=curve(R); G=curve(G); B=curve(B);
    R+=.035*l-.012*(1-l); G+=.008*l+.004*(1-l); B+=-.04*l+.03*(1-l); // fin d'après-midi d'août
    const m=.213*R+.715*G+.072*B; R=m+(R-m)*1.08; G=m+(G-m)*1.08; B=m+(B-m)*1.08;
    d[i++]=cl(R)*255; d[i++]=cl(G)*255; d[i++]=cl(B)*255; d[i++]=255; }
  const t=new THREE.Data3DTexture(d,n,n,n); t.minFilter=t.magFilter=THREE.LinearFilter; t.unpackAlignment=1; t.needsUpdate=true; return t; }

export function render(r, scene, cam, sun, P) {
  const size = r.getDrawingBufferSize(new THREE.Vector2()); cam.updateMatrixWorld();
  // profondeur et normales
  const gbuf = new THREE.WebGLRenderTarget(size.x,size.y,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthTexture:new THREE.DepthTexture(size.x,size.y)});
  const hidden=[]; scene.traverse(o=>{ if(o.isMesh&&o.material.transparent){o.visible=false;hidden.push(o);} });
  const bg=scene.background; scene.background=null; scene.overrideMaterial=new THREE.MeshNormalMaterial({side:THREE.DoubleSide});
  r.setRenderTarget(gbuf); r.setClearColor('#8080ff'); r.clear(); r.render(scene,cam);
  scene.overrideMaterial=null; scene.background=bg; hidden.forEach(o=>o.visible=true);
  const hdr = () => new THREE.WebGLRenderTarget(size.x,size.y,{type:THREE.HalfFloatType,samples:4});
  const color = hdr(); r.setRenderTarget(color); r.render(scene,cam);
  const giT = new THREE.WebGLRenderTarget(size.x,size.y,{type:THREE.HalfFloatType});
  const gm = new THREE.ShaderMaterial({vertexShader:quad, fragmentShader:gather, uniforms:{tColor:{value:color.texture},tDepth:{value:gbuf.depthTexture},tNormal:{value:gbuf.texture},
    proj:{value:cam.projectionMatrix},inv:{value:cam.projectionMatrixInverse},res:{value:size},
    sunDir:{value:sun.position.clone().normalize().transformDirection(cam.matrixWorldInverse)}}});
  const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),gm), qs=new THREE.Scene(); q.frustumCulled=false; qs.add(q); r.setRenderTarget(giT); r.render(qs,cam); r.setRenderTarget(null);
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.0;
  const comp = new P.EffectComposer(r, hdr());
  comp.addPass(new P.RenderPass(scene,cam));
  const ap = new P.ShaderPass(new THREE.ShaderMaterial({vertexShader:quad, fragmentShader:apply, uniforms:{tDiffuse:{value:null},tGI:{value:giT.texture},tDepth:{value:gbuf.depthTexture},res:{value:size}}}), "tDiffuse");
  comp.addPass(ap);
  comp.addPass(new P.UnrealBloomPass(size.clone(), .32, .45, 1.15));
  comp.addPass(new P.OutputPass());
  comp.addPass(new P.LUTPass({lut:lutTexture(), intensity:1}));
  comp.render();
}
