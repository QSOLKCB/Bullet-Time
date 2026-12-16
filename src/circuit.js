// Night Circuit. Each string is one wave in seeded shuffle order.
// G = sentry, R = runner, H = heavy. One shared record per case.
export const CASES = [
  {name:'Terminal Nine', line:'Break the turnstile blockade.', code:'T9', tint:[.21,.93,1], hot:[1,.46,.12],
    waves:['GGGGG','GGRGGRG'], goal:['slowKills',3,'bullet-time kills'], shards:[[-17,5],[7,-17],[12,23]]},
  {name:'Cold Freight', line:'Cut through a maze of cryo freight.', code:'CF', tint:[.16,.65,1], hot:[1,.33,.31],
    waves:['GRGGRG','RRGRGGRG'], goal:['bestCombo',3,'kill chain'], shards:[[-17,-13],[7,3],[17,19]]},
  {name:'Arc Furnace', line:'Circle the smelters. Watch the flanks.', code:'AF', tint:[1,.33,.08], hot:[.22,.92,.86],
    waves:['GGHGG','RGRGHG','GGRHRGGH'], goal:['playerGlass',4,'panes broken'], shards:[[1,-19],[-17,1],[17,13]]},
  {name:'Glass Garden', line:'Hunt through a rooftop conservatory.', code:'GG', tint:[.22,1,.62], hot:[1,.32,.68],
    waves:['RRRRG','GGHRRRG','RHRGRGRG'], goal:['airKills',2,'mid-dive kills'], shards:[[13,-21],[-5,7],[-17,-9]]},
  {name:'Black Relay', line:'Thread the server aisles before the purge.', code:'BR', tint:[.71,.38,1], hot:[.04,.92,1],
    waves:['HGRGRG','GRHGGRH','GRRHGGHRG'], goal:['longKills',2,'long shots'], shards:[[-17,-21],[7,11],[17,-5]]},
  {name:'Slipstream', line:'Sweep the express platforms.', code:'SX', tint:[1,.23,.47], hot:[.18,.85,1],
    waves:['RRGRR','GHRGRG','GRGRHRG','RRHGRRGH'], goal:['bestCombo',5,'kill chain'], shards:[[-19,5],[1,-23],[19,19]]},
  {name:'Zenith Crown', line:'Hold the skyline until the clock stops.', code:'ZC', tint:[1,.75,.29], hot:[.55,.45,1],
    waves:['GRGHGRG','HGRGRHRG','RRGHHRGRG','HGRHRGGHRR'], goal:['airKills',4,'mid-dive kills'], shards:[[1,-23],[15,1],[-13,15]]}
];
export const PERKS = [
  {name:'Stock', cost:0, hint:'Standard hourglass'},
  {name:'Reserve', cost:2, hint:'Start with full focus'},
  {name:'Rebound', cost:5, hint:'Mid-dive kills restore 15 HP'},
  {name:'Flywheel', cost:9, hint:'Chain window lasts 1.2s longer'},
  {name:'Second wind', cost:14, hint:'Survive one fatal hit per case with 25 HP'}
];
export const SAVE_KEY = 'bullettime.circuit.v1';
const score = n => Number.isSafeInteger(n) && n>0 ? n : 0;
export function readCircuit(value) {
  const records = [];
  let open = true;
  for (const [i] of CASES.entries()) {
    const row = value?.records?.[i];
    const marks = open && Number.isInteger(row?.marks) && row.marks >= 1 && row.marks <= 15 && (row.marks & 1) ? row.marks : 0;
    records.push({marks, best:marks?score(row.best):0, overtime:marks&8?score(row.overtime):0, endless:score(row?.endless)});
    open = !!marks;
  }
  const d=value?.daily;
  const daily = dailyPlan(d?.day) && score(d.streak) && d.streak<=d.day
    ? {day:d.day,streak:d.streak,best:score(d.best)} : {day:0,streak:0,best:0};
  const profile = {records, perk:0,daily};
  if (Number.isInteger(value?.perk) && PERKS[value.perk]?.cost <= totalMarks(profile)) profile.perk = value.perk;
  return profile;
}
export const totalMarks = profile => profile.records.reduce((sum,row)=>sum+[1,2,4,8].filter(b=>row.marks&b).length,0);
export const unlocked = (profile,i) => i===0 || !!(profile.records[i-1]?.marks&1);
export const frontier = profile => {
  const i=profile.records.findIndex(row=>!(row.marks&1));
  return i<0 ? CASES.length-1 : i;
};
export function recordRun(profile,game) {
  const row=profile.records[game.level];
  if (!row || !game.finished || game.mode!=='run') return 0;
  if (game.daily) { recordDaily(profile,game); return 0; }
  if (!game.circuit) {
    row.endless=Math.max(row.endless,game.stats.score);
    return 0;
  }
  if (!game.won || !unlocked(profile,game.level) || (game.overtime && !row.marks)) return 0;
  const [field,target]=CASES[game.level].goal;
  const earned=1 | (game.shards.every(s=>s.taken)?2:0) | (game.stats[field]>=target?4:0) | (game.overtime?8:0);
  const fresh=earned & ~row.marks;
  row.marks |= earned;
  const key=game.overtime?'overtime':'best';
  row[key]=Math.max(row[key],game.stats.score);
  return fresh;
}

// The shell supplies a UTC day number once at launch. Neither the simulation
// nor the result depends on the wall clock changing during a run.
export const utcDay = ms => Math.floor(ms/86400000);
export function dailyPlan(day) {
  if(!Number.isSafeInteger(day) || day<1 || day>100000000)return null;
  const level=(day*3)%CASES.length;
  const middle=['RGRGRGR','HGGHRG','GRGGRHRG'][day%3];
  return {day,level,seed:Math.imul(day,2654435761)>>>0,
    waves:[CASES[level].waves[0],middle,'GRRHGRHGR']};
}
export function streakAt(profile,day) {
  const d=profile.daily;
  return d.day===day || d.day===day-1 ? d.streak : 0;
}
function recordDaily(profile,game) {
  const d=profile.daily, day=game.daily.day;
  if(!game.won || day<d.day)return;
  if(day!==d.day) {
    d.streak=streakAt(profile,day)+1;
    d.day=day;
    d.best=0;
  }
  d.best=Math.max(d.best,game.stats.score);
}
