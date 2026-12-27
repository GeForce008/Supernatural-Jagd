import * as THREE from 'three';
import { WEAPONS, caseForEpisode, heroStats, mulberry } from './data.js';
import { buildWorld, makeFigure, makeClueMarker } from './world.js';

const VERSION='1.0.0';
const $=id=>document.getElementById(id);
const save=JSON.parse(localStorage.getItem('spn-jagd-save')||'{}');
save.done=save.done||[]; save.xp=save.xp||0; save.hero=save.hero||'dean-winchester';
save.quality=save.quality||'high'; save.sound=save.sound!==false;
const persist=()=>localStorage.setItem('spn-jagd-save',JSON.stringify(save));

let episodes=[], characters=[], playable=[];
let renderer, scene, camera, clock;
let world=null, companion=null, monsterMesh=null, clueMeshes=[];
let state='menu'; // menu | play | pause | over
let cur=null; // aktueller Fall
let player={pos:new THREE.Vector3(0,1.68,10),yaw:0,pitch:0,hp:120,maxHp:120};
let keys={}, joy={x:0,y:0}, running=false, flashOn=true, flashlight, muzzle;
let weaponIdx=0, cluesFound=0, monsterHp=0, monsterActive=false, monsterPos=new THREE.Vector3();
let lastHurt=0, shootCd=0, emfBeep=0, elapsed=0, frames=0, fps=0, fpsT=0;
let audio=null;

// ---------- Audio (synthetisiert, eigene Sounds) ----------
function ensureAudio(){ if(!audio && save.sound){ try{ audio=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} }
  if(audio && audio.state==='suspended') audio.resume(); }
function tone(freq,dur,type='sine',gain=0.12,slide=0){ if(!audio||!save.sound)return;
  const o=audio.createOscillator(),g=audio.createGain(); o.type=type; o.frequency.value=freq;
  if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),audio.currentTime+dur);
  g.gain.setValueAtTime(gain,audio.currentTime); g.gain.exponentialRampToValueAtTime(0.0001,audio.currentTime+dur);
  o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime+dur); }
function noise(dur=0.18,gain=0.3,fc=900){ if(!audio||!save.sound)return;
  const len=audio.sampleRate*dur, buf=audio.createBuffer(1,len,audio.sampleRate), d=buf.getChannelData(0);
  for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*(1-i/len);
  const src=audio.createBufferSource(); src.buffer=buf;
  const f=audio.createBiquadFilter(); f.type='lowpass'; f.frequency.value=fc;
  const g=audio.createGain(); g.gain.value=gain;
  src.connect(f).connect(g).connect(audio.destination); src.start(); }
const sfx={ shot:()=>{noise(0.22,0.42,1400);tone(90,0.16,'triangle',0.22,-50);},
  clue:()=>{tone(880,0.16,'sine',0.12);setTimeout(()=>tone(1320,0.22,'sine',0.1),110);},
  hurt:()=>tone(160,0.25,'sawtooth',0.14,-70),
  growl:()=>{tone(62,0.9,'sawtooth',0.16,26);noise(0.7,0.08,320);},
  win:()=>{[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,0.34,'triangle',0.13),i*140));},
  emf:(v)=>tone(1200+v*900,0.05,'square',0.028) };

// ---------- UI Helfer ----------
function show(id){ for(const s of document.querySelectorAll('.screen')) s.classList.toggle('on',s.id===id);
  $('hud').classList.toggle('on',!id); }
function toast(msg,ms=3400){ const t=$('toast'); t.innerHTML=msg; t.style.display='block';
  clearTimeout(t._h); t._h=setTimeout(()=>t.style.display='none',ms); }
function objective(msg){ $('objective').textContent=msg; }
function modal(html){ $('modalBox').innerHTML=html; $('modal').classList.add('on'); }
function closeModal(){ $('modal').classList.remove('on'); }
function level(){ return 1+Math.floor(save.xp/300); }
function refreshMenu(){
  $('stEpisodes').textContent=episodes.length; $('stChars').textContent=characters.length;
  $('stDone').textContent=save.done.length; $('stXP').textContent=save.xp; $('stLvl').textContent=level();
  const next=episodes.find(e=>!save.done.includes(e.id))||episodes[0];
  $('continueInfo').textContent=next?`Nächster Fall: ${next.id} „${next.title}“ (${next.year})`:'Alle Fälle gelöst!';
  $('btnContinue').dataset.ep=next?next.id:'';
  document.querySelectorAll('.qbtn').forEach(b=>b.classList.toggle('on',b.dataset.q===save.quality));
  $('btnSound').textContent=save.sound?'🔊 Ton an':'🔇 Ton aus';
  $('ver').textContent=VERSION;
}

// ---------- Archiv / Charaktere ----------
function renderArchive(){
  const q=$('archSearch').value.trim().toLowerCase(), season=$('archSeason').value;
  const list=episodes.filter(e=>(!season||e.season==season)&&
    (!q||e.title.toLowerCase().includes(q)||e.id.toLowerCase()===q||e.id.toLowerCase().includes(q)));
  $('archCount').textContent=`${list.length} von ${episodes.length} Folgen`;
  $('archGrid').innerHTML=list.slice(0,400).map(e=>{ const c=caseForEpisode(e); const done=save.done.includes(e.id);
    return `<div class="card" data-ep="${e.id}"><div class="code">${e.id} · ${e.year} · ${'★'.repeat(c.difficulty)}</div>
    <h3>${e.title}</h3><p>${c.location.name} · Kreatur unbekannt – finde die Spuren.<br>${done?'<span class="done">✔ Fall gelöst</span>':'Noch offen'} · ${c.xp} XP</p></div>`;}).join('')
    ||'<p class="note">Keine Folge gefunden.</p>';
  $('archGrid').querySelectorAll('[data-ep]').forEach(el=>el.onclick=()=>startCase(el.dataset.ep));
}
function initials(name){ return name.split(/[\s/]+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase(); }
function renderChars(){
  const q=$('charSearch').value.trim().toLowerCase(), f=$('charFilter').value;
  const list=characters.filter(c=>(!f||c.rolle===f)&&(!q||c.name.toLowerCase().includes(q)));
  $('charCount').textContent=`${list.length} von ${characters.length} Figuren`;
  $('charGrid').innerHTML=list.map(c=>`<div class="card" data-char="${c.id}">
    <div class="avatar" style="background:${c.farbe||'#3a2c1e'}">${initials(c.name)}</div>
    <h3>${c.name}</h3><span class="badge">${c.rolle}</span><span class="badge">Staffeln ${c.staffeln}</span>
    ${c.spielbar?'<span class="badge" style="background:#c9a227;color:#171106">Spielbar</span>':''}
    <p>${c.beschreibung}</p><p style="margin-top:5px"><b style="color:#f0d060">Fähigkeit:</b> ${c.faehigkeit}</p></div>`).join('')
    ||'<p class="note">Niemand gefunden.</p>';
  $('charGrid').querySelectorAll('[data-char]').forEach(el=>el.onclick=()=>{
    const c=characters.find(x=>x.id===el.dataset.char);
    if(c && c.spielbar){ save.hero=c.id; persist(); $('selHero').value=c.id; toast(`${c.name} ist jetzt dein Jäger.`); show('scrMenu'); refreshMenu(); }
  });
}

// ---------- 3D Setup ----------
function setupRenderer(){
  renderer=new THREE.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.12;
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  scene=new THREE.Scene(); camera=new THREE.PerspectiveCamera(72,1,0.1,320);
  clock=new THREE.Clock();
  flashlight=new THREE.SpotLight(0xffe6bb,36,34,0.46,0.5,1.35);
  flashlight.castShadow=true; flashlight.shadow.mapSize.set(1024,1024); flashlight.shadow.bias=-0.0004;
  scene.add(flashlight); scene.add(flashlight.target);
  muzzle=new THREE.PointLight(0xffc46b,0,16,1.8); scene.add(muzzle);
  applyQuality(); resize();
  addEventListener('resize',resize);
}
function applyQuality(){
  const dpr=window.devicePixelRatio||1;
  const cap=save.quality==='high'?2:save.quality==='mid'?1.5:1;
  renderer.setPixelRatio(Math.min(dpr,cap));
  renderer.shadowMap.enabled=save.quality!=='low';
  resize();
}
function resize(){ if(!renderer)return; renderer.setSize(innerWidth,innerHeight,false);
  camera.aspect=innerWidth/innerHeight; camera.fov=camera.aspect<0.8?84:camera.aspect<1.2?76:70; camera.updateProjectionMatrix(); }

// Menü-Hintergrund: Motel-Szene langsam rotierend
async function menuBackdrop(){
  if(world) { scene.remove(world.group); }
  const { LOCATIONS }=await import('./data.js');
  world=await buildWorld(scene,LOCATIONS[0],save.quality);
  player.pos.set(0,3.1,18); player.yaw=0.12; player.pitch=-0.03;
}

// ---------- Fall starten ----------
async function startCase(epId){
  ensureAudio();
  const ep=episodes.find(e=>e.id===epId); if(!ep) return;
  cur=caseForEpisode(ep);
  closeModal(); show(null); state='loading';
  objective('Die Jagd beginnt …'); toast(`<b>${ep.id} „${ep.title}“</b><br>${cur.brief}`,4200);
  if(world) scene.remove(world.group);
  if(companion) scene.remove(companion);
  if(monsterMesh) scene.remove(monsterMesh);
  clueMeshes.forEach(m=>scene.remove(m)); clueMeshes=[];
  world=await buildWorld(scene,cur.location,save.quality);
  const hero=characters.find(c=>c.id===save.hero)||playable[0];
  const st=heroStats(save.hero);
  player.pos.set(0,1.68,11); player.yaw=0; player.pitch=0;
  player.maxHp=st.hp; player.hp=st.hp;
  // Begleiter: der jeweils andere Bruder / Castiel
  const buddyId=save.hero==='sam-winchester'?'dean-winchester':'sam-winchester';
  companion=makeFigure(buddyId==='sam-winchester'
    ?{coat:0x4a4238,shirt:0x27435e,hair:0x3a2a1c,tall:1.06}
    :{coat:0x2e2118,shirt:0x6e1f24,hair:0x241a10,tall:1.0});
  companion.position.set(1.6,0,12.5); scene.add(companion);
  const buddyLight=new THREE.PointLight(0xffe2b0,7,11,1.8); buddyLight.position.y=1.5; companion.add(buddyLight);
  // Spuren deterministisch verteilen
  const rnd=mulberry(cur.seed^0x9e3779b9);
  cluesFound=0;
  const blocked=(x,z)=>world.colliders.some(c=>c.box
    ? Math.abs(x-c.x)<c.hw+1.6&&Math.abs(z-c.z)<c.hd+1.6
    : Math.hypot(x-c.x,z-c.z)<c.r+1.6);
  for(let i=0;i<3;i++){
    let cx=0,cz=-14;
    for(let tries=0;tries<60;tries++){
      const a=rnd()*Math.PI*2, r=11+rnd()*20;
      cx=Math.cos(a)*r; cz=Math.sin(a)*r;
      if(Math.abs(cz)<4.6) cz+=Math.sign(cz||1)*5.5;
      if(!blocked(cx,cz)&&Math.hypot(cx,cz-11)>8) break;
    }
    const m=makeClueMarker();
    m.position.set(cx,0,cz);
    m.userData.idx=i; m.userData.taken=false;
    scene.add(m); clueMeshes.push(m);
  }
  // Monster (schläft, bis Spuren gefunden / Nähe)
  const mo=cur.monster;
  monsterMesh=makeFigure({coat:mo.body,shirt:mo.body,skin:0x9a958a,hair:0x0c0c0e,tall:mo.scale,eyes:mo.eye,smoke:true,monster:true});
  monsterPos.set((rnd()-0.5)*30,0,-15-rnd()*9);
  if(blocked(monsterPos.x,monsterPos.z)) monsterPos.set(6,0,-12);
  monsterMesh.position.copy(monsterPos); monsterMesh.visible=false; scene.add(monsterMesh);
  monsterHp=mo.hp+Math.floor(cur.difficulty/2); monsterActive=false;
  weaponIdx=0; updateWeaponHud(); updateHud();
  objective(`Finde 3 Spuren in: ${cur.location.name} · EMF führt dich.`);
  $('hudCase').textContent=`${ep.id} „${ep.title}“`;
  $('hudHero').textContent=`${hero?hero.name:''} · ${st.special}`;
  state='play';
  if(matchMedia('(pointer:fine)').matches) $('gl').requestPointerLock?.().catch?.(()=>{});
  window.__spn={state:()=>state,caseId:ep.id,clues:()=>cluesFound,monster:()=>cur.monster.id,
    weapon:()=>WEAPONS[weaponIdx].id,hp:()=>player.hp,monsterHp:()=>monsterHp,
    pos:()=>({x:player.pos.x,z:player.pos.z}),fps:()=>fps,
    drawCalls:()=>renderer.info.render.calls,triangles:()=>renderer.info.render.triangles,
    teleportToClue:()=>{ const m=clueMeshes.find(c=>!c.userData.taken); if(m){player.pos.set(m.position.x,1.68,m.position.z+1.2);} },
    teleportToMonster:()=>{ player.pos.set(0,1.68,9); monsterPos.set(0,0,2.5);
      if(monsterMesh)monsterMesh.position.copy(monsterPos); player.yaw=0; player.pitch=0; },
    interact:()=>interact(), shoot:()=>shoot(), setWeapon:(id)=>{weaponIdx=WEAPONS.findIndex(w=>w.id===id);updateWeaponHud();},
    correctWeapon:()=>cur.monster.weapon,altWeapon:()=>cur.monster.alt};
}
function aimAtMonster(){
  const dx=monsterPos.x-player.pos.x, dz=monsterPos.z-player.pos.z;
  player.yaw=Math.atan2(-dx,-dz); player.pitch=0;
}
function updateWeaponHud(){ $('weaponName').textContent=`${WEAPONS[weaponIdx].icon} ${WEAPONS[weaponIdx].name}`; }
function updateHud(){
  $('hpFill').style.width=Math.max(0,player.hp/player.maxHp*100)+'%';
  $('clueTxt').textContent=`Spuren ${cluesFound}/3`;
}
function cycleWeapon(){ weaponIdx=(weaponIdx+1)%WEAPONS.length; updateWeaponHud();
  toast(`${WEAPONS[weaponIdx].icon} <b>${WEAPONS[weaponIdx].name}</b><br><small>${WEAPONS[weaponIdx].desc}</small>`,2100); }
function interact(){
  if(state!=='play')return;
  const m=clueMeshes.find(c=>!c.userData.taken && c.position.distanceTo(player.pos)<2.6);
  if(!m){ toast('Hier ist nichts. Folge dem EMF-Ausschlag zu den goldenen Spuren.',1800); return; }
  m.userData.taken=true; m.visible=false; cluesFound++; sfx.clue(); updateHud();
  const clue=cur.clues[m.userData.idx];
  if(cluesFound<3){ toast(`🔎 <b>Spur ${cluesFound}/3</b><br>${clue.text}`,4600);
    objective(`Spuren ${cluesFound}/3 – weiter suchen.`); }
  else{
    monsterActive=true; monsterMesh.visible=true; sfx.growl();
    modal(`<h2>Die Kreatur ist erkannt</h2><p>${clue.text}</p>
      <p><b style="color:#f0d060">${cur.monster.hint}</b></p>
      <p class="note">Wähle mit WAFFE (Q) die richtige Waffe und triff die Kreatur ${monsterHp}×. Falsche Waffen prallen ab.</p>
      <button class="btn primary" onclick="document.getElementById('modal').classList.remove('on')"><b>Los geht die Jagd</b></button>`);
    objective(`Vertreibe: ${cur.monster.name} · richtige Waffe wählen!`);
  }
}
function shoot(){
  if(state!=='play'||shootCd>0)return;
  ensureAudio(); shootCd=0.34; sfx.shot();
  muzzle.position.copy(player.pos); muzzle.intensity=42;
  setTimeout(()=>muzzle.intensity=0,70);
  player.pitch+=0.012;
  if(!monsterActive){ toast('Noch kein Ziel. Erst die 3 Spuren finden.',1600); return; }
  const toM=new THREE.Vector3().subVectors(monsterPos,player.pos); toM.y=0;
  const dist=toM.length();
  const dir=new THREE.Vector3(-Math.sin(player.yaw),0,-Math.cos(player.yaw));
  const angle=dir.angleTo(toM.clone().normalize());
  if(dist>30||angle>0.16){ toast('Daneben! Zielen: Kreatur ins Fadenkreuz.',1300); return; }
  const w=WEAPONS[weaponIdx];
  const correct=w.id===cur.monster.weapon||w.id===cur.monster.alt;
  if(!correct){ toast(`❌ ${w.name} wirkt nicht gegen ${cur.monster.name}! ${cur.monster.hint}`,3000); sfx.hurt(); return; }
  const st=heroStats(save.hero);
  monsterHp-=st.dmg;
  monsterMesh.position.y=0.25; setTimeout(()=>{if(monsterMesh)monsterMesh.position.y=0;},130);
  // Rückstoß
  monsterPos.add(toM.normalize().multiplyScalar(1.6));
  toast(`💥 Treffer mit ${w.name}! ${monsterHp>0?`Noch ${Math.ceil(monsterHp)} Treffer.`:'Das war es!'}`,1700);
  if(monsterHp<=0) winCase();
}
function winCase(){
  state='over'; sfx.win();
  if(monsterMesh) monsterMesh.visible=false;
  const first=!save.done.includes(cur.ep.id);
  if(first) save.done.push(cur.ep.id);
  const xpGain=Math.round(cur.xp*(first?1:0.35)*(save.hero==='bobby-singer'?1.25:1));
  save.xp+=xpGain; persist(); refreshMenu();
  const idx=episodes.findIndex(e=>e.id===cur.ep.id);
  const next=episodes[idx+1];
  modal(`<h2>✔ Fall gelöst!</h2>
    <p><b>${cur.ep.id} „${cur.ep.title}“</b> – ${cur.monster.name} wurde vertrieben. Die Stadt kann wieder schlafen.</p>
    <p>+${xpGain} XP · Level ${level()} · ${save.done.length}/${episodes.length} Fälle gelöst</p>
    <div class="menu">
      ${next?`<button class="btn primary" id="mNext"><b>▶ Nächster Fall: ${next.id}</b><small>„${next.title}“</small></button>`:''}
      <button class="btn" id="mMenu"><b>Hauptmenü</b><small>Archiv, Charaktere, Fortschritt</small></button>
    </div>`);
  if(next) $('mNext').onclick=()=>startCase(next.id);
  $('mMenu').onclick=async()=>{ closeModal(); state='menu'; show('scrMenu'); refreshMenu(); await menuBackdrop(); };
  document.exitPointerLock?.();
}
function loseCase(){
  state='over'; sfx.growl();
  modal(`<h2>💀 Die Kreatur hat gewonnen</h2>
    <p>${cur.monster.name} war diesmal schneller. Aber Jäger stehen wieder auf – wie immer.</p>
    <p class="note">Tipp: ${cur.monster.hint} Rennen mit RENNEN/Shift, Abstand halten, dann schießen.</p>
    <div class="menu"><button class="btn primary" id="mRetry"><b>↻ Fall erneut jagen</b></button>
    <button class="btn" id="mMenu2"><b>Hauptmenü</b></button></div>`);
  $('mRetry').onclick=()=>startCase(cur.ep.id);
  $('mMenu2').onclick=async()=>{ closeModal(); state='menu'; show('scrMenu'); await menuBackdrop(); };
  document.exitPointerLock?.();
}
function pauseMenu(){
  if(state!=='play')return; state='pause'; document.exitPointerLock?.();
  modal(`<h2>Pause</h2><p>${cur.ep.id} „${cur.ep.title}“ · Spuren ${cluesFound}/3 · Waffe: ${WEAPONS[weaponIdx].name}</p>
    <div class="row"><span class="note">Grafik:</span>
    ${['high','mid','low'].map(q=>`<button class="pill ${save.quality===q?'on':''}" data-pq="${q}">${{high:'Hoch',mid:'Mittel',low:'Niedrig'}[q]}</button>`).join('')}
    <button class="pill" id="pSound">${save.sound?'🔊 Ton an':'🔇 Ton aus'}</button></div>
    <div class="menu" style="margin-top:14px">
    <button class="btn primary" id="pResume"><b>▶ Weiter jagen</b></button>
    <button class="btn" id="pQuit"><b>Fall verlassen</b><small>Zum Hauptmenü</small></button></div>`);
  $('modalBox').querySelectorAll('[data-pq]').forEach(b=>b.onclick=()=>{ save.quality=b.dataset.pq; persist(); applyQuality(); pauseMenu(); refreshMenu(); });
  $('pSound').onclick=()=>{ save.sound=!save.sound; persist(); refreshMenu(); pauseMenu(); };
  $('pResume').onclick=()=>{ closeModal(); state='play'; };
  $('pQuit').onclick=async()=>{ closeModal(); state='menu'; show('scrMenu'); refreshMenu(); await menuBackdrop(); };
}

// ---------- Eingabe ----------
function bindInput(){
  addEventListener('keydown',e=>{ keys[e.code]=true;
    if(state==='play'){ if(e.code==='KeyE')interact(); if(e.code==='KeyQ')cycleWeapon();
      if(e.code==='KeyF'){flashOn=!flashOn;toast(flashOn?'🔦 Taschenlampe an':'Taschenlampe aus',1100);}
      if(e.code==='Space'){e.preventDefault();shoot();} if(e.code==='Escape')pauseMenu(); }});
  addEventListener('keyup',e=>keys[e.code]=false);
  const cv=$('gl');
  cv.addEventListener('click',()=>{ if(state==='play'&&matchMedia('(pointer:fine)').matches){
    if(document.pointerLockElement!==cv) cv.requestPointerLock?.().catch?.(()=>{}); else shoot(); }});
  document.addEventListener('mousemove',e=>{ if(document.pointerLockElement===cv&&state==='play'){
    player.yaw-=e.movementX*0.0023; player.pitch=Math.max(-1.1,Math.min(1.1,player.pitch-e.movementY*0.0023)); }});
  // Touch: Joystick links, Blick rechts
  const stick=$('stick'), knob=$('knob'); let stickId=null, lookId=null, lookLast=null;
  function stickMove(t){ const r=stick.getBoundingClientRect();
    let dx=(t.clientX-(r.left+r.width/2))/(r.width/2), dy=(t.clientY-(r.top+r.height/2))/(r.height/2);
    const len=Math.hypot(dx,dy); if(len>1){dx/=len;dy/=len;}
    joy.x=dx; joy.y=dy; knob.style.transform=`translate(calc(-50% + ${dx*36}px),calc(-50% + ${dy*36}px))`; }
  stick.addEventListener('touchstart',e=>{e.preventDefault();ensureAudio();stickId=e.changedTouches[0].identifier;stickMove(e.changedTouches[0]);},{passive:false});
  addEventListener('touchmove',e=>{ for(const t of e.changedTouches){
    if(t.identifier===stickId) stickMove(t);
    if(t.identifier===lookId&&lookLast&&state==='play'){
      player.yaw-=(t.clientX-lookLast.x)*0.0052;
      player.pitch=Math.max(-1.1,Math.min(1.1,player.pitch-(t.clientY-lookLast.y)*0.0052));
      lookLast={x:t.clientX,y:t.clientY}; } } },{passive:true});
  const endTouch=e=>{ for(const t of e.changedTouches){
    if(t.identifier===stickId){stickId=null;joy.x=joy.y=0;knob.style.transform='translate(-50%,-50%)';}
    if(t.identifier===lookId){lookId=null;lookLast=null;} } };
  addEventListener('touchend',endTouch); addEventListener('touchcancel',endTouch);
  cv.addEventListener('touchstart',e=>{ ensureAudio();
    for(const t of e.changedTouches){ if(t.clientX>innerWidth*0.42&&lookId===null){
      lookId=t.identifier; lookLast={x:t.clientX,y:t.clientY}; } } },{passive:true});
  const bindBtn=(id,fn)=>{ const el=$(id);
    el.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();ensureAudio();fn();},{passive:false});
    el.addEventListener('mousedown',e=>{e.preventDefault();fn();}); };
  bindBtn('btnShoot',shoot); bindBtn('btnAct',interact); bindBtn('btnWeapon',cycleWeapon);
  bindBtn('btnLight',()=>{flashOn=!flashOn;toast(flashOn?'🔦 Taschenlampe an':'Taschenlampe aus',1100);});
  bindBtn('btnRun',()=>{running=!running;$('btnRun').style.background=running?'rgba(201,162,39,.6)':'';toast(running?'🏃 Rennen an':'Gehen',900);});
  $('btnPause').onclick=pauseMenu;
}

// ---------- Hauptloop ----------
function step(dt){
  elapsed+=dt; frames++; fpsT+=dt;
  if(fpsT>=0.5){ fps=Math.round(frames/fpsT); frames=0; fpsT=0; }
  if(state==='menu'){ player.yaw=0.12+Math.sin(elapsed*0.07)*0.16; }
  if(state==='play'){
    shootCd=Math.max(0,shootCd-dt);
    const st=heroStats(save.hero);
    let mx=joy.x, mz=joy.y;
    if(keys.KeyW||keys.ArrowUp)mz-=1; if(keys.KeyS||keys.ArrowDown)mz+=1;
    if(keys.KeyA||keys.ArrowLeft)mx-=1; if(keys.KeyD||keys.ArrowRight)mx+=1;
    const len=Math.hypot(mx,mz); if(len>1){mx/=len;mz/=len;}
    const sprint=running||keys.ShiftLeft||keys.ShiftRight;
    const speed=(sprint?7.4:4.6)*st.speed;
    const sin=Math.sin(player.yaw), cos=Math.cos(player.yaw);
    // Vorwärts = Blickrichtung (-sin,-cos), Rechts = (cos,-sin)
    const vx=(-sin*-mz + cos*mx)*speed, vz=(-cos*-mz + -sin*mx)*speed;
    player.pos.x+=vx*dt; player.pos.z+=vz*dt;
    // Kollision + Grenze
    const R=world?world.radius:40;
    const d=Math.hypot(player.pos.x,player.pos.z);
    if(d>R){ player.pos.x*=R/d; player.pos.z*=R/d; }
    if(world) for(const c of world.colliders){
      if(c.box){ const dx=player.pos.x-c.x, dz=player.pos.z-c.z;
        if(Math.abs(dx)<c.hw+0.5&&Math.abs(dz)<c.hd+0.5){
          const px=c.hw+0.5-Math.abs(dx), pz=c.hd+0.5-Math.abs(dz);
          if(px<pz) player.pos.x=c.x+Math.sign(dx||1)*(c.hw+0.5);
          else player.pos.z=c.z+Math.sign(dz||1)*(c.hd+0.5); } }
      else { const dx=player.pos.x-c.x, dz=player.pos.z-c.z, dd=Math.hypot(dx,dz), min=c.r+0.55;
        if(dd<min&&dd>0.001){ player.pos.x=c.x+dx/dd*min; player.pos.z=c.z+dz/dd*min; } } }
    player.pos.y=1.68+Math.sin(elapsed*(sprint?11:8))*((mx||mz)?0.035:0.008);
    // Begleiter folgt
    if(companion){
      const tx=player.pos.x+Math.cos(player.yaw)*2.15-Math.sin(player.yaw)*1.7;
      const tz=player.pos.z-Math.sin(player.yaw)*2.15-Math.cos(player.yaw)*1.7;
      const dx=tx-companion.position.x, dz=tz-companion.position.z, dd=Math.hypot(dx,dz);
      if(dd>0.4){ const sp=Math.min(dd*2.2,7.6)*dt;
        companion.position.x+=dx/dd*sp; companion.position.z+=dz/dd*sp;
        companion.rotation.y=Math.atan2(dx,dz); }
      const swing=Math.sin(elapsed*8)*Math.min(1,dd)*0.55;
      companion.userData.arms[0].rotation.x=swing; companion.userData.arms[1].rotation.x=-swing-0.5;
      companion.position.y=Math.abs(Math.sin(elapsed*8))*0.05*Math.min(1,dd);
    }
    // Spuren pulsieren + EMF
    let nearest=1e9;
    for(const m of clueMeshes){ if(m.userData.taken)continue;
      m.userData.ring.scale.setScalar(1+Math.sin(elapsed*4)*0.14);
      m.rotation.y+=dt*0.8;
      nearest=Math.min(nearest,m.position.distanceTo(player.pos)); }
    const mDist=monsterActive?monsterPos.distanceTo(player.pos):1e9;
    const emfBase=cluesFound<3?Math.max(0,1-nearest/26):Math.max(0,1-mDist/30);
    const emf=Math.min(1,emfBase+(monsterActive?0.25:0));
    $('emfFill').style.width=(emf*100)+'%';
    $('emfTxt').textContent='EMF '+(emf*9.9).toFixed(1);
    emfBeep-=dt;
    if(emf>0.12&&emfBeep<=0){ sfx.emf(emf); emfBeep=0.55-emf*0.42; }
    // Monster-KI
    if(monsterActive&&monsterMesh){
      const dx=player.pos.x-monsterPos.x, dz=player.pos.z-monsterPos.z, dd=Math.hypot(dx,dz);
      const sp=cur.monster.speed*(0.85+cur.difficulty*0.09);
      if(dd>1.55){ monsterPos.x+=dx/dd*sp*dt; monsterPos.z+=dz/dd*sp*dt; }
      monsterMesh.position.copy(monsterPos);
      monsterMesh.position.y=Math.sin(elapsed*3.2)*0.07;
      monsterMesh.rotation.y=Math.atan2(dx,dz);
      const sw=Math.sin(elapsed*6.5)*0.7;
      monsterMesh.userData.arms[0].rotation.x=-1.15+sw*0.35;
      monsterMesh.userData.arms[1].rotation.x=-1.15-sw*0.35;
      if(dd<1.9&&elapsed-lastHurt>0.95){ lastHurt=elapsed;
        player.hp-=9+cur.difficulty*2.2; sfx.hurt(); updateHud();
        toast('🩸 Die Kreatur trifft dich! Abstand gewinnen und schießen!',1700);
        if(player.hp<=0){ player.hp=0; updateHud(); loseCase(); } }
    }
  }
  if(world&&world.rain){ const p=world.rain.geometry.attributes.position;
    for(let i=0;i<p.count;i++){ let y=p.getY(i)-dt*17; if(y<0)y=26; p.setY(i,y); }
    p.needsUpdate=true; }
  camera.position.copy(player.pos);
  camera.rotation.order='YXZ'; camera.rotation.y=player.yaw; camera.rotation.x=player.pitch;
  flashlight.visible=flashOn&&state!=='menu';
  flashlight.position.copy(player.pos);
  const look=new THREE.Vector3(-Math.sin(player.yaw)*Math.cos(player.pitch),Math.sin(player.pitch),-Math.cos(player.yaw)*Math.cos(player.pitch));
  flashlight.target.position.copy(player.pos).add(look.multiplyScalar(18));
  renderer.render(scene,camera);
}
function loop(){ requestAnimationFrame(loop); step(Math.min(clock.getDelta(),0.08)); }

// ---------- Start ----------
async function init(){
  try{
    const [epRes,chRes]=await Promise.all([fetch('data/episodes.json'),fetch('data/characters.json')]);
    episodes=await epRes.json(); characters=await chRes.json();
  }catch(e){ $('loadMsg').textContent='Daten konnten nicht geladen werden. Bitte Seite neu laden.'; return; }
  playable=characters.filter(c=>c.spielbar);
  if(!playable.find(c=>c.id===save.hero)) save.hero=playable[0]?.id||'dean-winchester';
  $('selHero').innerHTML=playable.map(c=>`<option value="${c.id}">${c.name}</option>`).join('');
  $('selHero').value=save.hero;
  $('selHero').onchange=e=>{save.hero=e.target.value;persist();refreshMenu();};
  $('archSeason').innerHTML='<option value="">Alle Staffeln</option>'+
    [...new Set(episodes.map(e=>e.season))].map(s=>`<option value="${s}">Staffel ${s}</option>`).join('');
  const roles=[...new Set(characters.map(c=>c.rolle))].sort();
  $('charFilter').innerHTML='<option value="">Alle Rollen</option>'+roles.map(r=>`<option>${r}</option>`).join('');
  $('archSearch').oninput=renderArchive; $('archSeason').onchange=renderArchive;
  $('charSearch').oninput=renderChars; $('charFilter').onchange=renderChars;
  $('btnContinue').onclick=()=>startCase($('btnContinue').dataset.ep);
  $('btnArchive').onclick=()=>{renderArchive();show('scrArchive');};
  $('btnChars').onclick=()=>{renderChars();show('scrChars');};
  $('btnHow').onclick=()=>modal(`<h2>📖 So spielt man</h2>
    <p><b>Ziel:</b> Wähle einen Fall (jede der ${episodes.length} Folgen), finde nachts 3 goldene Spuren, erkenne die Kreatur und vertreibe sie mit der richtigen Waffe.</p>
    <p><b>📱 Handy:</b> Linker Joystick = laufen, rechts wischen = schauen, SCHUSS / AKTION / WAFFE / LICHT / RENNEN als große Buttons.</p>
    <p><b>🖥️ PC:</b> WASD laufen, Maus schauen (Klick ins Spiel), Klick/Leertaste schießen, E Aktion, Q Waffe, F Taschenlampe, Shift rennen.</p>
    <p><b>EMF:</b> Je höher der Ausschlag und je schneller das Piepen, desto näher ist Spur oder Kreatur.</p>
    <p><b>Waffen:</b> ${WEAPONS.map(w=>`${w.icon} ${w.name}`).join(' · ')}. Falsche Waffe = kein Schaden. Die Hinweise verraten die Schwäche.</p>
    <p><b>Begleiter:</b> Dein Bruder jagt mit und leuchtet dir den Weg.</p>
    <button class="btn primary" onclick="document.getElementById('modal').classList.remove('on')"><b>Verstanden – jagen!</b></button>`);
  document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{show('scrMenu');refreshMenu();});
  document.querySelectorAll('.qbtn').forEach(b=>b.onclick=()=>{save.quality=b.dataset.q;persist();applyQuality();refreshMenu();
    toast('Grafik: '+b.textContent+' (wird beim nächsten Fall voll übernommen)',2000);});
  $('btnSound').onclick=()=>{save.sound=!save.sound;persist();refreshMenu();ensureAudio();};
  setupRenderer(); bindInput();
  await menuBackdrop();
  refreshMenu(); show('scrMenu'); state='menu';
  $('loading').style.display='none';
  window.__spnReady=true;
  loop();
}
init();
