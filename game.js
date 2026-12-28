import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

const canvas = document.querySelector('#world');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9cae9c);
scene.fog = new THREE.FogExp2(0x9cae9c, 0.012);
const camera = new THREE.PerspectiveCamera(54, innerWidth / innerHeight, .1, 260);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const hemi = new THREE.HemisphereLight(0xd5e7db, 0x354334, 2.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe6bc, 3.2); sun.position.set(-24, 35, 18); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.left = -48; sun.shadow.camera.right = 48; sun.shadow.camera.top = 48; sun.shadow.camera.bottom = -48; sun.shadow.bias = -.00035; scene.add(sun);
const fill = new THREE.DirectionalLight(0x91c9c4, .8); fill.position.set(20, 12, -20); scene.add(fill);
const mat = (color, roughness=.86, metalness=0) => new THREE.MeshStandardMaterial({color, roughness, metalness});
const mats = {
  earth: mat(0x53634b), moss: mat(0x617254), darkMoss: mat(0x3e5548), bark: mat(0x483a2d), barkLight: mat(0x66513a),
  leaf: mat(0x375c4a), leaf2: mat(0x486b50), leaf3: mat(0x63794f), rock: mat(0x6d786c), stone: mat(0x7d8170),
  river: new THREE.MeshStandardMaterial({color:0x569b9a, roughness:.23, metalness:.18, transparent:true, opacity:.84}),
  crystal: new THREE.MeshStandardMaterial({color:0x95ead1, emissive:0x35b9a2, emissiveIntensity:1.55, roughness:.23, metalness:.15}),
  gold: mat(0xd7bd78,.46,.25)
};

// Soft, rolling terrain with a broad safe glade around the player.
const groundGeo = new THREE.PlaneGeometry(230, 230, 110, 110); groundGeo.rotateX(-Math.PI/2);
const pos = groundGeo.attributes.position;
for(let i=0;i<pos.count;i++){
  const x=pos.getX(i), z=pos.getZ(i), d=Math.hypot(x,z);
  let h=(Math.sin(x*.095+z*.035)*.72+Math.cos(z*.13-x*.04)*.55+Math.sin((x+z)*.22)*.16)*Math.min(1,Math.max(0,(d-7)/15));
  h+=Math.max(0,(d-24)*.014)*(Math.sin(x*.08)*.4+Math.cos(z*.075)*.65+1.1); pos.setY(i,h);
}
groundGeo.computeVertexNormals(); const ground=new THREE.Mesh(groundGeo,new THREE.MeshStandardMaterial({color:0x64745a,roughness:1})); ground.receiveShadow=true; scene.add(ground);

function mesh(geo, material, x,y,z, sx=1,sy=1,sz=1, parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function group(parent=scene,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;}
function tree(x,z,scale=1,kind=0){
  const g=group(scene,x,0,z);g.scale.setScalar(scale);const height=3.1+Math.random()*1.5;
  mesh(new THREE.CylinderGeometry(.19,.36,height,7),mats.bark,0,height/2,0,1,1,1,g);
  for(let i=0;i<3;i++){const y=height*.55+i*.62;const r=1.5-i*.22;mesh(new THREE.ConeGeometry(r,2.4-i*.2,7),[mats.leaf,mats.leaf2,mats.leaf3][(kind+i)%3],0,y,0,1,1,1,g);}
  if(kind===3){for(let i=0;i<3;i++){const b=mesh(new THREE.SphereGeometry(.19,8,7),mats.gold,(Math.random()-.5)*1.2,2.2+Math.random()*1.1,(Math.random()-.5)*1.2,1,1.3,1,g);b.material= new THREE.MeshStandardMaterial({color:0xd9c77e,emissive:0x8e7833,emissiveIntensity:.3,roughness:.5});}}
  return g;
}
function rock(x,y,z,sx,sy,sz,color=mats.rock){let r=mesh(new THREE.DodecahedronGeometry(1,0),color,x,y,z,sx,sy,sz);r.rotation.set(Math.random()*.5,Math.random()*3,Math.random()*.4);return r;}
// Forest ring and distant pines. Leave a winding approach through the glade.
for(let i=0;i<215;i++){
  const a=Math.random()*Math.PI*2, r=13+Math.random()*49, x=Math.cos(a)*r, z=Math.sin(a)*r;
  if(Math.abs(x)<4&&z>-11&&z<14)continue;
  tree(x,z,.72+Math.random()*.8,Math.floor(Math.random()*4));
}
for(let i=0;i<52;i++){const a=i/52*Math.PI*2;const r=59+Math.random()*13;const x=Math.cos(a)*r,z=Math.sin(a)*r;const peak=mesh(new THREE.ConeGeometry(8+Math.random()*5,18+Math.random()*17,7),mat(i%2?0x768477:0x687a78),x,8,z,1,1,1);peak.castShadow=false;}
// Foliage and fern-like fronds along the clearings.
const fernMat=mat(0x567451);
for(let i=0;i<145;i++){
  const a=Math.random()*Math.PI*2,r=8+Math.random()*34,x=Math.cos(a)*r,z=Math.sin(a)*r;
  if(Math.abs(x)<3&&z>-12&&z<13)continue;
  const f=group(scene,x,.06,z);for(let n=0;n<5;n++){const blade=mesh(new THREE.ConeGeometry(.1,.85,4),fernMat,(Math.random()-.5)*.45,.37,(Math.random()-.5)*.4,1,.65,1,f);blade.rotation.z=(Math.random()-.5)*.9;blade.rotation.x=(Math.random()-.5)*.7;}
}
// Watercourse, stones and a distant small fall.
const riverPoints=[new THREE.Vector3(-39,.15,-24),new THREE.Vector3(-25,.18,-18),new THREE.Vector3(-13,.12,-20),new THREE.Vector3(0,.15,-16),new THREE.Vector3(13,.13,-20),new THREE.Vector3(28,.15,-16),new THREE.Vector3(43,.18,-20)];
const riverCurve=new THREE.CatmullRomCurve3(riverPoints);const riverGeo=new THREE.TubeGeometry(riverCurve,100,2.25,8,false);const river=mesh(riverGeo,mats.river,0,0,0);river.castShadow=false;river.receiveShadow=false;
const waterGlow=new THREE.PointLight(0x65c7bb,1.35,18);waterGlow.position.set(-6,2,-17);scene.add(waterGlow);
for(let i=0;i<28;i++){const t=Math.random(),p=riverCurve.getPointAt(t);rock(p.x+(Math.random()-.5)*4,.16,p.z+(Math.random()-.5)*3,.28+Math.random()*.5,.25,.35,mats.rock);}
const fall=mesh(new THREE.PlaneGeometry(7,11),new THREE.MeshStandardMaterial({color:0x8fd8cf,emissive:0x206a65,emissiveIntensity:.35,transparent:true,opacity:.65,side:THREE.DoubleSide}),-28,6,-29);fall.rotation.y=.3;
// Ancient sanctuary on the far ridge, framed by weathered pillars.
const temple=group(scene,-18,0,-38);
mesh(new THREE.BoxGeometry(13,.8,8),mats.stone,0,2.8,0,1,1,1,temple);
mesh(new THREE.ConeGeometry(8,3,4),mat(0x596956),0,5.1,0,1,1,1,temple).rotation.y=Math.PI/4;
for(let i=0;i<5;i++){mesh(new THREE.CylinderGeometry(.42,.52,5,8),i%2?mats.stone:mats.rock,-5+i*2.5,2.7,3.2,1,1,1,temple);}
const templeGlow=new THREE.PointLight(0xa6e8ce,1.9,17);templeGlow.position.set(0,4,-2);temple.add(templeGlow);
for(const x of [-7,7]){const cr=mesh(new THREE.OctahedronGeometry(1.05,0),mats.crystal,x,.9,1.5,.65,1.75,.65,temple);cr.rotation.z=.24;}
// A tiny abandoned woodland hamlet beside the old path.
function hut(x,z,rotation=0){const h=group(scene,x,0,z);h.rotation.y=rotation;mesh(new THREE.BoxGeometry(5,2.7,4),mat(0x766447),0,1.45,0,1,1,1,h);const roof=mesh(new THREE.ConeGeometry(3.9,2.8,4),mat(0x493d32),0,4.05,0,1,1,1,h);roof.rotation.y=Math.PI/4;mesh(new THREE.BoxGeometry(.8,1.5,.1),mat(0x27342d),0,.85,2.02,1,1,1,h);mesh(new THREE.BoxGeometry(1.2,.65,.1),mat(0x8d815b),1.2,1.5,2.03,1,1,1,h);}
hut(14,12,.2);hut(21,8,-.25);hut(14,3,.6);
// Stone path winding from the clearing to the sanctuary.
const pathMat=mat(0x817d67);
for(let i=0;i<34;i++){const z=10-i*1.35,x=1.7+Math.sin(i*.22)*3.2;const p=mesh(new THREE.CylinderGeometry(.48,.62,.12,6),pathMat,x,.04,z,1,1,.7);p.rotation.y=Math.random()*2;}
// Crystal clusters at the edge of the forest.
for(const [x,z] of [[-8,-10],[8,-13],[31,-28],[-32,-11],[25,28]]){for(let i=0;i<3;i++){let c=mesh(new THREE.OctahedronGeometry(.55+Math.random()*.36),mats.crystal,x+(Math.random()-.5)*1.1,.65+Math.random()*.35,z+(Math.random()-.5)*1.1,.55,1.3+Math.random(),.55);c.rotation.z=(Math.random()-.5)*.35;const l=new THREE.PointLight(0x70e2c4,.75,7);l.position.copy(c.position);scene.add(l);}}

// Player puppet: simple layered cloth-and-armor silhouette with a sheathed blade.
const playerRoot=group(scene,0,0,5);const avatar=group(playerRoot);
let avatarParts={};
function buildHero(hero='kael'){
  while(avatar.children.length)avatar.remove(avatar.children[0]);
  const isMira=hero==='mira';const cloth=mat(isMira?0x383c58:0x263c3a),cloth2=mat(isMira?0x77718d:0x65745c),skin=mat(isMira?0xd9b39a:0xc9a98c),metal=mat(0xb3a67e,.36,.48),mask=mat(isMira?0x55516f:0x172b2c);
  const torso=mesh(new THREE.CapsuleGeometry(.43,.75,4,8),cloth,0,1.38,0,1,1,0.65,avatar);torso.rotation.z=-.06;
  mesh(new THREE.BoxGeometry(.88,.18,.72),cloth2,0,1.63,0,1,1,1,avatar);
  mesh(new THREE.SphereGeometry(.31,12,10),skin,0,2.13,0,1,.95,.9,avatar);
  mesh(new THREE.SphereGeometry(.34,12,9,0,Math.PI*2,0,Math.PI*.57),cloth,0,2.22,0,1,1.1,1,avatar);
  mesh(new THREE.BoxGeometry(.53,.19,.12),mask,0,2.01,.26,1,1,1,avatar);
  for(const s of [-1,1]){
    const arm=group(avatar,s*.51,1.66,0);mesh(new THREE.CapsuleGeometry(.15,.55,3,7),cloth,0,-.37,0,1,1,1,arm);mesh(new THREE.SphereGeometry(.16,8,8),skin,0,-.73,.02,1,1,1,arm);avatarParts[s<0?'armL':'armR']=arm;
    const leg=group(avatar,s*.22,.95,0);mesh(new THREE.CapsuleGeometry(.18,.62,3,7),cloth2,0,-.35,0,1,1,1,leg);mesh(new THREE.BoxGeometry(.32,.16,.47),mask,0,-.72,.1,1,1,1,leg);avatarParts[s<0?'legL':'legR']=leg;
  }
  const sash=mesh(new THREE.BoxGeometry(.88,.13,.68),metal,0,1.05,.02,1,1,1,avatar);sash.rotation.z=-.12;
  const blade=group(avatar,.42,1.62,-.13);mesh(new THREE.BoxGeometry(.055,1.12,.08),metal,0,.53,0,1,1,1,blade);mesh(new THREE.CylinderGeometry(.07,.07,.17,8),mat(0x876b42),0,.02,0,1,1,1,blade);blade.rotation.z=-.12;avatarParts.blade=blade;
  if(isMira){const pony=mesh(new THREE.ConeGeometry(.16,.85,7),cloth2,.18,2.06,-.34,1,1,1,avatar);pony.rotation.x=-.8;}
}
buildHero();
// Lumi, a shy lantern-spirit with drifting fins and a halo of motes.
const lumi=group(scene,6,1.5,-1);const lumiCoreMat=new THREE.MeshStandardMaterial({color:0xd4fff1,emissive:0x71e6c6,emissiveIntensity:2.6,roughness:.18});
mesh(new THREE.SphereGeometry(.47,20,16),lumiCoreMat,0,0,0,1,1.15,.82,lumi);
mesh(new THREE.SphereGeometry(.26,16,12),new THREE.MeshBasicMaterial({color:0xf2fff9}),0,.05,.22,.85,1,.55,lumi);
const finMat=new THREE.MeshStandardMaterial({color:0x8be4c6,emissive:0x51c4aa,emissiveIntensity:.75,transparent:true,opacity:.78,side:THREE.DoubleSide});
for(const s of [-1,1]){const fin=mesh(new THREE.SphereGeometry(.25,10,8),finMat,s*.47,.05,-.02,1,1.25,.25,lumi);fin.rotation.z=s*.55;}
const halo=mesh(new THREE.TorusGeometry(.68,.018,6,42),new THREE.MeshBasicMaterial({color:0xb6ffe7,transparent:true,opacity:.75}),0,.04,0,1,1,1,lumi);halo.rotation.x=Math.PI/2.5;
const lumiLight=new THREE.PointLight(0x81f1d0,2.6,14);lumiLight.position.set(0,.2,0);lumi.add(lumiLight);
const motes=[];for(let i=0;i<17;i++){const m=mesh(new THREE.SphereGeometry(.035+Math.random()*.035,6,6),new THREE.MeshBasicMaterial({color:i%2?0xc6f4a8:0xa5ffe8,transparent:true,opacity:.8}),0,0,0,1,1,1,lumi);m.userData={a:Math.random()*6.28,r:.7+Math.random()*1.15,s:.6+Math.random()*1.1};motes.push(m);}
// A dormant dusk wraith by the temple gives the blade a purpose.
const wraith=group(scene,-15,.9,-31);const shadeMat=new THREE.MeshStandardMaterial({color:0x433d5e,emissive:0x312554,emissiveIntensity:.75,transparent:true,opacity:.91});
mesh(new THREE.SphereGeometry(.72,14,12),shadeMat,0,0,0,1,1.25,.75,wraith);for(let i=0;i<3;i++){const tail=mesh(new THREE.ConeGeometry(.25,.9,6),shadeMat,(i-1)*.39,-.77,0,1,1,1,wraith);tail.rotation.x=Math.PI;}
const eyeMat=new THREE.MeshBasicMaterial({color:0xffbd83});for(const s of [-1,1])mesh(new THREE.SphereGeometry(.07,8,8),eyeMat,s*.22,.13,.57,1,1,1,wraith);
const wraithLight=new THREE.PointLight(0xb78df4,1.25,8);wraithLight.position.set(0,.2,0);wraith.add(wraithLight);

const keys={};let hero='kael',captured=false,started=false,attackUntil=0,attackCooldown=0,toastTimer=0;
let camYaw=0,camPitch=.22,camDistance=7.8,velocityY=0,onGround=true,stepTime=0;
const playerVelocity=new THREE.Vector3();
const raycaster=new THREE.Raycaster();
function toast(text){const t=document.querySelector('#toast');t.textContent=text;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2600);}
function setHero(value){hero=value;buildHero(value);document.querySelectorAll('.hero-option').forEach(e=>e.classList.toggle('selected',e.dataset.hero===value));document.querySelector('#player-name').textContent=value==='kael'?'Kael':'Mira';document.querySelector('#player-title').textContent=value==='kael'?'WANDERER · VEILBLADE':'WANDERER · MOONWEAVER';document.querySelector('#portrait-symbol').textContent=value==='kael'?'風':'月';}
function showModal(id){document.getElementById(id).classList.add('open');}
function hideModal(id){document.getElementById(id).classList.remove('open');}
function begin(){started=true;document.querySelector('#start-overlay').classList.add('hidden');hideModal('hero-modal');if(soundEnabled)setAmbient(true);toast('The Veilwood stirs. Find the wandering light.');}

document.querySelector('#start-game').addEventListener('click',()=>showModal('hero-modal'));
document.querySelector('#begin-journey').addEventListener('click',begin);
document.querySelector('#switch-character').addEventListener('click',()=>showModal('hero-modal'));
document.querySelectorAll('.hero-option').forEach(e=>e.addEventListener('click',()=>setHero(e.dataset.hero)));
document.querySelectorAll('[data-close]').forEach(e=>e.addEventListener('click',()=>hideModal(e.dataset.close)));
document.querySelector('#open-collection').addEventListener('click',()=>showModal('collection-modal'));
document.querySelector('#collection-entry').addEventListener('click',()=>{});
let audioContext=null,ambientNodes=[],soundEnabled=true;
function setAmbient(on){
  if(on){
    const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;
    if(!audioContext)audioContext=new AudioCtx();audioContext.resume();
    if(ambientNodes.length)return;
    const master=audioContext.createGain();master.gain.value=.028;master.connect(audioContext.destination);
    const filter=audioContext.createBiquadFilter();filter.type='lowpass';filter.frequency.value=240;filter.connect(master);
    for(const [hz,vol] of [[55,.48],[82.4,.2],[110,.12]]){const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.type='sine';osc.frequency.value=hz;gain.gain.value=vol;osc.connect(gain);gain.connect(filter);osc.start();ambientNodes.push(osc,gain);}
    ambientNodes.push(master,filter);
  }else if(audioContext){for(const node of ambientNodes){try{if(node.stop)node.stop();node.disconnect();}catch{}}ambientNodes=[];}
}
document.querySelector('#sound-toggle').addEventListener('click',()=>{soundEnabled=!soundEnabled;setAmbient(soundEnabled&&started);document.querySelector('#sound-toggle').textContent=soundEnabled?'♫':'♪';toast(soundEnabled?'Ambient sound on':'Ambient sound off');});
window.addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='KeyE')interact();if(e.code==='KeyF')strike();if(e.code==='Space'&&started)dodge();if(e.code==='Escape'&&document.pointerLockElement)document.exitPointerLock();});
window.addEventListener('keyup',e=>keys[e.code]=false);
canvas.addEventListener('click',()=>{if(started&&document.pointerLockElement!==canvas)canvas.requestPointerLock?.();});
window.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas){camYaw-=e.movementX*.0022;camPitch=THREE.MathUtils.clamp(camPitch+e.movementY*.0015,-.05,.65);}});
canvas.addEventListener('wheel',e=>{camDistance=THREE.MathUtils.clamp(camDistance+e.deltaY*.008,4.5,11);});
let touchStart=null;canvas.addEventListener('touchstart',e=>{if(e.touches.length===1)touchStart={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});canvas.addEventListener('touchmove',e=>{if(touchStart&&e.touches.length===1){const t=e.touches[0];camYaw-=(t.clientX-touchStart.x)*.006;camPitch=THREE.MathUtils.clamp(camPitch+(t.clientY-touchStart.y)*.002,-.04,.55);touchStart={x:t.clientX,y:t.clientY};}},{passive:true});
const touchKeys={};document.querySelectorAll('[data-move]').forEach(btn=>{const code={forward:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD'}[btn.dataset.move];btn.addEventListener('pointerdown',e=>{e.preventDefault();touchKeys[code]=true;});for(const ev of ['pointerup','pointercancel','pointerleave'])btn.addEventListener(ev,()=>touchKeys[code]=false);});
document.querySelectorAll('[data-action]').forEach(btn=>{const act=btn.dataset.action;btn.addEventListener('pointerdown',e=>{e.preventDefault();if(act==='strike')strike();if(act==='dodge')dodge();if(act==='interact')interact();});});
function interact(){if(!started)return;const d=playerRoot.position.distanceTo(lumi.position);if(!captured&&d<3.2){captured=true;lumi.visible=false;document.querySelector('#creature-status').textContent='Lumi · bonded';document.querySelector('#creature-note').textContent='Your little light follows close';document.querySelector('#objective-text').textContent='A new friend, a new beginning';document.querySelector('#quest-progress').style.width='100%';document.querySelector('#collection-count').textContent='1 / 12';document.querySelector('#collection-entry').innerHTML='<div class="empty-spirit">✧</div><div><small>VEILWOOD SPIRIT · LUMI</small><strong>Lumi</strong><span>Curious, gentle, and drawn to kind hearts.</span></div><b>✦</b>';toast('Lumi chose you. A new bond has begun.');}
  else if(d<3.2&&captured)toast('Lumi glows warmly at your side.');else if(playerRoot.position.distanceTo(wraith.position)<4)toast('A dusk wraith. Strike with F to drive it back.');else toast('The forest keeps its secrets for now.');}
function strike(){if(!started||performance.now()<attackCooldown)return;attackCooldown=performance.now()+480;attackUntil=performance.now()+280;avatarParts.blade.rotation.z=-1.05;setTimeout(()=>{if(avatarParts.blade)avatarParts.blade.rotation.z=-.12;},230);if(playerRoot.position.distanceTo(wraith.position)<3.8){wraith.userData.hp=(wraith.userData.hp||2)-1;wraith.scale.setScalar(wraith.userData.hp===1?.7:.45);wraith.material?.color?.set?.(0x9b8cb5);if(wraith.userData.hp<=0){wraith.visible=false;toast('The dusk wraith fades into the old song.');}else toast('A clean strike — the wraith recoils.');}else toast('Your blade cuts a silver arc through the air.');}
function dodge(){if(!started)return;const forward=new THREE.Vector3(-Math.sin(camYaw),0,-Math.cos(camYaw));playerRoot.position.addScaledVector(forward,1.45);avatar.rotation.z=.3;setTimeout(()=>avatar.rotation.z=0,210);}

const clock=new THREE.Clock();const tempV=new THREE.Vector3();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.035),time=clock.elapsedTime;
  lumi.position.y=1.55+Math.sin(time*1.7)*.22;lumi.rotation.y=Math.sin(time*.6)*.35;halo.rotation.z=time*.38;for(const m of motes){m.position.set(Math.cos(time*m.userData.s+m.userData.a)*m.userData.r,Math.sin(time*1.3+m.userData.a)*.55,Math.sin(time*m.userData.s+m.userData.a)*m.userData.r);}
  wraith.position.y=.95+Math.sin(time*2.1)*.18;wraith.rotation.y=Math.sin(time*.4)*.3;waterGlow.intensity=1.1+Math.sin(time*2)*.28;
  const moving=started&&(keys.KeyW||keys.ArrowUp||keys.KeyS||keys.ArrowDown||keys.KeyA||keys.KeyD||keys.ArrowLeft||keys.ArrowRight||touchKeys.KeyW||touchKeys.KeyS||touchKeys.KeyA||touchKeys.KeyD);
  if(moving){let x=(keys.KeyD||keys.ArrowRight||touchKeys.KeyD?1:0)-(keys.KeyA||keys.ArrowLeft||touchKeys.KeyA?1:0);let z=(keys.KeyS||keys.ArrowDown||touchKeys.KeyS?1:0)-(keys.KeyW||keys.ArrowUp||touchKeys.KeyW?1:0);const len=Math.hypot(x,z)||1;x/=len;z/=len;const speed=(keys.ShiftLeft||keys.ShiftRight?7.2:4.6)*(hero==='mira'?1.04:1);const sin=Math.sin(camYaw),cos=Math.cos(camYaw);playerVelocity.x=(x*cos-z*sin)*speed;playerVelocity.z=(x*sin+z*cos)*speed;playerRoot.position.x+=playerVelocity.x*dt;playerRoot.position.z+=playerVelocity.z*dt;const direction=Math.atan2(playerVelocity.x,playerVelocity.z);playerRoot.rotation.y=direction;stepTime+=dt*speed;avatarParts.legL.rotation.x=Math.sin(stepTime*1.65)*.54;avatarParts.legR.rotation.x=-Math.sin(stepTime*1.65)*.54;avatarParts.armL.rotation.x=-Math.sin(stepTime*1.65)*.38;avatarParts.armR.rotation.x=Math.sin(stepTime*1.65)*.38;avatar.position.y=Math.abs(Math.sin(stepTime*1.65))*.055;
  }else{avatar.position.y=THREE.MathUtils.damp(avatar.position.y,0,8,dt);for(const n of ['legL','legR','armL','armR'])avatarParts[n].rotation.x=THREE.MathUtils.damp(avatarParts[n].rotation.x,0,9,dt);}
  if(started&&keys.Space&&onGround){velocityY=6.6;onGround=false;}if(!onGround){playerRoot.position.y+=velocityY*dt;velocityY-=16*dt;if(playerRoot.position.y<=0){playerRoot.position.y=0;velocityY=0;onGround=true;}}
  playerRoot.position.x=THREE.MathUtils.clamp(playerRoot.position.x,-63,63);playerRoot.position.z=THREE.MathUtils.clamp(playerRoot.position.z,-60,62);
  const cameraOffset=new THREE.Vector3(Math.sin(camYaw)*Math.cos(camPitch)*camDistance, (2.5+camPitch*3.2), Math.cos(camYaw)*Math.cos(camPitch)*camDistance);
  const target=playerRoot.position.clone().add(new THREE.Vector3(0,1.35,0));const desired=target.clone().add(cameraOffset);camera.position.lerp(desired,1-Math.exp(-5*dt));camera.lookAt(target);
  const nearLumi=!captured&&playerRoot.position.distanceTo(lumi.position)<3.2;document.querySelector('#interaction').classList.toggle('visible',nearLumi);document.querySelector('#interaction-text').textContent=nearLumi?'Commune with Lumi':'Commune';
  if(captured){lumi.visible=false;const follow=new THREE.Vector3(-Math.sin(playerRoot.rotation.y)*1.15,.95,Math.cos(playerRoot.rotation.y)*1.15);const want=playerRoot.position.clone().add(follow);lumi.position.lerp(want,1-Math.exp(-2.8*dt));lumi.visible=true;}
  const distanceToTemple=Math.hypot(playerRoot.position.x+18,playerRoot.position.z+38);document.querySelector('#location-name').textContent=distanceToTemple<19?'Forgotten Sanctuary':playerRoot.position.x>9&&playerRoot.position.z>0?'Mosslight Hamlet':captured?'Whispering Glade':'Whispering Glade';
  renderer.render(scene,camera);
}
animate();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));});
