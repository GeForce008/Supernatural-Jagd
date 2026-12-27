// Fall-Generator: Aus Episoden-Fakten (Staffel/Folge/Titel) wird deterministisch
// ein spielbarer Fall abgeleitet. Alle Texte sind eigene Werke.
export const WEAPONS = [
  { id:'salz',   name:'Salzflinte',        icon:'🧂', desc:'Salzschrot vertreibt Geister und schwächt fast alles.' },
  { id:'eisen',  name:'Eisenstange',       icon:'🔩', desc:'Reines Eisen bricht Geistererscheinungen.' },
  { id:'silber', name:'Silberklinge',      icon:'🗡️', desc:'Silber tötet Werwölfe, Gestaltwandler und Vampire.' },
  { id:'wasser', name:'Weihwasser',        icon:'💧', desc:'Brennt Dämonen wie Säure.' },
  { id:'falle',  name:'Teufelsfalle',      icon:'⭐', desc:'Das Siegel hält Dämonen fest und schwächt sie.' },
  { id:'exo',    name:'Exorzismus',        icon:'📜', desc:'Die lateinischen Worte treiben Dämonen aus.' },
  { id:'holz',   name:'Holzpflock',        icon:'🪵', desc:'Gegen Trickster, Heidengötter und manches Waldwesen.' },
  { id:'feuer',  name:'Feuer / Benzin',    icon:'🔥', desc:'Verbrennen beendet Wendigos, Hexen und Überreste.' },
  { id:'engel',  name:'Engelklinge',       icon:'⚔️', desc:'Die einzige Waffe gegen Engel und Höllenfürsten.' },
];
export const MONSTERS = [
  { id:'geist',    name:'Geist',            weapon:'salz',   alt:'eisen',  eye:0x9fd8ff, body:0x2a3644, scale:1.0, speed:2.2, hp:3,
    clue:'EMF schlägt aus, die Luft wird eisig. Salzlinien an der Tür wurden verwischt.',
    hint:'Ein Geist. Salz oder Eisen vertreibt ihn – dann die Überreste finden.' },
  { id:'daemon',   name:'Dämon',            weapon:'exo',    alt:'falle',  eye:0x111111, body:0x1a1214, scale:1.05, speed:2.6, hp:4,
    clue:'Schwefelgeruch in der Luft. Jemand hat mit schwarzen Augen gelächelt.',
    hint:'Schwarze Augen, Schwefel: ein Dämon. Exorzismus oder Teufelsfalle!' },
  { id:'vampir',   name:'Vampir',           weapon:'silber', alt:null,     eye:0xff2233, body:0x241318, scale:1.0, speed:3.1, hp:4,
    clue:'Blutleere Opfer, keine Bissspuren am Hals – die Zähne sitzen anders.',
    hint:'Ein Vampir. Silberklinge und Kopf ab – anders geht es nicht.' },
  { id:'werwolf',  name:'Werwolf',          weapon:'silber', alt:null,     eye:0xffaa00, body:0x2b2118, scale:1.12, speed:3.4, hp:4,
    clue:'Vollmond, herausgerissene Herzen, Krallenspuren an der Tür.',
    hint:'Werwolf. Nur Silber ins Herz beendet das.' },
  { id:'hexe',     name:'Hexe',             weapon:'feuer',  alt:null,     eye:0xb26bff, body:0x1d1526, scale:0.96, speed:2.4, hp:3,
    clue:'Ein Hexenbeutel unter dem Bett: Knochen, Kräuter, ein Foto.',
    hint:'Eine Hexe wirkt hier. Feuer zerstört ihre Macht und sie gleich mit.' },
  { id:'wendigo',  name:'Wendigo',          weapon:'feuer',  alt:null,     eye:0xffdd88, body:0x33261a, scale:1.25, speed:3.2, hp:5,
    clue:'Es ruft mit der Stimme eines Vermissten aus dem Wald. Geh nicht hin.',
    hint:'Wendigo – uralt, schnell, hungrig. Nur Feuer stoppt ihn.' },
  { id:'wandler',  name:'Gestaltwandler',   weapon:'silber', alt:null,     eye:0xdddddd, body:0x222222, scale:1.0, speed:2.8, hp:4,
    clue:'Kameraaufnahmen zeigen dieselbe Person an zwei Orten. Netzhaut leuchtet auf.',
    hint:'Gestaltwandler. Silber ins Herz.' },
  { id:'trickster',name:'Trickster',        weapon:'holz',   alt:null,     eye:0xffcc33, body:0x2a1e10, scale:0.98, speed:2.9, hp:4,
    clue:'Die Todesfälle sind absurd, fast wie ein schlechter Witz. Jemand lacht.',
    hint:'Ein Trickster spielt mit euch. Holzpflock, getränkt im Blut der Opfer.' },
  { id:'engel',    name:'Gefallener Engel', weapon:'engel',  alt:null,     eye:0xcfe8ff, body:0x1c2430, scale:1.08, speed:2.7, hp:5,
    clue:'Ausgebrannte Flügelabdrücke im Boden. Die Zeugen haben keine Augen mehr.',
    hint:'Ein Engel – und er ist nicht auf eurer Seite. Nur die Engelklinge hilft.' },
  { id:'hoellenfuerst', name:'Höllenfürst', weapon:'engel',  alt:'exo',    eye:0xffd700, body:0x201408, scale:1.15, speed:2.5, hp:6,
    clue:'Die Luft flimmert vor Hitze. Selbst Dämonen machen einen Bogen um diesen Ort.',
    hint:'Ein Höllenfürst. Engelklinge – und beten, dass sie reicht.' },
  { id:'zombie',   name:'Wiedergänger',     weapon:'salz',   alt:'feuer',  eye:0x88ff88, body:0x1e2a1a, scale:1.02, speed:2.0, hp:4,
    clue:'Ein frisches Grab ist von innen aufgebrochen. Erde unter den Nägeln der Leiche.',
    hint:'Ein Wiedergänger. Salzflinte, dann verbrennen.' },
  { id:'dschinn',  name:'Dschinn',          weapon:'silber', alt:null,     eye:0x66ccff, body:0x14202c, scale:1.05, speed:2.6, hp:4,
    clue:'Blaue Handabdrücke, Opfer mit seligem Lächeln im Koma.',
    hint:'Ein Dschinn zeigt dir dein schönstes Leben – während er dich aussaugt. Silberklinge mit Lammblut.' },
];
export const LOCATIONS = [
  { id:'motel',    name:'Motel an der Landstraße', ground:'asphalt', sky:0x0b1020, fog:0x0d1220, rain:true },
  { id:'friedhof', name:'Alter Friedhof',          ground:'grass',   sky:0x0a0f16, fog:0x10161f, rain:false },
  { id:'wald',     name:'Tiefer Wald',             ground:'dirt',    sky:0x08100c, fog:0x0c1610, rain:false },
  { id:'haus',     name:'Verlassenes Haus',        ground:'grass',   sky:0x0c0e18, fog:0x11141f, rain:true },
  { id:'stadt',    name:'Kleinstadt bei Nacht',    ground:'asphalt', sky:0x0b0f1e, fog:0x0e1322, rain:true },
  { id:'scheune',  name:'Scheune am Feldrand',     ground:'dirt',    sky:0x0d0f14, fog:0x12141a, rain:false },
];
// Ära-Gewichtung: frühe Staffeln Geister/Monster, Mitte Dämonen/Engel, spät Höllenfürsten.
function monsterPool(season){
  if(season<=2) return ['geist','geist','wendigo','vampir','werwolf','wandler','daemon','zombie','dschinn'];
  if(season<=5) return ['geist','daemon','daemon','engel','hexe','trickster','vampir','werwolf','geist'];
  if(season<=8) return ['daemon','geist','vampir','werwolf','hexe','engel','wandler','zombie','trickster'];
  if(season<=11) return ['daemon','engel','geist','hexe','vampir','werwolf','hoellenfuerst','wandler'];
  return ['daemon','engel','hoellenfuerst','geist','hexe','vampir','werwolf','trickster'];
}
export function hashStr(s){ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619);} return (h>>>0); }
export function mulberry(seed){ let a=seed>>>0; return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const CLUE_TEMPLATES = [
  m=>m.clue,
  (m,ep)=>`Zeugenbericht zum Fall „${ep.title}“: Niemand will nachts noch vor die Tür.`,
  m=>`EMF-Messung steigt, sobald du dich der Spur näherst. Etwas ist hier – ${m.name==='Geist'?'und es war einmal ein Mensch':'und es ist nicht menschlich'}.`,
  (m,ep)=>`Zeitungsausschnitt (${ep.year}): Der ${ep.season}. große Fall dieser Art in der Gegend. Die Brüder würden jetzt Salz streuen.`,
];
export function caseForEpisode(ep){
  const seed = hashStr(ep.id+'|'+ep.title);
  const rnd = mulberry(seed);
  const pool = monsterPool(ep.season);
  const monsterId = pool[Math.floor(rnd()*pool.length)];
  const monster = MONSTERS.find(m=>m.id===monsterId) || MONSTERS[0];
  const location = LOCATIONS[Math.floor(rnd()*LOCATIONS.length)];
  const difficulty = Math.min(5, 1 + Math.floor((ep.season-1)/3) + (rnd()>0.75?1:0));
  const clues = CLUE_TEMPLATES.map((t,i)=>({ id:i, text:t(monster,ep) }));
  return { ep, seed, monster, location, difficulty, clues,
    xp: 40 + difficulty*25 + ep.season*2,
    brief:`${ep.id} „${ep.title}“ (${ep.year}) – ${location.name}. Finde 3 Spuren, erkenne die Kreatur und vertreibe sie mit der richtigen Waffe.` };
}
export const HERO_STATS = {
  'dean-winchester':{hp:120,speed:1.0,dmg:1.15,special:'Salzflinte +15% Schaden'},
  'sam-winchester':{hp:110,speed:1.02,dmg:1.0,special:'EMF spürt Spuren weiter'},
  'castiel':{hp:140,speed:0.98,dmg:1.2,special:'Engelklinge +20% Schaden'},
  'bobby-singer':{hp:115,speed:0.95,dmg:1.05,special:'Erfahrung: +25% XP'},
  'jack-kline':{hp:130,speed:1.05,dmg:1.25,special:'Nephilim-Kraft: starker Schuss'},
};
export function heroStats(id){ return HERO_STATS[id] || {hp:110,speed:1.0,dmg:1.0,special:'Solider Jäger'}; }
