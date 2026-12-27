import { chromium } from 'playwright';
const exe = process.env.HOME + '/workspace/tools/playwright/browsers/linux-160.0.8195.19/chrome-headless-shell-linux64/chrome-headless-shell';
const BASE = process.env.SPN_URL || 'http://127.0.0.1:8944/';
const OUT = process.env.HOME + '/workspace/supernatural-browser/screenshots/';
const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox','--use-gl=swiftshader'] });
const errors=[], bad=[];
const ctx = await browser.newContext({ viewport:{width:412,height:915}, hasTouch:true, isMobile:true,
  userAgent:'Mozilla/5.0 (Linux; Android 14; Xiaomi 14T Pro) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36' });
const page = await ctx.newPage();
page.on('pageerror',e=>errors.push(String(e)));
page.on('console',m=>{ if(m.type()==='error') errors.push(m.text()); });
page.on('response',r=>{ if(r.status()>=400) bad.push(r.status()+' '+r.url()); });
const log=(...a)=>console.log(...a);
await page.goto(BASE,{waitUntil:'load',timeout:90000});
await page.waitForFunction(()=>window.__spnReady===true,{timeout:90000});
await page.waitForTimeout(2500);
log('MENU stats:', await page.evaluate(()=>({eps:document.getElementById('stEpisodes').textContent,
  chars:document.getElementById('stChars').textContent, cont:document.getElementById('continueInfo').textContent})));
await page.screenshot({path:OUT+'01-menu-handy.png'});
// Archiv
await page.tap('#btnArchive'); await page.waitForTimeout(900);
log('ARCHIV:', await page.textContent('#archCount'), 'Karten:', await page.locator('#archGrid .card').count());
await page.screenshot({path:OUT+'02-archiv-handy.png'});
await page.fill('#archSearch','Baby'); await page.waitForTimeout(500);
log('Suche Baby Karten:', await page.locator('#archGrid .card').count(),
    await page.locator('#archGrid .card').first().innerText().catch(()=>'-'));
await page.fill('#archSearch',''); await page.tap('[data-back]'); await page.waitForTimeout(400);
// Charaktere
await page.tap('#btnChars'); await page.waitForTimeout(700);
log('CHARS:', await page.textContent('#charCount'), 'Karten:', await page.locator('#charGrid .card').count());
await page.screenshot({path:OUT+'03-charaktere-handy.png'});
await page.tap('#scrChars [data-back]'); await page.waitForTimeout(400);
// Kampagne starten (S01E01)
await page.tap('#btnContinue');
await page.waitForFunction(()=>window.__spn && window.__spn.state()==='play',{timeout:90000});
await page.waitForTimeout(1800);
log('FALL:', await page.evaluate(()=>({case:__spn.caseId,monster:__spn.monster(),correct:__spn.correctWeapon(),
  fps:__spn.fps(),draw:__spn.drawCalls(),tri:__spn.triangles(),pos:__spn.pos()})));
await page.screenshot({path:OUT+'04-gameplay-handy.png'});
// Joystick-Bewegung per Touch-Drag
const before=await page.evaluate(()=>__spn.pos());
await page.touchscreen.tap(80,800).catch(()=>{});
await page.evaluate(()=>{ const s=document.getElementById('stick'); const r=s.getBoundingClientRect();
  const opts={bubbles:true,cancelable:true};
  const t=new Touch({identifier:7,target:s,clientX:r.left+r.width/2,clientY:r.top+8});
  s.dispatchEvent(new TouchEvent('touchstart',{...opts,changedTouches:[t]})); });
await page.waitForTimeout(1600);
await page.evaluate(()=>{ const s=document.getElementById('stick');
  const t=new Touch({identifier:7,target:s,clientX:80,clientY:800});
  dispatchEvent(new TouchEvent('touchend',{bubbles:true,changedTouches:[t]})); });
const after=await page.evaluate(()=>__spn.pos());
log('JOYSTICK bewegt:', before, '->', after, 'dist', Math.hypot(after.x-before.x,after.z-before.z).toFixed(2));
// 3 Spuren per Bot (Teleport + echter Interact-Pfad)
for(let i=0;i<3;i++){
  await page.evaluate(()=>__spn.teleportToClue());
  await page.waitForTimeout(250);
  await page.tap('#btnAct');
  await page.waitForTimeout(450);
  log('Spur',i+1,'clues=',await page.evaluate(()=>__spn.clues()));
  if(i===2) await page.screenshot({path:OUT+'05-kreatur-erkannt.png'});
}
await page.evaluate(()=>document.getElementById('modal').classList.remove('on'));
// Falsche Waffe, dann richtige
await page.evaluate(()=>{ const wrong=['salz','eisen','silber','wasser','falle','exo','holz','feuer','engel']
  .find(w=>w!==__spn.correctWeapon()&&w!==__spn.altWeapon()); __spn.setWeapon(wrong); __spn.teleportToMonster(); });
await page.waitForTimeout(300);
const hp0=await page.evaluate(()=>__spn.monsterHp());
await page.tap('#btnShoot'); await page.waitForTimeout(500);
log('Falsche Waffe: Monster-HP',hp0,'->',await page.evaluate(()=>__spn.monsterHp()));
await page.evaluate(()=>{ __spn.setWeapon(__spn.correctWeapon()); __spn.teleportToMonster(); });
await page.screenshot({path:OUT+'06-monster-kampf.png'});
for(let i=0;i<10;i++){
  const st=await page.evaluate(()=>__spn.state());
  if(st!=='play') break;
  await page.evaluate(()=>__spn.teleportToMonster());
  await page.tap('#btnShoot');
  await page.waitForTimeout(480);
  log('Schuss',i+1,'Monster-HP',await page.evaluate(()=>__spn.monsterHp()),'State',await page.evaluate(()=>__spn.state()));
}
await page.waitForTimeout(800);
log('ENDE State:',await page.evaluate(()=>__spn.state()),
    'Modal:',(await page.locator('#modalBox').innerText().catch(()=>'' )).slice(0,220).replace(/\n+/g,' | '));
log('Save:',await page.evaluate(()=>localStorage.getItem('spn-jagd-save')));
await page.screenshot({path:OUT+'07-fall-geloest.png'});
log('FPS/DrawCalls:',await page.evaluate(()=>({fps:__spn.fps(),draw:__spn.drawCalls(),tri:__spn.triangles()})));
log('HTTP-Fehler:',bad.length?bad.slice(0,10):'keine');
log('Console/Page-Fehler:',errors.length?errors.slice(0,10):'keine');
await browser.close();
console.log('SPN PLAYTEST DONE');
