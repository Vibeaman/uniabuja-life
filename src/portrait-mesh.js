import * as THREE from 'three';

// Local head coordinates, front at +Z. Keep the same scale as the headwear rig.
// Cross sections from chin to crown: y, half-width, back, forward, jaw influence.
const profile=[
  [-.189,.001,.056,.058,1],[-.181,.045,.009,.111,1],[-.164,.077,-.027,.136,1],
  [-.142,.103,-.066,.144,1],[-.119,.117,-.101,.141,.94],[-.094,.127,-.134,.147,.75],
  [-.069,.134,-.155,.149,.52],[-.048,.14,-.164,.149,.34],[-.039,.144,-.168,.149,.23],
  [-.03,.148,-.17,.149,.17],[-.018,.151,-.172,.148,.09],[-.008,.153,-.173,.148,0],
  [.005,.154,-.174,.147,0],[.023,.153,-.175,.147,0],[.04,.151,-.174,.151,0],
  [.056,.15,-.172,.156,0],[.071,.15,-.169,.158,0],[.099,.15,-.16,.153,0],
  [.127,.145,-.148,.141,0],[.155,.127,-.128,.116,0],[.177,.092,-.098,.082,0],
  [.192,.054,-.062,.043,0],[.198,.001,-.009,-.007,0]
];
const builds={oval:[1,1,1],round:[1.045,1.1,.92],long:[.965,.98,1.065],square:[1.025,1.19,.99]};
const noses={small:[1,.74],medium:[1.24,.86],wide:[1.52,.9],long:[1.12,1.12]};
const gauss=x=>Math.exp(-x*x);
const cache=new Map();
function shared(key,make){
  if(!cache.has(key)) cache.set(key,make());
  return cache.get(key);
}

// All visible feature strips use the same skin surface as the head.
function section(shape,y){
  const [width,jaw,length]=builds[shape] || builds.oval;
  const h=y<0?y/length:y;
  let i=1;
  while(i<profile.length-1 && h>profile[i][0]) i++;
  const a=profile[i-1],b=profile[i],f=THREE.MathUtils.clamp((h-a[0])/(b[0]-a[0]),0,1);
  const blend=k=>a[k]+(b[k]-a[k])*f;
  return [blend(1)*width*(1+(jaw-1)*blend(4)),blend(2),blend(3)];
}
function surface(shape,x,y,nose){
  const [w,back,front]=section(shape,y), u=Math.abs(x);
  const arch=Math.sqrt(Math.max(0,1-(x/w)**2));
  let z=(front+back)/2+(front-back)/2*arch**.72;
  z+=.009*gauss((u-.084)/.046)*gauss((y+.014)/.033); // cheekbone
  z-=.008*gauss((u-.059)/.038)*gauss((y-.024)/.021); // socket
  z+=.006*gauss((u-.056)/.052)*gauss((y-.056)/.018);
  if(nose){
    const [width,height]=noses[nose]||noses.medium;
    const v=u/width;
    z+=height*(.026*gauss(v/.017)*gauss((y-.003)/.047)
      +.043*gauss(v/.022)*gauss((y+.024)/.017)
      +.031*gauss((v-.022)/.013)*gauss((y+.031)/.013)); // rounded wings
  }
  return z;
}
function mesh(cols,rows,point){
  const pos=[],idx=[];
  for(let j=0;j<=rows;j++) for(let i=0;i<=cols;i++){
    const k=pos.length/3;
    pos.push(...point(i/cols,j/rows,j));
    if(i&&j) idx.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setIndex(idx);g.computeVertexNormals();return g;
}
export function headForm(shape='oval',nose='medium'){
  return shared('head:'+shape+nose,()=>{
    const uv=[];
    const geometry=mesh(48,profile.length-1,(u,_,i)=>{
      const y=profile[i][0]*(profile[i][0]<0?(builds[shape]||builds.oval)[2]:1);
      const [w,b,f]=section(shape,y),t=(u-.5)*2*Math.PI;
      const x=w*Math.sin(t);
      uv.push(u,(y+.21)/.42);
      return [x,y,Math.abs(t)<=Math.PI/2?surface(shape,x,y,nose):(f+b)/2+(f-b)/2*Math.cos(t)];
    });
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    return geometry;
  });
}

// Follow the skull rather than burying a spherical cap in the forehead.
export function scalp(shape='oval',volume=1) {
  return shared('scalp:'+shape+volume,()=>mesh(48,18,(u,v)=>{
    const t=(u-.5)*2*Math.PI, c=Math.cos(t);
    const edge=.102+.009*Math.sin(3*t)**2-.093*THREE.MathUtils.smoothstep(Math.abs(t),.73,1.41)
      -.086*THREE.MathUtils.smoothstep(Math.abs(t),1.58,2.62);
    const y=edge+(.198-edge)*Math.sin(v*Math.PI/2);
    const [radius,back,front]=section(shape,y);
    const x=radius*Math.sin(t);
    const z=c>=0?surface(shape,x,y):(front+back)/2+(front-back)/2*c;
    const lift=(.009+.003*Math.sin(39*t+v*33)*Math.cos(28*t-v*17))*volume;
    return [x+Math.sin(t)*lift*(1-v*v),y+lift*v,z+c*lift*(1-v*v)];
  }));
}

// One almond-shaped patch per eye. Clip the iris and pupil to the open eyelids.
const eyeSizes={round:[.0345,.0184],almond:[.0365,.0164],narrow:[.0355,.0148],big:[.0372,.0204]};
export const expressions={
  Calm:{eyes:1,brow:0,tilt:0,curve:.003,gap:0},
  Smile:{eyes:.85,brow:.004,tilt:0,curve:.021,gap:.012},
  Focus:{eyes:.75,brow:-.006,tilt:.012,curve:0,gap:0},
  Worried:{eyes:1.06,brow:.004,tilt:-.018,curve:-.009,gap:.002},
  Sleepy:{eyes:.36,brow:-.006,tilt:-.005,curve:-.004,gap:0},
  Asleep:{eyes:0,brow:-.006,tilt:0,curve:.002,gap:0}
};

export function sculptFeatures(p,a,M,add){
  const pose=p.expression || 'Calm', expression=expressions[pose];
  const shape=a.faceShape, [w,h]=eyeSizes[a.eyes]||eyeSizes.almond;
  const patch=(id,mat,fn,rows=4,cols=18)=>add(shared(shape+':'+id,()=>mesh(cols,rows,fn)),mat,0,0,0);
  for(const side of [-1,1]){
    const eye='eye:'+side+a.eyes+pose;
    const center=.06*side;
    const eyePoint=(x,y,d)=>{
      const t=(x-center)/w;
      const z=surface(shape,x,y)+.004+.011*(1-t*t);
      return [x,y,z+d];
    };
    // Full, rounded lids: only the corners taper.
    const open=t=>(1-Math.abs(t)**2.5)*(a.eyes==='almond'?1-.12*t*t:1);
    const lid=(t,upper)=>.021+side*t*.0015+open(t)*((upper?1:-.72)*h*expression.eyes-.004*(1-expression.eyes));
    if(expression.eyes>0){
      patch(eye,M.white,(u,v)=>{
        const t=u*2-1;
        return eyePoint(center+t*w,THREE.MathUtils.lerp(lid(t,false),lid(t,true),v),0);
      });
      for(const [radius,mat,d] of [[.0176,M.iris,.001],[.0088,M.pupil,.002]]){
        patch(eye+radius,mat,(u,v)=>{
          const x=(u*2-1)*radius,dy=Math.sqrt(Math.max(0,radius*radius-x*x));
          const lo=lid(x/w,false),hi=lid(x/w,true);
          const bottom=THREE.MathUtils.clamp(.023-dy,lo,hi);
          const top=THREE.MathUtils.clamp(.023+dy,lo,hi);
          return eyePoint(center+x,THREE.MathUtils.lerp(bottom,top,v),d);
        },5);
      }
      if(expression.eyes>.5){
        const glint=eyePoint(center-.005,.0285,.0028);
        add(shared('glint',()=>new THREE.SphereGeometry(.0029,8,6)),M.glint,...glint);
      }
    }
    patch(eye+'lash',M.pupil,(u,v)=>{
      const t=u*2-1;
      return eyePoint(center+w*t,lid(t,true)+(.0046*v-.001)*(1-t**4),.0028);
    },1);
    // A soft fold above the eye.
    if(expression.eyes>.5) patch(eye+'fold',p.foldM,(u,v)=>{
      const t=u*2-1,x=center+w*1.04*t,y=lid(t,true)+.0068+(.0026*v)*(1-t*t);
      return [x,y,surface(shape,x,y)+.0045+.006*(1-t*t)];
    },1);
    const thick=({thin:.006,natural:.0095,bold:.013,arched:.008})[a.brows]||.01;
    patch('brow'+side+a.brows+pose,p.hairM,(u,v)=>{
      const t=side>0?u:1-u,x=side*(.023+.087*t);
      const y=.064+expression.brow+expression.tilt*(t-.5)+(a.brows==='arched'?.0135:.01)*Math.sin(Math.PI*t)-.004*t+thick*(v-.5)*(1-t**3);
      return [x,y,surface(shape,x,y)+.004];
    },2);
    const [nw,nh]=noses[a.nose]||noses.medium;
    patch('nostril'+side+a.nose,M.mark,(u,v)=>{
      const t=2*u-1,x=side*.017*nw+t*.008*nw,y=-.038+(v-.5)*.006*(1-t*t)+.002*t*side;
      return [x,y,surface(shape,x,y,a.nose)+.002*nh];
    },2,8);
  }
  const smile=pose==='Smile'||(a.lips==='smile' && pose==='Calm'), fullness=a.lips==='full'?1.62:1.3;
  for(const part of ['upper','lower','line']){
    patch('mouth'+part+a.lips+pose,part==='line'?(pose==='Smile'?M.white:M.mark):M.lip,(u,v)=>{
      const t=2*u-1,x=(smile?.057:.049)*t,m=1-t*t;
      const mid=-.082+(smile && pose==='Calm' ? .017 : expression.curve)*t*t-.002*gauss(t/.21);
      const gap=expression.gap;
      const offset=part==='line'?gap*(v-.5):part==='upper'?gap/2:-gap/2;
      const y=mid+m*offset+m*(part==='line'?.0028*(v-.5):part==='upper'?v*(.011+.005*gauss((Math.abs(t)-.28)/.2))*fullness:(v-1)*.015*fullness);
      const z=surface(shape,x,y)+.004+m*(part==='line'?.011:.009+.004*Math.sin(v*Math.PI));
      return [x,y,z];
    },4,24);
  }
  if(['moustache','goatee','beard'].includes(a.beard)){
    patch('moustache',p.hairM,(u,v)=>{
      const t=2*u-1,x=.051*t,y=-.063+.009*(1-t*t)*v-.012*t*t;
      return [x,y,surface(shape,x,y)+.006];
    });
  }
  if(['goatee','beard','stubble'].includes(a.beard)){
    patch('beard'+a.beard,a.beard==='stubble'?M.stubble:p.hairM,(u,v)=>{
      const t=u*2-1, narrow=a.beard==='goatee';
      const y=(1-v)*(-.18+.049*t*t)+v*(-.109+(narrow?-.017*t*t:.082*t*t));
      const x=section(shape,y)[0]*t*(narrow?.33:.995);
      return [x,y,surface(shape,x,y)+(a.beard==='stubble'?.002:.007)];
    },14,32);
  }
}
