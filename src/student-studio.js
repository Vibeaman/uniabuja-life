import { BODY_TYPES, HEIGHTS, GENDERS, SKIN_TONES, HAIRSTYLES, FACE_FEATURES,
  CLOTHES, COLOURS, ensureWardrobe, lookFor, normaliseAppearance } from './wardrobe.js';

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
  let tab=0, angle=.18, focus='body', frame=0, pointer=null, lastX;
  function render() {
    if(frame) return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      if(dialog.open && model.clientHeight) preview(model,draft.value.look,angle,focus,{h:model.clientHeight,transparent:true});
    });
  }
  function refresh() {
    const {look,gender}=draft.value;
    for(const b of dialog.querySelectorAll('[data-key]')) {
      const key=b.dataset.key;
      b.setAttribute('aria-pressed',String(b.dataset.id===(key==='gender'?gender:look[key])));
    }
    find('[data-cmd=undo]').disabled=!draft.canUndo;
    find('[data-cmd=zoom]').textContent=focus==='body'?'Face view':'Full body';
    render();
  }
  function openTab(i) {
    tab=i;focus=studioTabs[i].focus;angle=0;
    for(const b of dialog.querySelectorAll('[data-tab]')) b.setAttribute('aria-pressed',String(+b.dataset.tab===i));
    fields.innerHTML=(i===0?'<label class="studio-name">Student name<input maxlength="16" autocomplete="off" placeholder="Your first name"></label>':'')+
      studioTabs[i].groups.map(({key,label,options})=>`<fieldset><legend>${label}</legend>
        ${options.map(o=>`<button data-key="${key}" data-id="${o.id}" aria-label="${o.name}" title="${o.name}" ${o.color?'class="studio-colour" style="--swatch:'+o.color+'"':''}>${o.color?'':o.name}</button>`).join('')}
      </fieldset>`).join('');
    if(i===0) find('input').value=name;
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
    size.disconnect();cancelAnimationFrame(frame);dialog.remove();
    if(dialog.returnValue==='apply') apply({...draft.value,name:name.trim() || initial.name});
    restore();
  };
  document.body.append(dialog);
  dialog.showModal();
  openTab(0);
  size.observe(model);
}
