import * as THREE from 'three';

// Small linear colour maps shared by every character, including portraits.
// Mipmaps soften stitching and grain when the camera pulls back outdoors.
const maps=new Map();
function surface(kind,paint) {
  if(maps.has(kind)) return maps.get(kind);
  const size=256, bytes=new Uint8Array(size*size*4);
  let seed=137;
  for(let y=0;y<size;y++) for(let x=0;x<size;x++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const grain=seed/4294967296-.5;
    const rgb=paint((x+.5)/size,(y+.5)/size,grain,x,y);
    const offset=(y*size+x)*4;
    for(let i=0;i<3;i++) bytes[offset+i]=Math.round(255*THREE.MathUtils.clamp(rgb[i],0,1));
    bytes[offset+3]=255;
  }
  const map=new THREE.DataTexture(bytes,size,size);
  map.name=kind;
  map.generateMipmaps=true;
  map.wrapS=THREE.RepeatWrapping;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.magFilter=THREE.LinearFilter;
  map.needsUpdate=true;
  maps.set(kind,map);
  return map;
}
const bump=t=>Math.exp(-t*t);

export function complexion(){
  return surface('complexion',(u,v,grain)=>{
    const x=Math.abs(u-.5)*2*Math.PI;
    v=v*.42-.21;
    const cheeks=bump((x-.59)/.3)*bump((v+.022)/.044);
    const socket=bump((x-.40)/.26)*bump((v-.03)/.022);
    const jaw=bump((v+.17)/.035);
    const tone=.988+grain*.052-.16*socket-.09*jaw;
    return [tone,tone-.13*cheeks-.035*socket,tone-.11*cheeks];
  });
}

export function cloth(kind){
  return surface(kind,(u,v,grain,x,y)=>{
    const denim=kind==='denim';
    const side=Math.abs(Math.abs(u-.5)-.25);
    const seam=bump(side/.009);
    const stitch=bump((side-.012)/.004)*(y%5<3?1:0);
    const hem=bump((v-.127)/.009)+.45*bump((v-.15)/.005);
    const weave=denim?Math.sin((x+y)*1.57):Math.cos(x*2.1)*Math.cos(y*2.1);
    const fold=v+.053*Math.cos(u*Math.PI*4)+.028*Math.sin(u*Math.PI*6);
    const crease=.13*bump((fold-.295)/.019)+.09*bump((fold-.365)/.013);
    const shade=.935+.06*grain+.033*weave-.26*seam+.14*stitch-.22*hem-crease
      +.06*bump((fold-.325)/.021);
    return [shade,shade,shade];
  });
}
