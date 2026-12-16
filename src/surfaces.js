// Original procedural material sheets, like Seclusion's district atlas.
// Canvas is only used on a venue change. No downloads or per-frame uploads.
import {CASES} from './circuit.js';
import {seededRandom} from './math.js';

function sheet(w,h) {
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  return canvas.getContext('2d');
}
const css = color=>'rgb('+color.map(x=>Math.round(255*x)).join(',')+')';

function plate(level) {
  const c=sheet(256,256), rng=seededRandom(553+level);
  const fill=(x,y,w,h,grey)=>{c.fillStyle='rgb('+[grey,grey,grey].join(',')+')';c.fillRect(x,y,w,h);};
  fill(0,0,256,256,55);
  const industrial=[1,2,4,5].includes(level);
  for(let x=0;x<256;x+=128)for(let y=0;y<256;y+=128){
    fill(x+1,y+1,126,126,226);
    fill(x+2,y+2,125,125,174+Math.floor(rng()*22));
    if(industrial){
      fill(x+7,y+7,114,114,89);fill(x+9,y+9,110,110,172);
      for(let i=0;i<8;i++){
        if(level===2 || level===4){
          fill(x+18,y+19+12*i,92,6,85);
          fill(x+18,y+25+12*i,92,1,225);
        }else fill(x+16+i*12,y+14,6,3,106);
      }
      for(const i of [4,119])for(const j of [4,119])fill(x+i,y+j,4,4,56);
    }
  }
  c.globalAlpha=.17;
  for(let i=0;i<12000;i++)fill(rng()*256,rng()*256,rng()*3,1,rng()>.5?255:0);
  return c.canvas;
}

function sign(level) {
  const c=sheet(1024,256), {name,code,tint,hot}=CASES[level];
  c.fillStyle='#091220';c.fillRect(0,0,1024,256);
  c.fillStyle=css(tint);c.fillRect(16,16,220,224);
  c.textBaseline='middle';c.fillStyle='#111828';c.font='900 124px sans-serif';c.fillText(code,32,133,184);
  c.fillStyle=css(hot);c.font='bold 28px monospace';c.fillText('0'+(level+1)+'   /   NIGHT CIRCUIT',272,57);
  c.fillStyle='#edfbff';c.font='900 97px sans-serif';c.fillText(name.toUpperCase(),269,143,720);
  c.fillStyle=css(tint);c.fillRect(272,206,505,8);
  for(let i=0;i<12;i++) c.fillRect(790+i*17,203,9,14);
  return c.canvas;
}

// A fixed world-space irradiance grid with contact darkening, following
// FPSJS's baked-lighting approach. Alpha holds the local occlusion term.
export function lightField(world) {
  const data=new Uint8Array(128*192*4);
  for(let row=0;row<192;row++)for(let col=0;col<128;col++){
    const x=(col+.5)*44/128-22, z=(row+.5)*64/192-32, i=(row*128+col)*4;
    let r=0,g=0,b=0,ao=1;
    for(const [lx,lz,t,radius] of world.lamps){
      const d=((x-lx)**2+(z-lz)**2)/(radius*radius);
      if(d>3) continue;
      const k=(1/(1+3*d)-.1)*1.05;
      r+=t[0]*k;g+=t[1]*k;b+=t[2]*k;
    }
    for(const o of world.solids){
      const dx=Math.max(0,Math.abs(x-o.x)-o.w/2);
      const dz=Math.max(0,Math.abs(z-o.z)-o.d/2);
      ao=Math.min(ao,.31+(dx*dx+dz*dz)*.56);
    }
    data[i]=Math.min(255,r*235);data[i+1]=Math.min(255,g*235);data[i+2]=Math.min(255,b*235);
    data[i+3]=Math.round(ao*255);
  }
  return data;
}
export function surfaces(gl, textures, world) {
  for(const [i,src] of [plate(world.level),sign(world.level),lightField(world)].entries()) {
    gl.activeTexture(gl.TEXTURE0+i);
    gl.bindTexture(gl.TEXTURE_2D,textures[i]??=gl.createTexture());
    const target=gl.TEXTURE_2D;
    if(i===2)gl.texImage2D(target,0,gl.RGBA,128,192,0,gl.RGBA,gl.UNSIGNED_BYTE,src);
    else gl.texImage2D(target,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
    gl.texParameteri(target,gl.TEXTURE_WRAP_S,i===0?gl.REPEAT:gl.CLAMP_TO_EDGE);
    gl.texParameteri(target,gl.TEXTURE_WRAP_T,i===0?gl.REPEAT:gl.CLAMP_TO_EDGE);
    gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,i===2?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);
    if(i!==2)gl.generateMipmap(target);
  }
  gl.activeTexture(gl.TEXTURE0);
}
