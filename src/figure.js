import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Rings run from bottom to top, in joint-local coordinates. The depth and
// centre of each section can vary independently, e.g. for a calf or wrist.
function sculpt(rings, segments = 16) {
  const vertices = [], uv = [], indices = [];
  rings.forEach(([y, width, depth, z = 0], i) => {
    for (let j = 0; j <= segments; j++) {
      const t = j * 2 * Math.PI / segments;
      vertices.push(width * Math.sin(t), y, z - depth * Math.cos(t));
      uv.push(j / segments, i / (rings.length - 1));
      if (!i || j === segments) continue;
      const a = i * (segments + 1) + j, b = a - segments - 1;
      indices.push(b, a, b + 1, b + 1, a, a + 1);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setIndex(indices);
  g.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  // Smooth the fabric seam while keeping separate texture coordinates.
  const n = g.attributes.normal;
  for (let a = 0; a < n.count; a += segments + 1) {
    const b = a + segments;
    const v = new THREE.Vector3().fromBufferAttribute(n,a).add(new THREE.Vector3().fromBufferAttribute(n,b)).normalize();
    n.setXYZ(a,v.x,v.y,v.z); n.setXYZ(b,v.x,v.y,v.z);
  }
  return g;
}

// Shared across the player, portraits and campus crowd.
export const figure = {
  trainer: sculpt([
    [-.48,.068,.143,.05],[-.453,.069,.142,.05],[-.433,.067,.132,.045],
    [-.42,.065,.114,.03],[-.404,.063,.092,.01],[-.386,.06,.068,-.01],[-.38,0,0],
  ],20),
  sole: sculpt([
    [-.5,0,0,.05],[-.5,.067,.139,.05],[-.494,.073,.149,.05],[-.472,.073,.15,.05],[-.467,.067,.145,.05],[-.467,0,0,.05],
  ],20),
  arm: sculpt([
    [-.378,0,0],[-.36,.042,.043],[-.324,.052,.056],[-.26,.054,.059],
    [-.185,.063,.069,.005],[-.105,.068,.074],[-.035,.074,.081],
    [.016,.071,.074],[.046,.059,.067],[.067,.035,.039],[.074,0,0],
  ]),
  forearm: sculpt([
    [-.297,0,0],[-.28,.032,.036],[-.241,.035,.041],[-.18,.042,.047],
    [-.106,.049,.054],[-.061,.054,.058],[-.008,.052,.054],[.025,.041,.04],[.047,0,0],
  ]),
  // Fingers overlap the palm at the knuckles. Merge once for all students.
  palm: mergeGeometries([
    sculpt([[-.071,0,0],[-.063,.017,.038],[-.047,.025,.046],
      [-.021,.03,.046],[.012,.032,.039],[.037,.027,.032],[.042,0,0]],12),
    ...[.05,.066,.073,.065].map((length,i)=>{
      const r=i===0?.009:.0103;
      const digit=sculpt([[-length,0,0],[-length+.005,r*.84,r*.83],[-length*.48,r,r],
        [0,r*1.04,r],[.009,0,0]],7);
      return digit.rotateX(-.11).translate(0,-.051,(i-1.5)*.021);
    })
  ]),
  thigh: sculpt([
    [-.56,0,0],[-.545,.047,.055],[-.516,.067,.073],[-.48,.071,.08],
    [-.39,.078,.09,.003],[-.26,.095,.107,.006],[-.145,.1,.111],
    [-.063,.095,.099,-.004],[.015,.082,.084,-.004],[.055,.077,.08],[.085,0,0],
  ]),
  calf: sculpt([
    [-.47,0,0],[-.446,.045,.05],[-.399,.048,.055],[-.32,.051,.061,-.004],
    [-.23,.064,.076,-.011],[-.16,.066,.078,-.01],[-.11,.069,.079,-.009],
    [-.045,.067,.074],[0,.068,.076],[.038,.05,.056],[.057,0,0],
  ]),
};

export const torsos = {};
for (const [id, hip, waist, chest, shoulder, depth] of [
  ['average',.205,.174,.206,.236,.128],
  ['slim',.195,.161,.189,.225,.124],
  ['athletic',.193,.162,.207,.232,.137],
  ['curvy',.232,.157,.19,.213,.127],
  ['plus',.211,.189,.208,.224,.148],
]) {
  torsos[id] = sculpt([
    [0,0,0],[0,hip,.157],[.028,hip,.156],[.09,hip*.945,.141],
    [.17,waist*1.04,depth],[.226,waist,depth*.94],[.285,waist*1.025,depth*.98],
    [.367,chest*.91,.142,.004],[.44,chest,.16,.008],[.5,chest*1.05,.155,.005],
    [.54,shoulder*1.045,.137],[.581,shoulder,.115],[.61,shoulder*.74,.099],
    [.642,.107,.083],[.657,.072,.074],[.658,0,0],
  ],24);
}
