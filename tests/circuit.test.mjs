import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,RULES} from '../src/game.js';
import {CASES,frontier,readCircuit,recordRun,totalMarks,unlocked} from '../src/circuit.js';
import {lightField} from '../src/surfaces.js';
import * as fixtures from '../src/fixtures.js';

const dt=1/120;
const circuit=(level=0,options={})=>new Game('run',930+level,{circuit:true,level,...options});

test('seven distinct layouts with fully connected spawns, starts, shards and pursuit',()=>{
  const seen=new Set();
  for(const [level] of CASES.entries()){
    const g=circuit(level), nav=g.navigation;
    const {solids,spawns,start,glass}=g.world;
    seen.add(JSON.stringify(solids.map(o=>[o.min,o.max])));
    assert.equal(g.shards.length,3);
    assert.ok(glass.length>=4);
    nav.toward(1,1,...start);
    for(const [x,z] of [start,...spawns,...g.shards.map(s=>[s.x,s.z])]){
      assert.ok(nav.distance[nav.cell(x,z)]>=0,level+' path '+x+','+z);
      for(const o of [...solids,...glass])assert.ok(x<o.min[0]-.43||x>o.max[0]+.43||z<o.min[2]-.43||z>o.max[2]+.43,level+' overlap '+x+','+z);
    }
    for(const [x,z] of spawns){
      g.bots=[];
      const b=g.spawnBot('grunt');
      Object.assign(b,{x,z});
      for(let i=0;i<35*120 && !b.visible;i++)g.updateBot(b,dt);
      assert.ok(b.visible,level+' approach '+x+','+z);
    }
  }
  assert.equal(seen.size,7);
});

test('authored geometry and light fields are finite and do not consume gameplay RNG',()=>{
  for(const mesh of Object.values(fixtures)){
    assert.equal(mesh.indices.length%3,0);
    assert.equal(mesh.vertices.length%6,0);
    assert.ok(mesh.indices.every(i=>i<mesh.vertices.length/6));
  }
  for(const [level] of CASES.entries()){
    const g=circuit(level), control=circuit(level);
    assert.ok(g.world.geometry.every(b=>[b.x,b.y,b.z,b.w,b.h,b.d,...b.color].every(Number.isFinite)));
    assert.ok(g.world.fixtures.every(f=>fixtures[f.kind]));
    const grid=lightField(g.world);
    assert.equal(grid.length,128*192*4);
    assert.ok(grid.some(v=>v>0));
    assert.equal(g.random(),control.random());
  }
});

test('neither practice nor gauntlet inherits campaign perks, progress or a wave cap',()=>{
  const c=readCircuit();
  for(const mode of ['practice','run']){
    const g=new Game(mode,19,{level:6,perk:4,overtime:true});
    assert.equal(g.perk,0);assert.equal(g.shards.length,0);assert.equal(g.overtime,false);
    for(let i=0;i<7;i++){
      g.startWave();g.queue=[];g.breakTimer=0;g.updateWaves(dt,dt);
      assert.equal(g.finished,false);
    }
    g.finished=true;
    recordRun(c,g);
    assert.equal(totalMarks(c),0);
    assert.equal(c.records[6].endless,mode==='run'?g.stats.score:0);
  }
});

test('each shard pays once and only the player earns glass credit',()=>{
  const g=circuit(2);
  for(const shard of g.shards){
    Object.assign(g.player,{x:shard.x,z:shard.z});
    g.step(dt);g.step(dt);
    assert.ok(shard.taken);
  }
  assert.equal(g.stats.score,750);
  assert.equal(g.focus,100);
  g.shatter(g.glass[0],[],[],'enemy');
  g.shatter(g.glass[0],[],[]);
  g.shatter(g.glass[1],[],[]);
  assert.equal(g.stats.glass,2);assert.equal(g.stats.playerGlass,1);
});

test('death and pending kill camera take precedence over clearing the last wave',()=>{
  const c=readCircuit(), g=circuit();
  g.wave=g.rounds.length;g.breakTimer=0;
  g.killcam={};g.updateWaves(dt,dt);assert.equal(g.won,false);g.killcam=null;
  g.player.invulnerable=0;g.damage(1000);
  for(let i=0;i<300;i++)g.step(dt);
  assert.ok(g.finished);assert.ok(!g.won);
  assert.equal(g.drainEvents().filter(e=>e.type==='end').length,1);
  assert.equal(recordRun(c,g),0);
  assert.equal(frontier(c),0);
});

test('perks are mutually exclusive, Overtime disables passive healing, Second wind is single-use',()=>{
  assert.equal(circuit(0,{perk:1}).focus,100);
  assert.equal(circuit(0,{perk:3}).comboWindow,RULES.comboWindow+1.2);
  const g=circuit(0,{perk:4,overtime:true});
  assert.equal(g.rounds.length,CASES[0].waves.length+1);
  g.player.invulnerable=0;g.damage(500);
  assert.equal(g.player.health,25);
  g.lastDamage=-100;
  g.step(dt);
  assert.equal(g.player.health,25);
  g.player.invulnerable=0;g.damage(500);
  assert.ok(g.dying>0);
  const h=circuit(0,{perk:2});
  h.player.health=92;
  h.killBot(h.spawnBot('grunt'),{start:[0,0,0],dir:[0,0,-1],midair:true,impulse:1},{part:'body'});
  assert.equal(h.player.health,100);
});

test('only clears unlock the next case, marks accumulate once and scores stay separated',()=>{
  const c=readCircuit();
  assert.ok(!unlocked(c,1));
  const clear=(level,extra={})=>{
    const g=circuit(level,extra);g.wave=g.rounds.length;g.breakTimer=0;g.step(dt);return g;
  };
  assert.equal(recordRun(c,clear(1)),0);
  assert.equal(recordRun(c,clear(0,{overtime:true})),0);
  const first=clear(0);
  first.stats.score=3000;
  assert.equal(recordRun(c,first),1);
  assert.equal(recordRun(c,first),0);
  assert.equal(frontier(c),1);
  const replay=clear(0);
  replay.shards.forEach(s=>s.taken=true);
  replay.stats.slowKills=5;
  assert.equal(recordRun(c,replay),6);
  assert.equal(c.records[0].best,3000);
  const overtime=clear(0,{overtime:true});
  assert.equal(recordRun(c,overtime),8);
  assert.equal(c.records[0].overtime,overtime.stats.score);
  assert.equal(totalMarks(c),4);
  assert.deepEqual(readCircuit(JSON.parse(JSON.stringify(c))),c);
});

test('whitelist saves, reject locked medals and ignore unavailable or invalid perk selections',()=>{
  for(const raw of [null,12,{}, {perk:4,records:[{marks:8},{marks:15}]},{perk:-2,records:[{marks:17}]}]){
    assert.deepEqual(readCircuit(raw),readCircuit());
  }
  const c=readCircuit({records:[{marks:3,best:1.1,overtime:1,endless:-4}],perk:1});
  assert.equal(c.perk,1);
  assert.deepEqual(c.records[0],{marks:3,best:0,overtime:0,endless:0});
});

// Fixed input driver uses the normal projectile, enemy, timing and end paths.
// Never remove a bot, change health, warp the player or bypass a wave.
test('all seven normal and Overtime cases can finish through live simulation',()=>{
  const c=readCircuit();
  for(const overtime of [false,true])for(let level=0;level<CASES.length;level++){
    const g=circuit(level,{overtime}), p=g.player;
    g.switchWeapon(5);
    let ends=0;
    for(let i=0;i<120*180&&!g.finished;i++){
      if(!g.busy && i%6===0){
        const b=g.bots.find(b=>b.alive&&!g.lineBlocked(g.eyePosition(),[b.x,1.95*b.scale,b.z]));
        if(b){
          const d=Math.hypot(b.x-p.x,b.z-p.z);
          p.yaw=Math.atan2(b.x-p.x,p.z-b.z);p.pitch=Math.atan2(1.95*b.scale-p.eye,d);
          if(!g.weapon.cooldown)g.requestShot();
        }else if(g.ammo[5]<=3)g.reload();
        if(!g.ammo[5])g.reload();
      }
      g.step(dt);
      for(const e of g.drainEvents())if(e.type==='end')ends++;
    }
    assert.ok(g.won,CASES[level].name);
    assert.equal(g.stats.waves,g.rounds.length);
    assert.equal(g.stats.kills,g.rounds.join('').length);
    assert.equal(ends,1);
    const score=g.stats.score;
    g.step(dt);assert.equal(g.stats.score,score);
    assert.ok(recordRun(c,g)&(overtime?8:1));
  }
});

test('daily seed, day boundaries, retry protection and full campaign isolation',()=>{
  const make=(day,seed=1)=>new Game('run',seed,{day,perk:4,overtime:true});
  const g=make(20412), h=make(20412,800);
  assert.equal(g.perk,0);
  assert.equal(g.overtime,false);
  assert.equal(g.rounds.length,3);
  assert.notEqual(g.level,make(20413).level);
  for (let i=0;i<500;i++){g.step(dt);h.step(dt);}
  assert.deepEqual(g.bots,h.bots);
  const c=readCircuit();
  function win(day,points){
    const game=make(day);
    game.wave=game.rounds.length;game.breakTimer=0;game.step(dt);
    game.stats.score=points;
    assert.equal(recordRun(c,game),0);
  }
  win(20412,1500);win(20412,1200);
  assert.deepEqual(c.daily,{day:20412,streak:1,best:1500});
  win(20413,200);win(20412,5000);
  assert.deepEqual(c.daily,{day:20413,streak:2,best:200});
  assert.deepEqual(readCircuit(JSON.parse(JSON.stringify(c))),c);
  win(20415,450);
  assert.deepEqual(c.daily,{day:20415,streak:1,best:450});
  assert.equal(totalMarks(c),0);
  assert.equal(frontier(c),0);
});
