// Named, authored footprints. Cosmetics never enter the navigation graph.
import {CASES} from './circuit.js';
import {seededRandom} from './math.js';

const alloy=[.32,.37,.45], black=[.075,.10,.16], face=[.19,.24,.31];
const glow=c=>c.map(v=>v===Math.max(...c)?2.6:v);
const dye=(c,t)=>c.map(v=>v*t+.065);

export function buildDistrict(world, add, pane) {
  const n=world.level, {tint,hot}=CASES[n], cyan=glow(tint), amber=glow(hot);
  const sky=n===3 || n===5 || n===6;
  world.sky=sky;
  world.start=[0,24];
  world.spawns=[[-18,-29],[-9,-29],[0,-29],[9,-29],[18,-29],[-19,-7],[19,7],
    [-19,21],[19,-21],[-18,29],[-8,29],[8,29],[18,29]];
  add(0,-.25,0,46,.5,66,face);
  if (!sky) add(0,8.25,0,46,.5,66,black);
  const height=sky?3.6:8;
  for(const s of [-1,1]){
    add(22.5*s,height/2,0,1,height,66,alloy,true);
    add(0,height/2,32.5*s,46,height,1,alloy,true);
  }
  const gate=(x,z,horizontal=false,w=5)=>{
    const dx=horizontal?w:.08, dz=horizontal?.08:w;
    pane(x,1.55,z,dx,3.1,dz);
    add(x,3.12,z,dx+.06,.08,dz+.06,alloy);
    for (const side of [-1,1]) add(x+(horizontal?side*w/2:0),1.55,z+(horizontal?0:side*w/2),.07,3.1,.07,face);
  };
  const casework=(x,z,w,d,h,color=alloy)=>{
    add(x,h/2,z,w,h,d,color,true);
    add(x,h-.09,z,w+.024,.085,d+.024,h>2?cyan:amber);
    add(x,.12,z,w+.036,.23,d+.036,black);
  };
  const machinery=[];
  const tank=(x,z,w,h)=>{
    casework(x,z,w,w,h,black);
    for(const sign of [-1,1]){
      add(x+sign*(w*.5-.14),h*.5,z,.18,h,w+.1,alloy);
      add(x,h*.5,z+sign*(w*.5+.025),w*.58,h*.72,.05,dye(tint,.42));
      for(let j=1;j<=4;j++) add(x,h*j/5,z+sign*(w*.5+.065),w*.5,.08,.055,j===3?amber:face);
    }
    machinery.push({kind:'drum',x,y:h+.65,z,w:w*.88,h:1.3,d:w*.88,color:alloy});
    machinery.push({kind:'conduit',x,y:h+1.2,z,w:w*.93,h:.14,d:w*.93,color:cyan});
  };
  if(n===1){ // alternating long cargo stacks, low freight and transverse glass
    for(const [x,z,w,d,h] of [[-12,-18,4,10,4],[8,-18,12,4,3],[-4,-7,12,4,4],[12,-4,4,10,3],
      [-14,6,4,12,3],[-4,12,12,4,3],[12,12,4,10,4],[7,22,6,2,1],[-12,22,6,2,1],[3,-1,2,2,1]]){
      casework(x,z,w,d,h,dye(x<0?tint:hot,.38));
      for(const s of [-1,1]){
        for(let k=.45;k<w;k+=.72) add(x-w/2+k,h/2,z+s*d/2,.085,h-.5,.12,face);
        for(let k=.45;k<d;k+=.72) add(x+s*w/2,h/2,z-d/2+k,.12,h-.5,.085,face);
      }
    }
    gate(3,7,true);gate(-13,-3,true);gate(0,-19);gate(13,21,true);
  }else if(n===2){ // staggered furnaces and a central crucible
    for(const [x,z] of [[-10,-16],[10,-16],[-10,16],[10,16],[0,0]]) tank(x,z,4,4.5);
    for(const s of [-1,1]){
      gate(0,21*s,true);casework(12*s,0,4,2,1.15);casework(0,12*s,6,2,1.05);
      gate(6*s,6);gate(6*s,-6);gate(15*s,8*s,true);
    }
  }else if(n===3){ // conservatory with interrupted sightlines and breakable walls
    for(const [x,z,w,d] of [[0,-16,12,2],[-12,-8,2,10],[12,-8,2,10],[0,0,6,4],
      [10,12,10,2],[-10,12,10,2],[0,19,4,2],[-16,-20,4,2],[16,22,4,2]]){
      casework(x,z,w,d,1.08,alloy);
      for(let j=-1;j<=1;j++){
        const px=x+j*(w-2)*.4, pz=z+j*(d-2)*.4;
        for(let k=0;k<2;k++) machinery.push({kind:'frond',x:px+.22*k,y:1.81+.5*k,z:pz,w:1.45-.34*k,h:1.72,d:1.45-.34*k,color:k?[.22,.58,.38]:[.1,.34,.28]});
      }
    }
    for(const s of [-1,1]){
      gate(7*s,-7,false,10);gate(8*s,5,true,9);gate(5*s,19);tank(17*s,0,2,3);
    }
  }else if(n===4){ // server aisles and short crossing lanes
    for(const x of [-12,-4,4,12]) for(const z of [-18,-2,14]){
      if((x===4 && z===-2)||(x===-12&&z===14))continue;
      const offset=x>0?2:-2;
      casework(x,z+offset,2,8,4.9,black);
      for(const s of [-1,1]) for(let k=0;k<9;k++){
        add(x+s*1.03,.55+k*.45,z+offset,.06,.23,7.78,face);
        add(x+s*1.08,.55+k*.45,z+offset-2.8+(k%3)*1.9,.05,.08,1.5,k%3?cyan:amber);
      }
    }
    for(const x of [-8,0,8]) gate(x,x===0?6:-10,true);
    gate(-15,9,true);gate(14,22,true);
  }else if(n===5){ // two trains. Gaps in the cars are traversable crossovers.
    for(const x of [-10,10]){
      add(x,.01,0,6,.018,64,black);
      for(const z of (x<0?[-18,2,19]:[-20,-2,16])){
        casework(x,z,4,10,3.5,dye(hot,.42));
        for(const s of [-1,1]){
          add(x+s*2.04,1.75,z,.12,1.28,9.7,black);
          for(let j=-4;j<=4;j+=2)add(x+s*2.12,1.87,z+j,.06,.86,1.6,dye(tint,.58));
          add(x,1.78,z+5.05*s,3.25,1.2,.1,black);
          for(const k of [-1,1])add(x+k,1,z+5.12*s,.53,.26,.1,amber);
        }
      }
    }
    for(const z of [-15,0,15]){casework(0,z,3,2,1);gate(z===0?4:-4,z);}
    gate(-16,-14,true);gate(16,12,true);
  }else{ // rooftop hub, eight bastions, four radial glass spokes
    for(const s of [-1,1]){
      for(const k of [-1,1]){
        tank(10*s,12*k,3,3.5);
        casework(5*s,20*k,4,2,1.1);
        gate(6*s,6*k,true,6);
      }
      tank(0,10*s,2,3);tank(11*s,0,2,3);
      casework(17*s,10*s,2,6,1.25);gate(17*s,-10*s);
    }
    casework(0,0,5,5,1.25);
  }
  world.fixtures=machinery;
  return dress(world);
}

export function dress(world) {
  const {level:n,geometry,sky}=world, {tint,hot}=CASES[n];
  const fixtures=world.fixtures??=[], lamps=world.lamps=[];
  const box=(x,y,z,w,h,d,color)=>geometry.push({x,y,z,w,h,d,color});
  const led=glow(tint), warm=glow(hot), rng=seededRandom(870+n);
  // Lit portals, inset service panels and stripes at the outer walls.
  for(const side of [-1,1]){
    for(let z=-28;z<32;z+=8){
      box(side*21.86,1.79,z,.19,3.58,1.2,black);
      box(side*21.74,1.95,z,.11,2.78,.18,led);
      box(side*21.86,.24,z+4,.16,.13,6.7,warm);
      lamps.push([side*21,z,tint,4]);
    }
    for(let x=-16;x<=16;x+=8){
      box(x,1.7,side*31.76,3.8,3.4,.22,black);
      for(const s of [-1,1])box(x+1.68*s,1.62,side*31.6,.09,3.24,.1,led);
      box(x,3.2,side*31.6,3.32,.11,.12,warm);
    }
    for(const x of [3.7,16.4]){
      box(side*x,.013,0,.075,.012,62,alloy);
      for(let z=-30;z<=30;z+=4)box(side*x,.023,z,.105,.012,1.4,x<4?led:warm);
    }
    box(0,5.43,side*31.6,13,3.3,.25,black);
    box(0,5.43,side*31.44,12,3,.035,[-1,0,0]); // sign atlas
  }
  for(const z of [-24,-12,0,12,24]){
    for(const side of [-1,1]){
      const x=side*(n===5?6:9);
      lamps.push([x,z,z%24?tint:hot,7]);
      if(!sky){
        box(x,7.47,z,2,.42,5,face);
        for(const k of [-.62,.62])box(x+k,7.23,z,.21,.09,4.4,z%24?led:warm);
        box(side*17,7.3,z,9,.42,.32,black);
      }else{
        box(side*21,4,z,.24,8,.24,alloy);
        box(side*19,7.95,z,4,.16,.3,face);
        box(side*18,7.84,z,2,.08,.28,led);
      }
    }
  }
  if(!sky) {
    for(const x of [-19,-18,18,19]){
      fixtures.push({kind:'conduit',x,y:6.86,z:0,w:.48,h:64,d:.48,axis:'z',color:alloy});
      for(let z=-30;z<=30;z+=6)box(x,6.87,z,.56,.55,.25,black);
    }
    for(let z=-24;z<=24;z+=12){
      fixtures.push({kind:'halo',x:0,y:7.1,z,w:5.6,h:5.6,d:1,axis:'y',color:z%24?led:warm});
      lamps.push([0,z,z%24?tint:hot,6]);
    }
  }else{
    // Two layers of towers above the perimeter. Windows use a procedural facade.
    for(const side of [-1,1]) for(let i=-6;i<=6;i++){
      for(const cross of [false,true]){
        const h=8+rng()*32, x=cross?side*(32+rng()*11):i*8, z=cross?i*8:side*(39+rng()*13);
        box(x,h/2,z,6+rng()*3,h,6,[-2,rng(),n]);
        box(x,h+.2,z,5,.23,5,i%3?led:warm);
        box(x,h+1.7,z,.14,3,.14,alloy);box(x,h+3.3,z,.23,.35,.23,warm);
      }
    }
  }
  return world;
}
