import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {LUTPass} from 'three/addons/postprocessing/LUTPass.js';
import {setup, mat, uvBox, render} from './rendu.js';
const which = location.hash.slice(1) || 'camion';
const W = innerWidth, H = innerHeight;
const r = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
r.setPixelRatio(devicePixelRatio); r.setSize(W,H);
document.body.appendChild(r.domElement);
const scene = new THREE.Scene();
const V = which==='camion' ? 8.6 : 7.6;
const cam = new THREE.OrthographicCamera(-V*W/H, V*W/H, V, -V, 0.1, 200);
cam.position.set(30, 25, 30); cam.lookAt(0, which==='camion'?0.6:0.9, 0);
const sun = setup(r, scene, which);
function add(geo, c, x,y,z, parent=scene, o) { const m = new THREE.Mesh(geo, mat(c,o)); uvBox(geo); m.position.set(x,y,z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
const box = (w,h,d,c,x,y,z,p,rad=0.12,o) => add(new RoundedBoxGeometry(w,h,d,3,Math.min(rad,w/2.01,h/2.01,d/2.01)), c, x,y,z, p, o);
const cyl = (a,b,h,c,x,y,z,p,o,n=28) => add(new THREE.CylinderGeometry(a,b,h,n), c, x,y,z, p, o);
const ball = (s,c,x,y,z,p,o) => add(new THREE.SphereGeometry(s,28,20), c, x,y,z, p, o);
const group = (x,y,z,ry=0) => { const g = new THREE.Group(); g.position.set(x,y,z); g.rotation.y=ry; scene.add(g); return g; };

function person(x,z,shirt,skin='#f2c39b',hair='#5a3b2a',y=0, apron) {
  const g = group(x,y,z, Math.PI/5);
  cyl(.19,.25,.55,shirt,0,.48,0,g); ball(.19,shirt,0,.75,0,g);
  for (const s of [-.1,.1]) cyl(.07,.07,.22,'#4d5a72',s,.11,0,g);
  ball(.24,skin,0,1.08,0,g);
  const h = add(new THREE.SphereGeometry(.255,24,12,0,Math.PI*2,0,Math.PI/2.1), hair, 0,1.11,-.02, g); h.rotation.x=-.3;
  for (const s of [-.08,.08]) ball(.028,'#2b2b33',s,1.08,.23,g);
  if (apron) box(.3,.42,.06,apron,0,.52,.22,g,.03);
}
function cone(x,y,z,s,flavors,p=scene) {
  const g = new THREE.Group(); g.position.set(x,y,z); g.scale.setScalar(s); p.add(g);
  const c = add(new THREE.ConeGeometry(.32,.8,24), '#d99a4e', 0,.4,0, g); c.rotation.x = Math.PI;
  flavors.forEach((f,i)=>ball(.34-.03*i,f,0,.9+i*.38,0,g));
}
function pine(x,z,s=1) { const g = group(x,0,z); g.scale.setScalar(s);
  cyl(.13,.19,1.9,'#9a6b47',0,.95,0,g);
  [[0,2.05,0,.85],[.5,1.8,.2,.55],[-.45,1.85,-.2,.6]].forEach(([a,b,c,d])=>{const m=ball(d,'#5f9e73',a,b,c,g); m.scale.y=.62;});
}
function parasol(x,z,c1) { const g=group(x,0,z); cyl(.04,.04,1.4,'#eee',0,.7,0,g);
  for(let i=0;i<8;i++){ const m=add(new THREE.ConeGeometry(.95,.42,4,1,true,i*Math.PI/4,Math.PI/4), i%2?'#fff8ec':c1, 0,1.55,0,g,{side:THREE.DoubleSide}); }
  box(.55,.05,1.0,c1,.7,.04,.2,g,.02);
}

if (which==='camion') {
  // socle de diorama
  box(17,1.2,13,'#f1d9a6',0,-.6,0,scene,.45);
  box(16.6,.8,12.6,'#c99b6d',0,-1.5,0,scene,.35);
  box(4.2,.12,13.02,'#55bfd0',-6.4,.02,0,scene,.05,{roughness:.25});
  for(let i=0;i<13;i++){ const f=ball(.2,'#ffffff',-4.3+Math.sin(i*1.7)*.15,.04,-6+i,scene); f.scale.set(1,.3,2.1); }
  box(12.6,.1,2.7,'#b9b3b8',2.15,.04,0,scene,.04);
  for(let i=0;i<6;i++) box(.9,.02,.12,'#fff6dd',-3+i*2.1,.1,.55,scene,.01);
  // camionnette
  const t = group(.2,0,-.55);
  box(3.4,1.95,1.9,'#fff4e0',-.35,1.55,0,t,.35);
  box(3.45,.65,1.95,'#7fd0bd',-.35,.9,0,t,.2);
  box(1.45,1.45,1.86,'#ff9d8f',2.0,1.25,0,t,.4);
  box(.08,.62,1.45,'#9fd8ee',2.72,1.55,0,t,.03,{roughness:.2});
  box(.82,.62,.06,'#9fd8ee',2.03,1.58,.95,t,.03,{roughness:.2});
  for (const x of [-1.35,1.95]) for (const z of [-.95,.95]) { const w=cyl(.45,.45,.3,'#3d3a45',x,.45,z,t); w.rotation.x=Math.PI/2; const h=cyl(.18,.18,.34,'#f4efe6',x,.45,z,t); h.rotation.x=Math.PI/2; }
  box(2.2,.95,.08,'#5b4a57',-.45,1.72,.96,t,.03);
  box(2.45,.12,.45,'#d99a4e',-.45,1.22,1.12,t,.05);
  ['#ffb3c1','#fff1b8','#a8d86e','#a9764f','#ff8f7a'].forEach((c,i)=>ball(.16,c,-1.35+i*.45,1.38,1.1,t));
  for(let i=0;i<7;i++){ const a=box(.36,.09,.85,i%2?'#fff8ec':'#ef6f6c',-1.53+i*.36,2.33,1.3,t,.04); a.rotation.x=.38; }
  // Marcel au guichet
  ball(.2,'#f2c39b',.2,1.85,.98,t); ball(.21,'#c0552f',.2,1.95,.9,t);
  cone(-.5,2.45,0,1.25,['#ffb3c1','#fff1b8','#a8d86e'],t);
  person(-.9,1.35,'#ffd35c'); person(0,1.75,'#6aa9e0','#c98f66','#2d231f'); person(.95,2.15,'#f28ab2'); person(1.9,2.5,'#8fc97a','#e8b48c','#d8a24a');
  cone(1.05,.9,2.42,.34,['#ffb3c1']);
  parasol(-2.6,3.9,'#ef6f6c'); parasol(-2.9,-3.4,'#4f9fd8'); parasol(-1.0,4.8,'#f5b83d');
  // maisons landaises
  function house(x,z,sh,w=2.4) { const g=group(x,0,z);
    box(w,1.9,2,'#fffaf0',0,.95,0,g,.1);
    const roof=add(new THREE.CylinderGeometry(1.45,1.45,w+.3,3),'#d96c4f',0,2.32,0,g); roof.rotation.z=Math.PI/2; roof.rotation.x=0; roof.scale.set(.62,1,1); roof.rotation.order='XYZ';
    roof.rotation.set(-Math.PI/2,0,Math.PI/2); roof.scale.set(1,1,.6);
    for(const dx of [-.6,.6]){ box(.45,.6,.05,'#9fd8ee',dx,1.15,1.02,g,.02); for(const s of [-.33,.33]) box(.17,.66,.08,sh,dx+s,1.15,1.03,g,.02); }
    box(.42,.85,.06,sh,0,.43,1.02,g,.02);
  }
  house(1.0,-4.4,'#c8443f'); house(4.4,-4.4,'#3f8f6b',2.2); house(7.0,-4.2,'#3b6fa8',1.8);
  pine(-1.9,-5.2,1.1); pine(6.9,-1.9,.9); pine(7.3,3.3,1.15); pine(5.3,4.6,.85); pine(2.9,5.2,.7);
  // panneau prix
  const s=group(2.9,0,1.6,Math.PI/5); box(.75,.95,.08,'#4a6b5a',0,.62,0,s,.04); for(let i=0;i<3;i++) box(.45,.07,.02,'#fff8ec',0,.9-i*.22,.06,s,.01);
} else {
  box(12,.7,10,'#c99b6d',0,-.4,0,scene,.25);
  for(let i=0;i<12;i++) for(let j=0;j<10;j++) box(.98,.12,.98,(i+j)%2?'#fbf1e0':'#bfe3d6',-5.5+i,0,-4.5+j,scene,.03);
  box(12,3.6,.35,'#fff1dc',0,1.8,-5.1,scene,.12); box(.35,3.6,10,'#ffe3cf',-6.1,1.8,0,scene,.12);
  // fenêtres sur les pins
  for(const x of [-3.2,1.2]){ box(2.1,1.3,.1,'#3b6fa8',x,2.45,-4.9,scene,.04); box(1.85,1.08,.12,'#bfe9f5',x,2.45,-4.88,scene,.02); ball(.3,'#5f9e73',x-.45,2.15,-4.82).scale.set(1,.7,.1); ball(.38,'#5f9e73',x+.4,2.25,-4.82).scale.set(1,.7,.1); }
  const steel={metalness:.25,roughness:.35};
  // cuve de pasteurisation
  cyl(.85,.85,1.6,'#d9dee6',-4.4,1.05,-3.2,scene,steel); ball(.85,'#d9dee6',-4.4,1.85,-3.2,scene,steel).scale.y=.4; cyl(.89,.89,.3,'#ef6f6c',-4.4,1.0,-3.2); cyl(.12,.12,.45,'#777f8c',-4.4,2.3,-3.2);
  // cuve de maturation
  cyl(.7,.7,1.3,'#d9dee6',-2.0,.9,-3.4,scene,steel); cyl(.74,.74,.25,'#f5b83d',-2.0,1.25,-3.4); ball(.7,'#d9dee6',-2.0,1.55,-3.4,scene,steel).scale.y=.35;
  // turbine
  box(1.7,1.5,1.3,'#ff9d8f',.7,.81,-3.3,scene,.3); const d=cyl(.45,.45,.18,'#eef2f6',.7,1.05,-2.6,scene,steel); d.rotation.x=Math.PI/2; const d2=cyl(.2,.2,.24,'#5b4a57',.7,1.05,-2.57); d2.rotation.x=Math.PI/2;
  cyl(.22,.45,.55,'#d9dee6',.7,1.84,-3.4,scene,steel); box(.7,.2,.6,'#777f8c',.7,.5,-2.45);
  ['#a8f0a0','#ffd35c','#ef6f6c'].forEach((c,i)=>ball(.08,c,.25+i*.25,1.44,-2.64));
  // cellule de froid
  box(1.6,2.5,1.3,'#9fc9ec',3.8,1.31,-3.5,scene,.25); box(1.3,2.1,.08,'#cfe6fa',3.8,1.31,-2.83,scene,.04); box(.08,.7,.1,'#5b4a57',3.3,1.4,-2.76);
  for(let k=0;k<3;k++) for(let a=0;a<3;a++){ const g=group(3.8,2.95,-3.5); if(k===0){ const m=box(.07,.6,.04,'#ffffff',0,0,.0,g,.02); m.rotation.z=a*Math.PI/3; g.lookAt(cam.position); } }
  // tuyaux
  const pipe=(a,b)=>{const va=new THREE.Vector3(...a), vb=new THREE.Vector3(...b); const m=cyl(.09,.09,va.distanceTo(vb),'#8b93a3',0,0,0,scene,steel); m.position.copy(va).add(vb).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),vb.sub(va).normalize()); ball(.12,'#8b93a3',...a); ball(.12,'#8b93a3',...b);};
  pipe([-4.4,2.45,-3.2],[-2.0,2.45,-3.4]); pipe([-2.0,2.45,-3.4],[-2.0,1.7,-3.4]); pipe([-2.0,.6,-2.6],[-.2,.6,-2.6]); pipe([-.2,.6,-2.6],[-.2,1.3,-3.1]);
  // tapis des bacs
  const belt=(x,z,w,dp)=>{box(w,.45,dp,'#8b93a3',x,.3,z,scene,.1); box(w-.1,.08,dp-.1,'#4c4a58',x,.56,z,scene,.03);};
  belt(2.4,-1.6,3.6,.8); belt(3.8,.2,.8,2.9);
  const tub=(x,y,z,c)=>{box(.55,.3,.45,'#eef2f6',x,y,z,scene,.06); const s=ball(.24,c,x,y+.15,z); s.scale.set(1,.55,.8);};
  tub(1.2,.77,-1.6,'#fff1b8'); tub(2.5,.77,-1.6,'#ffb3c1'); tub(3.8,.77,-1.2,'#a9764f'); tub(3.8,.77,.6,'#a8d86e');
  // four à cornets
  box(1.3,1.0,1.6,'#b56b4a',-5.1,.56,0,scene,.25); box(.08,.45,.9,'#ffb347',-4.42,.55,0,scene,.03,{emissive:'#d9601f',emissiveIntensity:.7});
  cyl(.18,.18,1.6,'#777f8c',-5.3,1.8,-.3);
  box(1.3,.8,1.0,'#e8c497',-5.1,.46,2.2,scene,.1); for(let i=0;i<3;i++) cone(-5.4+i*.35,.86,2.2,.42,[]);
  // comptoir et vitrine
  box(6.2,1.0,1.2,'#7fd0bd',1.0,.56,2.6,scene,.2); box(6.4,.14,1.4,'#d99a4e',1.0,1.12,2.6,scene,.05);
  ['#ffb3c1','#fff1b8','#a9764f','#a8d86e','#ff8f7a','#c9a7e8'].forEach((c,i)=>tub(-1.2+i*.85,1.34,2.55,c));
  box(5.6,.06,.85,'#d8f4ff',1.0,1.85,2.55,scene,.02,{transparent:true,opacity:.28}); for(const x of [-1.75,3.75]) box(.07,.7,.85,'#c9ced8',x,1.5,2.55,scene,.02);
  cone(3.85,1.2,2.9,.55,['#ffb3c1','#a8d86e']);
  // cageots de fraises
  for(const [x,y,z] of [[-5.2,.3,-1.9],[-4.3,.3,-1.7],[-5.0,.75,-1.85]]){ box(.8,.4,.65,'#c99b6d',x,y,z,scene,.05); for(let i=0;i<6;i++) ball(.11,'#e2423f',x-.22+(i%3)*.22,y+.23,z-.13+Math.floor(i/3)*.26); }
  person(-2.8,-1.4,'#fffdf8','#c98f66','#3a2a22',.06,'#ef6f6c'); person(1.3,1.1,'#6aa9e0','#f2c39b','#d8a24a',.06,'#fff8ec');
  person(.2,4.1,'#ffd35c','#f2c39b','#5a3b2a',.06); person(1.6,4.4,'#f28ab2','#e8b48c','#2d231f',.06); person(3.1,4.3,'#8fc97a','#c98f66','#111',.06);
}
render(r, scene, cam, sun, {EffectComposer,RenderPass,ShaderPass,UnrealBloomPass,OutputPass,LUTPass}); window.ready = true;
