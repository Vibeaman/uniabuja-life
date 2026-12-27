import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

// Local head coordinates, front at +Z. Keep the same scale as the headwear rig.
// Cross sections from chin to crown: y, half-width, back, forward, jaw influence.
const profile=[
  [-.189,.001,.056,.058,1],[-.181,.045,.009,.111,1],[-.164,.077,-.027,.136,1],
  [-.142,.103,-.066,.144,1],[-.119,.117,-.101,.141,.94],[-.094,.127,-.134,.147,.75],
  [-.069,.134,-.155,.149,.52],[-.048,.14,-.164,.149,.34],[-.039,.144,-.168,.149,.23],
  [-.03,.148,-.17,.149,.17],[-.018,.151,-.172,.148,.09],[-.008,.153,-.173,.148,0],
  [.005,.154,-.174,.147,0],[.023,.153,-.175,.147,0],[.04,.151,-.174,.151,0],
  [.056,.15,-.172,.156,0],[.071,.15,-.169,.158,0],[.099,.1475,-.162,.15,0],
  [.127,.1395,-.151,.138,0],[.152,.126,-.135,.119,0],[.174,.107,-.115,.095,0],
  [.192,.082,-.09,.067,0],[.204,.055,-.063,.039,0],[.211,.027,-.036,.011,0],[.213,.001,-.013,-.011,0]
];
// [width, jaw, length, cheek fullness, forehead width, chin width]
const men={oval:[1,1,1,0,1,1],round:[1.04,1.1,.93,.006,1,1.1],long:[.96,.98,1.065,-.002,1,1],square:[1.02,1.17,.99,-.002,1,1.3],
  heart:[1.01,.9,1.01,.002,1.045,.82],diamond:[1.0,.92,1.03,.005,.94,.9],chubby:[1.085,1.17,.94,.013,1,1.2]};
// Women: a slimmer jaw, a smaller chin and softer cheeks for every shape.
const women=Object.fromEntries(Object.entries(men).map(([k,[w,j,l,c,f,n]])=>['f-'+k,[w*.965,1-(1-j)*.8-.1,l*.965,c+.004,f*1.005,n*.82]]));
const builds={...men,...women};
const noses={small:[1,.7],button:[1.16,.62],medium:[1.24,.8],wide:[1.5,.82],broad:[1.72,.88],long:[1.14,1.06]};
const noseOf=(shape,id)=>{ const [w,h]=noses[id]||noses.medium; return shape?.startsWith('f-')?[w*.9,h*.84]:[w,h]; };
const gauss=x=>Math.exp(-x*x);
const cache=new Map();
function shared(key,make){
  if(!cache.has(key)) cache.set(key,make());
  return cache.get(key);
}

// All visible feature strips use the same skin surface as the head.
function section(shape,y){
  const [width,jaw,length,,brow,chin]=builds[shape] || builds.oval;
  const h=y<0?y/length:y;
  let i=1;
  while(i<profile.length-1 && h>profile[i][0]) i++;
  const a=profile[i-1],b=profile[i],f=THREE.MathUtils.clamp((h-a[0])/(b[0]-a[0]),0,1);
  const blend=k=>a[k]+(b[k]-a[k])*f;
  const top=THREE.MathUtils.smoothstep(h,.02,.1), low=THREE.MathUtils.smoothstep(-h,.13,.18);
  return [blend(1)*width*(1+(jaw-1)*blend(4))*(1+(brow-1)*top)*(1+(chin-1)*low),blend(2),blend(3)];
}
export const earAt=shape=>section(shape,-.01)[0]+.001;
function surface(shape,x,y,nose){
  const [w,back,front]=section(shape,y), u=Math.abs(x);
  const arch=Math.sqrt(Math.max(0,1-(x/w)**2));
  let z=(front+back)/2+(front-back)/2*arch**.72;
  const soft=(builds[shape]||builds.oval)[3], woman=shape?.startsWith('f-');
  z+=.009*gauss((u-.084)/.046)*gauss((y+.014)/.033); // cheekbone
  z+=soft*gauss((u-.082)/.04)*gauss((y+.052)/.04); // cheek
  z+=.0075*gauss(u/.062)*gauss((y+.083)/.034); // the mouth sits forward
  z+=.006*gauss(u/.034)*gauss((y+.15)/.018); // chin
  z-=.008*gauss((u-.059)/.038)*gauss((y-.024)/.021); // socket
  z+=(woman?.0025:.006)*gauss((u-.056)/.052)*gauss((y-.056)/.018); // brow bone
  if(nose){
    const [width,height]=noseOf(shape,nose);
    const v=u/width;
    z+=height*(.02*gauss(v/.018)*gauss((y-.003)/.045)
      +.037*gauss(v/.024)*gauss((y+.026)/.0185)
      +.027*gauss((v-.022)/.0135)*gauss((y+.032)/.0135)); // rounded wings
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
    const edge=.108-.012*THREE.MathUtils.smoothstep(Math.abs(t),.3,.72)-.087*THREE.MathUtils.smoothstep(Math.abs(t),.73,1.41)
      -.086*THREE.MathUtils.smoothstep(Math.abs(t),1.58,2.62);
    const y=edge+(.2125-edge)*Math.sin(v*Math.PI/2);
    const [radius,back,front]=section(shape,y);
    const x=radius*Math.sin(t);
    const z=c>=0?surface(shape,x,y):(front+back)/2+(front-back)/2*c;
    const lift=(.009+.003*Math.sin(39*t+v*33)*Math.cos(28*t-v*17))*volume;
    return [x+Math.sin(t)*lift*(1-v*v),y+lift*v,z+c*lift*(1-v*v)];
  }));
}

// Hair that falls round the head: parted on top, open at the face, following the skull and then
// hanging to `len` below the ears. `curl` breaks it into soft curls.
export function drape(shape='oval',len=.2,volume=.03,curl=0,part=.12) {
  return shared(['drape',shape,len,volume,curl,part].join(),()=>{
    const layer=(inner)=>mesh(56,30,(u,v)=>{
      const top=.214, y=top-(top+len)*v**1.15, drop=Math.max(0,-y);
      const open=part+(1.16-part)*THREE.MathUtils.smoothstep(top-y,0,.13)+(len>.3?.1*Math.min(1,drop/.3):0);
      const side=u<.5?-1:1, k=Math.abs(u-.5)*2, t=side*(open+(Math.PI-open)*(1-k));
      const s=Math.sin(t),c=Math.cos(t), [r,b,f]=section(shape,Math.max(y,.0));
      const swell=volume*(.45+.55*Math.sin(Math.min(1,v*1.25)*Math.PI*.62))*(1-.35*THREE.MathUtils.smoothstep(drop,len*.55,len));
      const wave=curl*(Math.sin(t*19+Math.sin(y*55)*1.6)*Math.sin(y*74+t*6))+(curl?0:.0022*Math.sin(t*64));
      const lift=(inner?.004:swell+wave), tuck=1-.12*(drop/Math.max(.05,len))*(curl?.2:1);
      const z=c>=0?(f+b)/2+(f-b)/2*c:(f+b)/2+(f-b)/2*c-.02*Math.min(1,drop/.1);
      return [(r+lift)*s*tuck,y+(v===0?lift*.5:0),z+lift*c*1.1-.012];
    });
    return layer(false);
  });
}
// A soft, tightly coiled ball for afros and puffs.
export function coils(r,detail=12) {
  return shared('coils'+r,()=>{
    let g=new THREE.IcosahedronGeometry(r,detail); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g=mergeVertices(g,1e-5);
    const pos=g.attributes.position, v=new THREE.Vector3(), k=.27/r;
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i);
      const [x,y,z]=[v.x*k,v.y*k,v.z*k];
      const n=Math.sin(61*x+2.2*Math.sin(39*y))*Math.sin(67*y+2.1*Math.sin(43*z))*Math.sin(59*z+2.3*Math.sin(37*x));
      v.multiplyScalar(1+.05*n); pos.setXYZ(i,v.x,v.y,v.z);
    }
    g.computeVertexNormals(); return g;
  });
}

// One almond-shaped patch per eye. Clip the iris and pupil to the open eyelids.
// half-width, opening, tilt of the outer corner, how low the upper lid sits
const eyeSizes={round:[.0325,.0182,.0008,0],almond:[.0352,.0162,.0022,0],narrow:[.034,.0142,.001,.1],big:[.0358,.0205,.001,0],
  hooded:[.034,.0162,.0005,.2],upturned:[.0352,.0166,.0058,0],downturned:[.0345,.0172,-.0036,.05]};
export const expressions={
  Calm:{eyes:1,brow:0,tilt:0,curve:.0065,gap:0},
  Smile:{eyes:.85,brow:.004,tilt:0,curve:.021,gap:.012},
  Focus:{eyes:.75,brow:-.006,tilt:.012,curve:0,gap:0},
  Worried:{eyes:1.06,brow:.004,tilt:-.018,curve:-.009,gap:.002},
  Sleepy:{eyes:.36,brow:-.006,tilt:-.005,curve:-.004,gap:0},
  Asleep:{eyes:0,brow:-.006,tilt:0,curve:.002,gap:0}
};

export function sculptFeatures(p,a,M,add){
  const pose=p.expression || 'Calm', expression=expressions[pose];
  const woman=a.gender==='female', shape=(woman?'f-':'')+(a.faceShape||'oval'), [w,h0,lift,droop]=eyeSizes[a.eyes]||eyeSizes.almond, h=h0*(woman?1.06:1);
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
    const lid=(t,upper)=>.021+side*t*lift+open(t)*((upper?1-droop:-.74)*h*expression.eyes-.004*(1-expression.eyes));
    if(expression.eyes>0){
      patch(eye,M.white,(u,v)=>{
        const t=u*2-1;
        return eyePoint(center+t*w,THREE.MathUtils.lerp(lid(t,false),lid(t,true),v),0);
      });
      for(const [radius,mat,d] of [[.0198,M.rim,.0008],[.0182,M.iris,.0014],[.0092,M.pupil,.002]]){
        patch(eye+radius,mat,(u,v)=>{
          const x=(u*2-1)*radius,dy=Math.sqrt(Math.max(0,radius*radius-x*x)), mid=.0212;
          const lo=lid(x/w,false),hi=lid(x/w,true);
          const bottom=THREE.MathUtils.clamp(mid-dy,lo,hi);
          const top=THREE.MathUtils.clamp(mid+dy,lo,hi);
          return eyePoint(center+x,THREE.MathUtils.lerp(bottom,top,v),d);
        },5);
      }
      if(expression.eyes>.5){
        const glint=eyePoint(center-.0062,.0275,.0031);
        add(shared('glint',()=>new THREE.SphereGeometry(.0029,8,6)),M.glint,...glint);
      }
    }
    patch(eye+'lash',M.pupil,(u,v)=>{
      const t=u*2-1;
      return eyePoint(center+w*t,lid(t,true)+((woman?.0062:.0042)*v-.001)*(1-t**4),.0028);
    },1);
    if(woman) patch(eye+'wing',M.pupil,(u,v)=>{ // lashes sweep past the outer corner
      const t=.55+.62*u,x=center+side*w*t,base=lid(side*Math.min(1,t),true)+(t>1?(t-1)*.05:0);
      return [x,base+(.0062*(1-Math.max(0,t-.8)/.4))*v+.0052*u*u,surface(shape,x,base)+.0085-.004*u];
    },1,8);
    // The lower lid is a soft skin line, so the eye does not look cut out.
    patch(eye+'under',p.foldM,(u,v)=>{
      const t=u*2-1;
      return eyePoint(center+w*t,lid(t,false)-(.0022*v)*(1-t*t),.0012);
    },1);
    // A soft fold above the eye.
    if(expression.eyes>.5) patch(eye+'fold',p.foldM,(u,v)=>{
      const t=u*2-1,x=center+w*1.04*t,y=lid(t,true)+.0068+(.0026*v)*(1-t*t);
      return [x,y,surface(shape,x,y)+.0045+.006*(1-t*t)];
    },1);
    const thick=(({thin:.0055,natural:.0092,bold:.0128,arched:.0078,straight:.0105,soft:.0075})[a.brows]||.009)*(woman?.86:1);
    patch('brow'+side+a.brows+pose,p.hairM,(u,v)=>{
      const t=side>0?u:1-u,x=side*(.023+.087*t);
      const y=.064+expression.brow+expression.tilt*(t-.5)+(a.brows==='arched'?.0135:a.brows==='straight'?.0035:woman?.0112:.0088)*Math.sin(Math.PI*Math.min(1,t*.92+.04))-.004*t+thick*(v-.5)*(1-t**3);
      return [x,y,surface(shape,x,y)+.004];
    },2);
    const [nw,nh]=noseOf(shape,a.nose);
    patch('nostril'+side+a.nose,M.mark,(u,v)=>{
      const t=2*u-1,x=side*.0165*nw+t*.0068*nw,y=-.0405+(v-.5)*.0048*(1-t*t)+.002*t*side;
      return [x,y,surface(shape,x,y,a.nose)+.002*nh];
    },2,8);
  }
  const smile=pose==='Smile'||(a.lips==='smile' && pose==='Calm'), fullness=({full:1.5,plump:1.72,red:1.38,nude:1.38,plum:1.42,wide:1.2,thin:.86})[a.lips]||1.2, mouth=(({wide:.057,thin:.049,plump:.05})[a.lips]||.0525)*(woman?.95:1);
  for(const part of ['upper','lower','line']){
    patch('mouth'+part+a.lips+pose,part==='line'?(pose==='Smile'?M.white:M.mark):part==='upper'?M.lipTop:M.lip,(u,v)=>{
      const t=2*u-1,x=mouth*(smile?1.1:1)*t,m=1-Math.abs(t)**2.3;
      const mid=-.082+(smile && pose==='Calm' ? .017 : expression.curve)*t*t-.002*gauss(t/.21);
      const gap=expression.gap;
      const offset=part==='line'?gap*(v-.5):part==='upper'?gap/2:-gap/2;
      const y=mid+m*offset+m*(part==='line'?.0028*(v-.5):part==='upper'?v*(.0098+.0042*gauss((Math.abs(t)-.26)/.2))*fullness:(v-1)*.0142*fullness);
      const z=surface(shape,x,y)+.004+m*(part==='line'?.0085:.0065+(part==='lower'?.0052:.0036)*Math.sin(v*Math.PI));
      return [x,y,z];
    },4,24);
  }
  if(['moustache','goatee','beard','boxed'].includes(a.beard)){
    patch('moustache',p.hairM,(u,v)=>{
      const t=2*u-1,x=.051*t,y=-.063+.009*(1-t*t)*v-.012*t*t;
      return [x,y,surface(shape,x,y)+.006];
    });
  }
  if(['goatee','beard','stubble','boxed'].includes(a.beard)){
    patch('beard'+a.beard,a.beard==='stubble'?M.stubble:p.hairM,(u,v)=>{
      const t=u*2-1, narrow=a.beard==='goatee';
      const y=(1-v)*(-.18+.049*t*t)+v*(-.109+(narrow?-.017*t*t:a.beard==='boxed'?-.006+.1*t**4:.082*t*t));
      const x=section(shape,y)[0]*t*(narrow?.33:.995);
      return [x,y,surface(shape,x,y)+(a.beard==='stubble'?.002:.007)];
    },14,32);
  }
}
