// 3D-Nachtwelt: PBR-Texturen (Poly Haven CC0, 1024), Instancing, Schatten, Nebel, Regen.
// Texturen liegen als JPG im Repo; falls ein Host nur Textdateien überträgt,
// greift der Base64-Fallback (assets/textures-b64/*.txt) mit identischen Bildern.
import * as THREE from 'three';

const texCache = new Map();
async function loadImageTexture(url){
  return new Promise((res,rej)=>{
    new THREE.TextureLoader().load(url,t=>res(t),undefined,rej);
  });
}
let b64Mode=null;
async function textureFile(set,kind){
  if(b64Mode===null){ try{ const r=await fetch(`assets/textures/${set}_diff.jpg`,{method:'HEAD'}); b64Mode=!r.ok; }catch(e){ b64Mode=true; } }
  return b64Mode?fetchB64Texture(`assets/textures-b64/${set}_${kind}.txt`)
                :loadImageTexture(`assets/textures/${set}_${kind}.jpg`);
}
async function fetchB64Texture(path){
  const r = await fetch(path); if(!r.ok) throw new Error('b64 '+r.status);
  const b64 = (await r.text()).trim();
  const bin = atob(b64); const bytes = new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++) bytes[i]=bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));
  const t = await loadImageTexture(url); return t;
}
function proceduralTexture(kind){
  const c=document.createElement('canvas'); c.width=c.height=512; const g=c.getContext('2d');
  const base={asphalt:'#2b2b2e',grass:'#24351f',dirt:'#3a2d20',brick:'#5a3428',concrete:'#6a6a66',planks:'#5d4630',stone:'#55534e',plaster:'#8a7f6e',roof:'#33302e',metal:'#4a4d52'}[kind]||'#444';
  g.fillStyle=base; g.fillRect(0,0,512,512);
  for(let i=0;i<9000;i++){ g.fillStyle=`rgba(${Math.random()*255|0},${Math.random()*255|0},${Math.random()*255|0},${Math.random()*0.09})`; g.fillRect(Math.random()*512,Math.random()*512,2,2); }
  if(kind==='brick'){ g.strokeStyle='rgba(0,0,0,.45)'; for(let y=0;y<512;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(512,y);g.stroke(); for(let x=(y/32%2)*42;x<512;x+=84){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+32);g.stroke();}} }
  if(kind==='planks'){ g.strokeStyle='rgba(0,0,0,.55)'; for(let x=0;x<512;x+=64){g.beginPath();g.moveTo(x,0);g.lineTo(x,512);g.stroke();} }
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t;
}
export async function pbrMaterial(set, repeat=1, opts={}){
  const key=set+'_'+repeat;
  if(texCache.has(key)) return texCache.get(key);
  let diff,nor,rough;
  try{
    [diff,nor,rough]=await Promise.all([
      textureFile(set,'diff'),
      textureFile(set,'nor').catch(()=>null),
      textureFile(set,'rough').catch(()=>null),
    ]);
  }catch(e){ diff=proceduralTexture(set); nor=null; rough=null; }
  for(const t of [diff,nor,rough]) if(t){ t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(repeat,repeat); t.anisotropy=8; }
  if(diff) diff.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.MeshStandardMaterial({map:diff,normalMap:nor||undefined,roughnessMap:rough||undefined,
    roughness:opts.roughness??0.92, metalness:opts.metalness??0.0, color:opts.color??0xffffff,
    normalScale:new THREE.Vector2(0.85,0.85), envMapIntensity:0.55});
  texCache.set(key,m); return m;
}
function box(w,h,d,mat,x,y,z,ry=0){ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); m.position.set(x,y,z); m.rotation.y=ry; m.castShadow=true; m.receiveShadow=true; return m; }

export async function buildWorld(scene, location, quality){
  const colliders=[]; const group=new THREE.Group(); scene.add(group);
  const R=42;
  scene.background=new THREE.Color(location.sky);
  scene.fog=new THREE.FogExp2(location.fog,0.020);
  const [groundMat,asphaltMat,brickMat,plasterMat,planksMat,stoneMat,roofMat,metalMat]=await Promise.all([
    pbrMaterial(location.ground,26,{roughness:location.ground==='asphalt'?0.55:0.95}),
    pbrMaterial('asphalt',10,{roughness:0.42}), pbrMaterial('brick',4,{color:0xc4b2a0}), pbrMaterial('plaster',5),
    pbrMaterial('planks',4), pbrMaterial('stone',5),
    pbrMaterial('roof',4), pbrMaterial('metal',1,{metalness:0.65,roughness:0.45}),
  ]);
  const ground=new THREE.Mesh(new THREE.CircleGeometry(R,48),groundMat);
  ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; group.add(ground);
  // Straße quer durchs Gelände (nass, reflektierend)
  const road=new THREE.Mesh(new THREE.PlaneGeometry(R*2,7),asphaltMat);
  road.rotation.x=-Math.PI/2; road.position.y=0.02; road.receiveShadow=true; group.add(road);
  const lineMat=new THREE.MeshStandardMaterial({color:0xd8c98a,roughness:0.6,emissive:0x332a10});
  for(let x=-R+3;x<R-2;x+=5){ const l=new THREE.Mesh(new THREE.PlaneGeometry(2.4,0.22),lineMat); l.rotation.x=-Math.PI/2; l.position.set(x,0.035,0); group.add(l); }
  // Pfützen
  const puddleMat=new THREE.MeshStandardMaterial({color:0x2c3e52,roughness:0.08,metalness:0.25,emissive:0x16222f,transparent:true,opacity:0.62});
  for(let i=0;i<14;i++){ const p=new THREE.Mesh(new THREE.CircleGeometry(0.45+Math.random()*0.85,20),puddleMat);
    p.rotation.x=-Math.PI/2; p.position.set((Math.random()-0.5)*70,0.04,(Math.random()-0.5)*10); group.add(p); }

  const winLits=[0xffc873,0xffdf9e,0xe8a34e].map(c=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.35,roughness:0.4}));
  const winLit=winLits[0];
  const winDark=new THREE.MeshStandardMaterial({color:0x0e141c,roughness:0.15,metalness:0.6,envMapIntensity:1.2});
  function building(x,z,w,h,d,mat,ry=0,sign=null){
    const b=new THREE.Group(); b.position.set(x,0,z); b.rotation.y=ry;
    b.add(box(w,h,d,mat,0,h/2,0));
    const roof=box(w+0.7,0.35,d+0.7,roofMat,0,h+0.18,0); b.add(roof);
    const cols=Math.max(2,Math.floor(w/2.4));
    for(let i=0;i<cols;i++) for(let f=0;f<Math.floor(h/2.6);f++){
      const lit=Math.random()>0.28;
      const win=new THREE.Mesh(new THREE.PlaneGeometry(1.05,1.35),lit?winLits[Math.floor(Math.random()*3)]:winDark);
      win.position.set(-w/2+1.4+i*(w-2.8)/(cols-1||1),1.7+f*2.6,d/2+0.03); b.add(win);
      const frame=box(1.2,1.5,0.06,planksMat,win.position.x,win.position.y,d/2+0.01); frame.castShadow=false; b.add(frame); win.position.z=d/2+0.06;
      const mullV=box(0.06,1.35,0.03,planksMat,win.position.x,win.position.y,d/2+0.08); mullV.castShadow=false; b.add(mullV);
      const mullH=box(1.05,0.06,0.03,planksMat,win.position.x,win.position.y,d/2+0.08); mullH.castShadow=false; b.add(mullH);
    }
    const door=box(1.1,2.2,0.1,planksMat,0,1.1,d/2+0.04); b.add(door);
    const awning=box(Math.min(w*0.7,9),0.12,1.5,roofMat,0,2.75,d/2+0.75); awning.rotation.x=0.22; b.add(awning);
    const porch=new THREE.PointLight(0xffc98a,14,13,1.9); porch.position.set(0,2.5,d/2+1.1); b.add(porch);
    if(sign){
      const c=document.createElement('canvas'); c.width=1024;c.height=160; const g=c.getContext('2d');
      g.fillStyle='#120d08'; g.fillRect(0,0,1024,160); g.font='900 104px Georgia'; g.textAlign='center';
      g.shadowColor='#ff2a3c'; g.shadowBlur=34; g.fillStyle='#ffd9dc'; g.fillText(sign,512,112);
      const tex=new THREE.CanvasTexture(c); tex.colorSpace=THREE.SRGBColorSpace;
      const s=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w,11),1.7),new THREE.MeshBasicMaterial({map:tex,transparent:false}));
      s.position.set(0,h+1.15,d/2+0.2); b.add(s);
      const pl=new THREE.PointLight(0xff4455,26,22,1.8); pl.position.set(0,h+1,d/2+2.2); b.add(pl);
    }
    group.add(b);
    const axisAligned=Math.abs(Math.sin(ry))<0.2;
    if(axisAligned) colliders.push({x,z,hw:w/2+0.35,hd:d/2+0.35,box:true});
    else colliders.push({x,z,r:Math.min(w,d)/2+0.3});
    return b;
  }
  // Varianten
  if(location.id==='motel'||location.id==='stadt'){
    building(-6,-14,22,6.4,7,brickMat,0,'MOTEL');
    building(14,-14,13,5.2,7,plasterMat,0,location.id==='stadt'?'DINER':'BAR');
    building(2,16,15,7.5,8,plasterMat,Math.PI,null);
    building(-20,13,10,5,7,brickMat,Math.PI*0.94,null);
  } else if(location.id==='haus'||location.id==='scheune'){
    building(0,-15,13,7.6,9,location.id==='scheune'?planksMat:plasterMat,0,null);
    building(-19,10,9,5,7,brickMat,0.5,null);
    building(19,12,8,4.6,6,planksMat,-0.4,null);
  } else if(location.id==='friedhof'){
    building(-16,-16,10,6,7,stoneMat,0.3,'KAPELLE');
    // Grabsteine instanziert
    const stoneGeo=new THREE.BoxGeometry(0.72,1.15,0.16);
    const inst=new THREE.InstancedMesh(stoneGeo,stoneMat,90); inst.castShadow=true; inst.receiveShadow=true;
    const dummy=new THREE.Object3D(); let n=0;
    for(let i=0;i<90;i++){ const x=(Math.random()-0.5)*72, z=(Math.random()-0.5)*72;
      if(Math.abs(z)<5.5||Math.hypot(x,z)<7) continue;
      dummy.position.set(x,0.5,z); dummy.rotation.set((Math.random()-0.5)*0.16,Math.random()*Math.PI,(Math.random()-0.5)*0.12);
      const s=0.75+Math.random()*0.8; dummy.scale.set(s,s,s); dummy.updateMatrix(); inst.setMatrixAt(n++,dummy.matrix); }
    inst.count=n; group.add(inst);
    // Zaun
    for(let x=-30;x<=30;x+=2.2){ group.add(box(0.09,1.5,0.09,metalMat,x,0.75,-24)); }
    group.add(box(61,0.08,0.08,metalMat,0,1.35,-24));
  } else { // wald
    building(17,-17,9,5,7,planksMat,-0.4,'HÜTTE');
  }
  // Bäume (instanziert: Stamm + 2 Kronen als ein InstancedMesh je Teil)
  const treeCount=location.id==='wald'?150:70;
  const trunkGeo=new THREE.CylinderGeometry(0.16,0.3,3.4,7);
  const crownGeo=new THREE.ConeGeometry(1.7,5.2,8);
  const trunkMat=await pbrMaterial('planks',1,{color:0x8a6f52});
  const crownMat=new THREE.MeshStandardMaterial({color:0x1e3623,roughness:1});
  const trunks=new THREE.InstancedMesh(trunkGeo,trunkMat,treeCount);
  const crowns=new THREE.InstancedMesh(crownGeo,crownMat,treeCount*2);
  trunks.castShadow=crowns.castShadow=true;
  const dummy=new THREE.Object3D(); let ti=0,ci=0;
  for(let i=0;i<treeCount*3 && ti<treeCount;i++){
    const a=Math.random()*Math.PI*2, rad=13+Math.random()*(R-12);
    const x=Math.cos(a)*rad, z=Math.sin(a)*rad;
    if(Math.abs(z)<6) continue;
    const s=0.85+Math.random()*0.9;
    dummy.position.set(x,1.7*s,z); dummy.scale.set(s,s,s); dummy.rotation.set(0,Math.random()*3,0); dummy.updateMatrix();
    trunks.setMatrixAt(ti++,dummy.matrix);
    dummy.position.y=(3.4+2.2)*s; dummy.updateMatrix(); crowns.setMatrixAt(ci++,dummy.matrix);
    dummy.position.y=(3.4+3.9)*s; dummy.scale.set(s*0.68,s*0.8,s*0.68); dummy.updateMatrix(); crowns.setMatrixAt(ci++,dummy.matrix);
    if(rad<30) colliders.push({x,z,r:0.55});
  }
  trunks.count=ti; crowns.count=ci; group.add(trunks,crowns);
  // Felsen
  const rockGeo=new THREE.DodecahedronGeometry(0.8,0);
  const rocks=new THREE.InstancedMesh(rockGeo,stoneMat,42); rocks.castShadow=true; rocks.receiveShadow=true;
  for(let i=0;i<42;i++){ const x=(Math.random()-0.5)*76,z=(Math.random()-0.5)*76;
    dummy.position.set(x,0.25,z); dummy.rotation.set(Math.random()*3,Math.random()*3,0);
    const s=0.4+Math.random()*1.5; dummy.scale.set(s,s*0.7,s); dummy.updateMatrix(); rocks.setMatrixAt(i,dummy.matrix); }
  group.add(rocks);
  // Straßenlaternen mit Lichtkegeln (begrenzte Punktlichter)
  const lampPositions=[[-16,-4.6],[0,-4.6],[16,-4.6],[-8,4.6],[8,4.6]];
  const lampGlow=new THREE.MeshBasicMaterial({color:0xffd9a0});
  for(const [x,z] of lampPositions){
    const pole=box(0.14,4.6,0.14,metalMat,x,2.3,z); group.add(pole);
    const head=new THREE.Mesh(new THREE.SphereGeometry(0.24,14,12),lampGlow); head.position.set(x,4.7,z); group.add(head);
    const pl=new THREE.PointLight(0xffb45e,30,20,1.9); pl.position.set(x,4.6,z); group.add(pl);
    colliders.push({x,z,r:0.35});
  }
  // Requisiten: Fässer, Kisten, Container, Gehweg
  const walk=new THREE.Mesh(new THREE.PlaneGeometry(R*2,2.2),asphaltMat);
  walk.rotation.x=-Math.PI/2; walk.position.set(0,0.03,-5.6); walk.receiveShadow=true; group.add(walk);
  const barrelGeo=new THREE.CylinderGeometry(0.34,0.34,0.92,14);
  for(const [x,z] of [[-3,-7.5],[-2.2,-7.8],[11,-8],[-18,6],[7,8.5],[18,4]]){
    const b=new THREE.Mesh(barrelGeo,metalMat); b.position.set(x,0.46,z); b.castShadow=true; b.receiveShadow=true; group.add(b);
    colliders.push({x,z,r:0.5}); }
  for(const [x,z,r] of [[4,-8,0.3],[4.9,-8.1,0.9],[-11,7.5,0.2],[14,7,0.6]]){
    group.add(box(0.95,0.95,0.95,planksMat,x,0.48,z,r)); colliders.push({x,z,r:0.75}); }
  const dump=box(2.6,1.35,1.4,metalMat,-8.5,0.68,-8.2); group.add(dump);
  colliders.push({x:-8.5,z:-8.2,hw:1.6,hd:1.05,box:true});
  // Strommasten mit Leitungen
  const poleMat=planksMat;
  for(const x of [-24,-8,8,24]){ group.add(box(0.22,7.5,0.22,poleMat,x,3.75,-6.8));
    group.add(box(2.2,0.16,0.16,poleMat,x,7.1,-6.8)); colliders.push({x,z:-6.8,r:0.4}); }
  const lineGeo=new THREE.BufferGeometry().setFromPoints(
    [new THREE.Vector3(-32,7.1,-6.8),new THREE.Vector3(32,7.1,-6.8)]);
  group.add(new THREE.Line(lineGeo,new THREE.LineBasicMaterial({color:0x0a0a0c})));
  // Klassischer schwarzer Wagen (eigenes Modell, keine Marke)
  const car=new THREE.Group(); car.position.set(6.2,0,7.2); car.rotation.y=-0.12;
  const paint=new THREE.MeshStandardMaterial({color:0x050607,roughness:0.22,metalness:0.85,envMapIntensity:1.7});
  const chrome=new THREE.MeshStandardMaterial({color:0xb8bcc2,roughness:0.18,metalness:1});
  const glass=new THREE.MeshStandardMaterial({color:0x101c26,roughness:0.08,metalness:0.8,envMapIntensity:1.6});
  car.add(box(5.3,0.72,2.0,paint,0,0.62,0));
  car.add(box(2.7,0.62,1.84,glass,-0.25,1.24,0));
  car.add(box(2.85,0.1,1.9,paint,-0.25,1.58,0));
  car.add(box(5.45,0.2,2.06,chrome,0,0.32,0));
  const wheelGeo=new THREE.CylinderGeometry(0.42,0.42,0.3,20);
  const wheelMat=new THREE.MeshStandardMaterial({color:0x0a0a0a,roughness:0.95});
  for(const [x,z] of [[-1.75,0.95],[1.75,0.95],[-1.75,-0.95],[1.75,-0.95]]){
    const w=new THREE.Mesh(wheelGeo,wheelMat); w.rotation.x=Math.PI/2; w.position.set(x,0.42,z); w.castShadow=true; car.add(w);
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.2,0.32,14),chrome); hub.rotation.x=Math.PI/2; hub.position.set(x,0.42,z); car.add(hub);
  }
  for(const z of [-0.68,0.68]){ const hl=new THREE.Mesh(new THREE.CircleGeometry(0.17,16),new THREE.MeshBasicMaterial({color:0xffe9b8}));
    hl.position.set(2.66,0.72,z); hl.rotation.y=Math.PI/2; car.add(hl); }
  group.add(car); colliders.push({x:6.2,z:7.2,r:2.9});
  const skyDome=new THREE.Mesh(new THREE.SphereGeometry(170,24,14),new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,fog:false,
    uniforms:{top:{value:new THREE.Color(0x060a18)},mid:{value:new THREE.Color(0x12203c)},bot:{value:new THREE.Color(0x2a2118)}},
    vertexShader:'varying vec3 vP; void main(){vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'uniform vec3 top;uniform vec3 mid;uniform vec3 bot;varying vec3 vP;void main(){float h=normalize(vP).y;vec3 c=h>0.18?mix(mid,top,smoothstep(0.18,0.75,h)):mix(bot,mid,smoothstep(-0.08,0.18,h));gl_FragColor=vec4(c,1.0);}'}));
  group.add(skyDome);
  // Mond + Sterne
  const moon=new THREE.Mesh(new THREE.CircleGeometry(4.2,32),new THREE.MeshBasicMaterial({color:0xe8eef7,fog:false}));
  moon.position.set(-46,42,-86); moon.lookAt(0,2,0); group.add(moon);
  const moonGlow=new THREE.Mesh(new THREE.CircleGeometry(7.5,32),new THREE.MeshBasicMaterial({color:0x8fb4dd,transparent:true,opacity:0.18,fog:false}));
  moonGlow.position.copy(moon.position).multiplyScalar(0.99); moonGlow.lookAt(0,2,0); group.add(moonGlow);
  const starGeo=new THREE.BufferGeometry(); const sp=[];
  for(let i=0;i<900;i++){ const a=Math.random()*Math.PI*2,e=Math.random()*Math.PI*0.48+0.06,r=150;
    sp.push(Math.cos(a)*Math.cos(e)*r,Math.sin(e)*r,Math.sin(a)*Math.cos(e)*r); }
  starGeo.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
  group.add(new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xcdd8ee,size:0.55,fog:false,transparent:true,opacity:0.85})));
  // Regen
  let rain=null;
  if(location.rain){
    const n=quality==='low'?500:1400; const rp=new Float32Array(n*3);
    for(let i=0;i<n;i++){ rp[i*3]=(Math.random()-0.5)*70; rp[i*3+1]=Math.random()*26; rp[i*3+2]=(Math.random()-0.5)*70; }
    const rg=new THREE.BufferGeometry(); rg.setAttribute('position',new THREE.BufferAttribute(rp,3));
    rain=new THREE.Points(rg,new THREE.PointsMaterial({color:0xaec6dd,size:0.09,transparent:true,opacity:0.55}));
    group.add(rain);
  }
  // Lichter: Mond (Schatten) + Ambiente
  const moonLight=new THREE.DirectionalLight(0xa9c4e8,1.55);
  moonLight.position.set(-30,42,-38); moonLight.castShadow=true;
  const sm=quality==='high'?2048:quality==='mid'?1024:512;
  moonLight.shadow.mapSize.set(sm,sm);
  moonLight.shadow.camera.left=-46; moonLight.shadow.camera.right=46;
  moonLight.shadow.camera.top=46; moonLight.shadow.camera.bottom=-46;
  moonLight.shadow.camera.far=130; moonLight.shadow.bias=-0.0006;
  group.add(moonLight); group.add(new THREE.HemisphereLight(0x35496a,0x1c150d,1.25));
  return {group,colliders,rain,radius:R-2.5};
}

export function makeFigure({coat=0x3a2c1e,shirt=0x6e1f24,skin=0xc9a186,hair=0x2e2118,tall=1,eyes=null,smoke=false,monster=false}={}){
  const g=new THREE.Group();
  const coatMat=new THREE.MeshStandardMaterial({color:monster?0x12171f:coat,roughness:0.95,transparent:monster,opacity:monster?0.92:1});
  const shirtMat=new THREE.MeshStandardMaterial({color:shirt,roughness:0.95});
  const skinMat=new THREE.MeshStandardMaterial({color:monster?0x777066:skin,roughness:0.8});
  const darkMat=new THREE.MeshStandardMaterial({color:0x1c1e24,roughness:0.95});
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(0.34,0.62,6,14),coatMat); torso.position.y=1.18; torso.castShadow=true; g.add(torso);
  const chest=new THREE.Mesh(new THREE.CapsuleGeometry(0.27,0.5,6,12),shirtMat); chest.position.set(0,1.2,0.13); g.add(chest);
  const head=new THREE.Mesh(new THREE.SphereGeometry(0.235,20,16),skinMat); head.position.y=1.86; head.castShadow=true; g.add(head);
  const hairM=new THREE.Mesh(new THREE.SphereGeometry(0.245,20,14,0,Math.PI*2,0,Math.PI*0.55),
    new THREE.MeshStandardMaterial({color:hair,roughness:1})); hairM.position.y=1.9; if(monster)hairM.visible=false; g.add(hairM);
  if(eyes){ for(const dx of [-0.085,0.085]){ const e=new THREE.Mesh(new THREE.SphereGeometry(monster?0.045:0.032,10,8),
    new THREE.MeshBasicMaterial({color:eyes})); e.position.set(dx,1.89,0.21); g.add(e); } }
  const arms=[];
  for(const s of [-1,1]){
    const arm=new THREE.Group(); arm.position.set(0.42*s,1.52,0);
    const a=new THREE.Mesh(new THREE.CapsuleGeometry(0.115,0.52,5,10),coatMat); a.position.y=-0.36; a.castShadow=true; arm.add(a);
    const hand=new THREE.Mesh(new THREE.SphereGeometry(0.1,10,8),skinMat); hand.position.y=-0.74; arm.add(hand);
    arm.rotation.z=0.14*s; if(monster)arm.scale.set(0.85,1.3,0.85); g.add(arm); arms.push(arm);
    const leg=new THREE.Mesh(new THREE.CapsuleGeometry(0.145,0.62,5,10),darkMat);
    leg.position.set(0.18*s,0.5,0); leg.castShadow=true; g.add(leg);
  }
  if(monster){
    const cloak=new THREE.Mesh(new THREE.ConeGeometry(0.62,1.9,18,1,true),
      new THREE.MeshStandardMaterial({color:0x0e1319,roughness:1,transparent:true,opacity:0.9,side:THREE.DoubleSide}));
    cloak.position.y=0.95; cloak.castShadow=true; g.add(cloak);
    head.scale.set(0.92,1.18,0.98);
    const mouth=new THREE.Mesh(new THREE.SphereGeometry(0.055,10,8),
      new THREE.MeshBasicMaterial({color:0x05070a}));
    mouth.position.set(0,1.74,0.22); mouth.scale.set(1,1.7,0.5); g.add(mouth);
    const glow=new THREE.PointLight(eyes||0x9fd8ff,5,6,1.8); glow.position.set(0,1.85,0.4); g.add(glow);
  }
  // Flinte in der rechten Hand (Begleiter)
  const gun=new THREE.Group(); if(monster) gun.visible=false;
  const barrel=new THREE.Mesh(new THREE.CylinderGeometry(0.028,0.028,0.78,10),
    new THREE.MeshStandardMaterial({color:0x22252a,metalness:0.85,roughness:0.35}));
  barrel.rotation.x=Math.PI/2; gun.add(barrel);
  const stock=new THREE.Mesh(new THREE.BoxGeometry(0.07,0.13,0.34),
    new THREE.MeshStandardMaterial({color:0x4a3420,roughness:0.85})); stock.position.z=-0.42; gun.add(stock);
  gun.position.set(0.46,0.82,0.32); g.add(gun);
  g.scale.setScalar(tall);
  g.userData.arms=arms;
  if(smoke){
    const n=90, pos=new Float32Array(n*3);
    for(let i=0;i<n;i++){ pos[i*3]=(Math.random()-0.5)*1.1; pos[i*3+1]=Math.random()*2.1; pos[i*3+2]=(Math.random()-0.5)*1.1; }
    const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
    const pts=new THREE.Points(geo,new THREE.PointsMaterial({color:0x555f6e,size:0.16,transparent:true,opacity:0.4}));
    g.add(pts); g.userData.smoke=pts;
  }
  return g;
}
export function makeClueMarker(){
  const g=new THREE.Group();
  const ring=new THREE.Mesh(new THREE.TorusGeometry(0.55,0.045,10,36),
    new THREE.MeshBasicMaterial({color:0xf0d060}));
  ring.rotation.x=Math.PI/2; ring.position.y=0.12; g.add(ring);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.16,3.4,12,1,true),
    new THREE.MeshBasicMaterial({color:0xf0d060,transparent:true,opacity:0.28,side:THREE.DoubleSide,depthWrite:false}));
  beam.position.y=1.7; g.add(beam);
  const light=new THREE.PointLight(0xf0c040,9,8,1.8); light.position.y=1; g.add(light);
  g.userData.ring=ring;
  return g;
}
