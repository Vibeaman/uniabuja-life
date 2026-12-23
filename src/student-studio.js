import { portraitURL } from './preview.js';
import { BODY_TYPES, HEIGHTS, GENDERS, SKIN_TONES, HAIRSTYLES, FACE_FEATURES,
  CLOTHES, COLOURS, ensureWardrobe, lookFor, normaliseAppearance } from './wardrobe.js';

// Each preset is a starting point. Keep the player's identity, body and wardrobe.
export const portraits = [
  {hair:'fade', skin:'deep', faceShape:'square', eyes:'almond', brows:'bold', nose:'wide', lips:'natural', beard:'stubble'},
  {hair:'puff', skin:'brown', faceShape:'round', eyes:'round', brows:'arched', nose:'small', lips:'smile', beard:'none'},
  {hair:'cornrows', skin:'golden', faceShape:'long', eyes:'narrow', brows:'natural', nose:'long', lips:'full', beard:'none'},
  {hair:'boxbraids', skin:'deep', faceShape:'oval', eyes:'big', brows:'arched', nose:'medium', lips:'nude', beard:'none'},
  {hair:'short', skin:'warm', faceShape:'oval', eyes:'round', brows:'natural', nose:'medium', lips:'natural', beard:'goatee'},
  {hair:'afro', skin:'brown', faceShape:'square', eyes:'almond', brows:'thin', nose:'wide', lips:'smile', beard:'none'}
].map(face=>({...face,hat:'none',glasses:'none',marks:'none',hairColor:'black',eyeColor:'darkbrown'}));

const starter = {};
ensureWardrobe(starter);
const items = key => CLOTHES[key].filter(item => starter.ownedItems.includes(key + ':' + item.id));
const group = (key,label,options) => ({key,label,options});
const features = (...keys) => keys.map(k => FACE_FEATURES.find(f=>f.key===k));

export const studioTabs = [
  {title:'Body', focus:'body', groups:[group('gender','Gender · fixed when you start',GENDERS),
    group('skin','Skin tone',SKIN_TONES),group('body','Build',BODY_TYPES),group('height','Height',HEIGHTS)]},
  {title:'Face', focus:'face', groups:features('faceShape','eyes','eyeColor','brows','nose','lips','marks')},
  {title:'Hair', focus:'id', groups:[group('hair','Hairstyle',HAIRSTYLES),...features('hairColor','beard','hat')]},
  {title:'Outfit', focus:'body', groups:[group('top','Top',items('top')),group('topColor','Top colour',COLOURS),
    group('bottom','Bottoms',items('bottom')),group('bottomColor','Bottom colour',COLOURS),
    group('shoes','Shoes',items('shoes')),group('shoeColor','Shoe colour',COLOURS)]},
  {title:'Extras', focus:'accessories', groups:[...features('glasses','earrings','necklace','wrist','tattoo'),
    group('bag','Bag',items('bag')),group('bagColor','Bag colour',COLOURS)]}
];

const choices = new Map(studioTabs.flatMap(t=>t.groups.map(g=>[g.key,g.options])));
export function studentDraft(initial) {
  let current = {gender:initial.gender,look:normaliseAppearance(initial.look)};
  const original = current, history=[];
  function replace(next) {
    if(history.length===40) history.shift();
    history.push(current);
    current=next;
  }
  return {
    get value(){return current;},
    get canUndo(){return history.length>0;},
    undo(){current=history.pop() || current;},
    reset(){if(current!==original) replace(original);},
    randomise(){replace({...current,look:lookFor(current.gender)});},
    preset(index){
      if(Number.isInteger(index) && portraits[index]) replace({...current,look:{...current.look,...portraits[index]}});
    },
    choose(key,id) {
      if(!choices.get(key)?.some(o=>o.id===id)) return;
      if(key==='gender') {
        if(id!==current.gender) replace({...current,gender:id});
        return;
      }
      if(current.look[key]===id && !(key==='hair' && current.look.hat!=='none')) return;
      const look={...current.look,[key]:id};
      if(key==='hair') look.hat='none';
      replace({...current,look});
    }
  };
}

export function openStudio({initial,preview,apply,restore,starting=false}) {
  const draft=studentDraft(initial);
  const dialog=document.createElement('dialog');
  dialog.id='student-studio';
  dialog.setAttribute('aria-labelledby','studio-title');
  dialog.innerHTML=`<div class="studio-layout">
    <header><div><small>UNIABUJA LIFE</small><h2 id="studio-title">Create your student</h2></div>
      <button type="button" data-cmd="cancel" aria-label="Cancel changes">✕</button></header>
    <section class="studio-stage" aria-label="Character preview">
      <div class="studio-model" aria-label="Drag to turn your student"></div>
      <span class="studio-drag">↔ Drag to turn</span>
      <div class="studio-angles">
        <button data-cmd="left" aria-label="Turn left">↶</button>
        <button data-cmd="zoom">Face view</button>
        <button data-cmd="right" aria-label="Turn right">↷</button>
      </div>
    </section>
    <section class="studio-choices">
      <nav aria-label="Character features">${studioTabs.map((t,i)=>`<button data-tab="${i}">${t.title}</button>`).join('')}</nav>
      <div class="studio-fields"></div>
    </section>
    <footer><div><button data-cmd="random">Shuffle</button><button data-cmd="undo">Undo</button><button data-cmd="reset" title="Restore your original look">Reset</button></div>
      <button class="studio-done" data-cmd="apply">${starting?'Use look &amp; start':'Use this look →'}</button></footer>
  </div>`;
  const find=s=>dialog.querySelector(s);
  const model=find('.studio-model'), fields=find('.studio-fields');
  let expression='Calm', tab=0, angle=.18, focus='body', frame=0, pointer=null, lastX;
  function render() {
    if(frame) return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      if(dialog.open && model.clientHeight) preview(model,draft.value.look,angle,focus,{h:model.clientHeight,transparent:true,expression});
    });
  }
  let thumbnailFrame;
  function paintPortraits() {
    cancelAnimationFrame(thumbnailFrame);
    const cards=[...fields.querySelectorAll('[data-portrait]')];
    function next(){
      const card=cards.shift();
      if(!card || !dialog.open || !card.isConnected) return;
      const i=Number(card.dataset.portrait);
      const src=portraitURL('studio-face-'+i,portraits[i],136);
      if(src) {
        const img=new Image();
        img.src=src;img.alt='';card.replaceChildren(img);
      }
      if(cards.length) thumbnailFrame=requestAnimationFrame(next);
    }
    if(cards.length) thumbnailFrame=requestAnimationFrame(next);
  }
  function refresh() {
    for(const b of fields.querySelectorAll('[data-expression]')) {
      b.setAttribute('aria-pressed',String(b.dataset.expression===expression));
    }
    const {look,gender}=draft.value;
    for(const b of dialog.querySelectorAll('[data-key]')) {
      const key=b.dataset.key;
      b.setAttribute('aria-pressed',String(b.dataset.id===(key==='gender'?gender:look[key])));
    }
    for(const b of fields.querySelectorAll('[data-portrait]')){
      const matches=Object.entries(portraits[b.dataset.portrait]).every(([key,id])=>look[key]===id);
      b.setAttribute('aria-pressed',String(matches));
    }
    find('[data-cmd=undo]').disabled=!draft.canUndo;
    find('[data-cmd=zoom]').textContent=focus==='body'?'Face view':'Full body';
    render();
  }
  function openTab(i) {
    if(i!==1) expression='Calm';
    tab=i;focus=studioTabs[i].focus;angle=0;
    for(const b of dialog.querySelectorAll('[data-tab]')) b.setAttribute('aria-pressed',String(+b.dataset.tab===i));
    fields.innerHTML=(i===0?'<label class="studio-name">Student name<input maxlength="16" autocomplete="off" placeholder="Your first name"></label>':'')+
      (i===1?`<fieldset class="studio-moods"><legend>Try an expression · Preview only</legend>
      ${['Calm','Smile','Focus','Worried','Sleepy'].map(m=>`<button data-expression="${m}">${m}</button>`).join('')}</fieldset>
      <fieldset class="face-gallery"><legend>Choose a look</legend><small>Pick a face and hairstyle, then make it yours.</small>
      <div>${portraits.map((p,j)=>`<button data-portrait="${j}" aria-label="${p.faceShape} face with ${p.hair}">${j+1}</button>`).join('')}</div></fieldset>`:'')+
      studioTabs[i].groups.map(({key,label,options})=>`<fieldset><legend>${label}</legend>
        ${options.map(o=>`<button data-key="${key}" data-id="${o.id}" aria-label="${o.name}" title="${o.name}" ${o.color?'class="studio-colour" style="--swatch:'+o.color+'"':''}>${o.color?'':o.name}</button>`).join('')}
      </fieldset>`).join('');
    if(i===0) find('input').value=name;
    paintPortraits();
    fields.scrollTop=0;
    refresh();
  }
  let name=initial.name;
  fields.oninput=e=>{name=e.target.value;};
  model.onpointerdown=e=>{
    if(pointer!==null) return;
    pointer=e.pointerId;lastX=e.clientX;model.setPointerCapture(pointer);
  };
  model.onpointermove=e=>{
    if(e.pointerId!==pointer) return;
    angle+=(e.clientX-lastX)*.019;lastX=e.clientX;render();
  };
  model.onlostpointercapture=()=>{pointer=null;};
  dialog.onclick=e=>{
    const b=e.target.closest('button');
    if(!b) return;
    const {cmd,tab:index,key,id}=b.dataset;
    if(index!==undefined) return openTab(+index);
    if(b.dataset.expression) {
      expression=b.dataset.expression;focus='face';refresh();return;
    }
    if(b.dataset.portrait!==undefined) {
      draft.preset(Number(b.dataset.portrait));focus='face';angle=0;
    }
    if(key) {
      draft.choose(key,id);
      if(tab===0 || tab===3) focus='body';
      if(tab===1) focus='face';
      if(['bag','bagColor','wrist','tattoo'].includes(key)) focus='body';
      else if(tab===4) focus='accessories';
      else if(tab===2) focus=key==='beard'?'face':'id';
    }
    if(cmd==='left'||cmd==='right') angle+=(cmd==='left'?-1:1)*Math.PI/4;
    if(cmd==='zoom') {focus=focus==='body'?'face':'body';angle=0;}
    if(cmd==='undo') draft.undo();
    if(cmd==='random') {draft.randomise();angle=0;}
    if(cmd==='reset') {draft.reset();openTab(0);return;}
    if(cmd==='cancel'||cmd==='apply') {dialog.close(cmd);return;}
    refresh();
  };
  const size=new ResizeObserver(render);
  dialog.onclose=()=>{
    size.disconnect();cancelAnimationFrame(thumbnailFrame);cancelAnimationFrame(frame);dialog.remove();
    if(dialog.returnValue==='apply') apply({...draft.value,name:name.trim() || initial.name});
    restore();
  };
  document.body.append(dialog);
  dialog.showModal();
  openTab(0);
  size.observe(model);
}
