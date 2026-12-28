import { portraits, presetButtons, paintPresets, wearing } from './face-presets.js';
import { bodyLine, optionThumb } from './preview.js';
import { BODY_TYPES, buildsFor, feetOf, HEIGHTS, GENDERS, SKIN_TONES, HAIRSTYLES, FACE_FEATURES,
  CLOTHES, COLOURS, itemOf, ensureWardrobe, featureShown, isVeil, lookFor, normaliseAppearance } from './wardrobe.js';

export { portraits };

const starter = {};
ensureWardrobe(starter);
const items = key => CLOTHES[key].filter(item => starter.ownedItems.includes(key + ':' + item.id));
const group = (key,label,options) => ({key,label,options});
const features = (...keys) => keys.map(k => FACE_FEATURES.find(f=>f.key===k));

export const studioTabs = [
  {title:'Body', focus:'body', groups:[group('gender','Gender · fixed when you start',GENDERS),
    group('skin','Skin tone',SKIN_TONES),group('body','Build',BODY_TYPES),group('height','Height',HEIGHTS)]},
  {title:'Face', focus:'face', groups:features('faceShape','eyes','eyeColor','brows','nose','lips','marks')},
  {title:'Hair', focus:'id', groups:[group('hair','Hairstyle',HAIRSTYLES),...features('hairColor','beard','hat','hijabStyle','hijabColor')]},
  {title:'Outfit', focus:'body', groups:[group('full','One-piece outfit',items('full')),group('fullColor','Outfit colour',COLOURS),
    group('top','Top',items('top')),group('topColor','Top colour',COLOURS),
    group('bottom','Bottoms',items('bottom')),group('bottomColor','Bottom colour',COLOURS),
    group('shoes','Shoes',items('shoes')),group('shoeColor','Shoe colour',COLOURS)]},
  {title:'Extras', focus:'accessories', groups:[...features('glasses','earrings','necklace','wrist','tattoo'),
    group('bag','Bag',items('bag')),group('bagColor','Bag colour',COLOURS)]}
];

// Choices shown as pictures of your own student, and how close each picture is.
const PICTURES = {body:'body',faceShape:'face',eyes:'eyes',brows:'eyes',nose:'nose',lips:'mouth',marks:'face',
  hair:'head',beard:'face',hat:'head',hijabStyle:'veil',glasses:'face',earrings:'ears',full:'body',top:'top',bottom:'legs',shoes:'feet'};
// Clothes that are only in the shop, to show what is waiting once the game starts.
const fits=(o,gender)=>!o.g||o.g===(gender==='female'?'f':'m');
const WINDOW={female:['mermaid','boubou','jumpsuit','openabaya','ballgown','skirtsuit','dungarees','oleku'],male:['agbada','isiagu','threepiece','tracksuit','babbanriga','senator','tuxedo','footballkit']};
const price=n=>'₦'+n.toLocaleString('en-NG');
const choices = new Map(studioTabs.flatMap(t=>t.groups.map(g=>[g.key,g.options])));
export function studentDraft(initial) {
  const forGender = (look,gender) => {
    const next=normaliseAppearance({...look,gender});
    // A build only offered to the other gender becomes the nearest one here.
    if(!buildsFor(gender).some(b=>b.id===next.body)) next.body=({muscular:'athletic',stocky:'plus',curvy:'stocky',hourglass:'athletic'})[next.body]||'average';
    if(gender==='female') next.beard='none';
    if(!fits(itemOf('full',next.full),gender)) next.full=next.full==='daydress'?'kaftan':next.full==='kaftan'?'daydress':'none';
    if(gender==='male' && !fits(itemOf('bottom',next.bottom),gender)) next.bottom='jeans';
    if(gender==='male' && next.shoes==='flats') next.shoes='sneakers';
    return next;
  };
  let current = {gender:initial.gender,look:forGender(initial.look,initial.gender)};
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
      if(Number.isInteger(index) && portraits[index]) replace({...current,look:{...current.look,...portraits[index],gender:current.gender}});
    },
    choose(key,id) {
      if(!choices.get(key)?.some(o=>o.id===id)) return;
      if(key==='gender') {
        if(id!==current.gender) replace({gender:id,look:forGender(current.look,id)});
        return;
      }
      if(current.look[key]===id && !(key==='hair' && current.look.hat!=='none') && !((key==='top'||key==='bottom') && current.look.full!=='none')) return;
      const look={...current.look,[key]:id};
      if(key==='hair') look.hat='none';
      if(key==='top'||key==='bottom') look.full='none';
      replace({...current,look});
    }
  };
}

export function openStudio({initial,preview,apply,restore}) {
  const draft=studentDraft(initial);
  const dialog=document.createElement('dialog');
  dialog.id='student-studio';
  dialog.setAttribute('aria-labelledby','studio-title');
  dialog.innerHTML=`<div class="studio-layout">
    <header><div><small>UNIABUJA LIFE</small><h2 id="studio-title">Create your student</h2></div>
      <button type="button" data-cmd="cancel" aria-label="Cancel changes">✕</button></header>
    <section class="studio-stage" aria-label="Character preview">
      <div class="studio-model" aria-label="Drag to turn your student"></div>
      <div class="studio-ruler" aria-hidden="true"></div>
      <span class="studio-drag">↔ Drag to turn</span>
      <output class="studio-height" aria-live="polite"></output>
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
      <button class="studio-done" data-cmd="apply">Use this look</button></footer>
  </div>`;
  const find=s=>dialog.querySelector(s);
  const model=find('.studio-model'), fields=find('.studio-fields');
  let thumbTimer=0, expression='Calm', tab=0, angle=.18, focus='body', frame=0, pointer=null, lastX;
  function render() {
    if(frame) return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      if(dialog.open && model.clientHeight) preview(model,draft.value.look,angle,focus,{h:model.clientHeight,transparent:true,expression});
    });
  }
  let stopPaint=()=>{};
  // Pictures follow the current student. One is drawn per frame, starting with those on screen.
  let stopThumbs=()=>{}, thumbKey='';
  function paintThumbs() {
    const {look,gender}=draft.value, key=tab+JSON.stringify(look);
    if(key===thumbKey) return;
    thumbKey=key;stopThumbs();
    const box=fields.getBoundingClientRect(), near=b=>{ const r=b.getBoundingClientRect(); return r.bottom<box.top?1e4+box.top-r.bottom:Math.max(0,r.top-box.bottom); };
    const queue=[...fields.querySelectorAll('.studio-pic')].map(b=>[near(b),b]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
    let id;
    const next=()=>{
      const b=queue.shift();
      if(!b?.isConnected) return;
      const {key:k,id:option}=b.dataset, view=k==='hat'&&isVeil(option)?'veil':PICTURES[k], tall=view==='body';
      const shown={...look,gender,[k]:option,...(b.classList.contains('locked')&&itemOf('full',option).color?{fullColor:itemOf('full',option).color}:{}),...(k==='hair'?{hat:'none'}:{}),...(tall?{bag:'none',height:'average'}:{})};
      if(view!=='body') shown.bag='none';
      if(k==='top'||k==='bottom'||k==='shoes') shown.full='none';
      if(k==='shoes') shown.bottom='shorts';
      const src=optionThumb(shown,view,tall?104:112,tall?184:112);
      if(src) b.firstElementChild.src=src;
      if(queue.length) id=requestAnimationFrame(next);
    };
    id=requestAnimationFrame(next);
    stopThumbs=()=>cancelAnimationFrame(id);
  }
  // Lines behind the student at 5, 5½, 6 and 6½ feet.
  const FOOT=1.975/5.75;
  find('.studio-ruler').innerHTML=[[5,'5′0″'],[5.5,'5′6″'],[6,'6′0″'],[6.5,'6′6″']].map(([f,t])=>`<i style="top:${(bodyLine(f*FOOT)*100).toFixed(2)}%"><b>${t}</b></i>`).join('');
  function paintPortraits() { stopPaint(); stopPaint=paintPresets(fields); }
  function refresh() {
    for(const b of fields.querySelectorAll('[data-expression]')) {
      b.setAttribute('aria-pressed',String(b.dataset.expression===expression));
    }
    const {look,gender}=draft.value;
    find('.studio-stage').classList.toggle('full',focus==='body');
    find('.studio-height').textContent=HEIGHTS.find(h=>h.id===look.height).name+' · '+feetOf(gender,look.height);
    for(const b of dialog.querySelectorAll('button[data-key]')) {
      const key=b.dataset.key;
      b.setAttribute('aria-pressed',String(b.dataset.id===(key==='gender'?gender:look[key])));
    }
    for(const f of fields.querySelectorAll('[data-group]')) f.hidden=!featureShown(f.dataset.group,look);
    for(const b of fields.querySelectorAll('[data-portrait]')){
      b.setAttribute('aria-pressed',String(wearing(look,b.dataset.portrait)));
    }
    find('[data-cmd=undo]').disabled=!draft.canUndo;
    find('[data-cmd=zoom]').textContent=focus==='body'?'Face view':'Full body';
    render();
    clearTimeout(thumbTimer);thumbTimer=setTimeout(paintThumbs,90);
  }
  function openTab(i) {
    if(i!==1) expression='Calm';
    tab=i;focus=studioTabs[i].focus;angle=0;
    for(const b of dialog.querySelectorAll('[data-tab]')) b.setAttribute('aria-pressed',String(+b.dataset.tab===i));
    fields.innerHTML=(i===0?'<label class="studio-name">Student name<input maxlength="16" autocomplete="off" placeholder="Your first name"></label>':'')+
      (i===1?`<fieldset class="studio-moods"><legend>Try an expression · Preview only</legend>
      ${['Calm','Smile','Focus','Worried','Sleepy'].map(m=>`<button data-expression="${m}">${m}</button>`).join('')}</fieldset>
      <fieldset class="face-gallery"><legend>Choose a look</legend><small>Pick a face and hairstyle, then make it yours.</small>
      <div>${presetButtons(draft.value.gender,draft.value.look)}</div></fieldset>`:'')+
      studioTabs[i].groups.filter(g=>!(g.key==='beard'&&draft.value.gender==='female')).map(({key,label,options})=>`<fieldset data-group="${key}"><legend>${label}</legend>
        ${(key==='body'?buildsFor(draft.value.gender):CLOTHES[key]?options.filter(o=>fits(o,draft.value.gender)):options).map(o=>PICTURES[key] && !(key==='full'&&o.id==='none')
          ?`<button data-key="${key}" data-id="${o.id}" class="studio-pic${PICTURES[key]==='body'?' tall':''}"><img alt="" width="${PICTURES[key]==='body'?52:56}" height="${PICTURES[key]==='body'?92:56}"><span>${o.name}</span></button>`
          :`<button data-key="${key}" data-id="${o.id}" aria-label="${o.name}" title="${o.name}" ${o.color?'class="studio-colour" style="--swatch:'+o.color+'"':''}>${o.color?'':o.name}${key==='height'?`<small>${feetOf(draft.value.gender,o.id)}</small>`:''}</button>`).join('')}
      </fieldset>`).join('')+(studioTabs[i].title==='Outfit'?`<fieldset class="studio-window"><legend>Waiting in the shop</legend><small>Earn money in the game and buy these, and many more, from Wardrobe on your phone.</small><div>
        ${WINDOW[draft.value.gender].map(id=>itemOf('full',id)).map(o=>`<span class="studio-pic tall locked" data-key="full" data-id="${o.id}"><img alt="" width="52" height="92"><span>${o.name}</span><small>🔒 ${price(o.price)}</small></span>`).join('')}</div></fieldset>`:'');
    if(i===0) find('input').value=name;
    paintPortraits();
    fields.scrollTop=0;thumbKey='';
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
      const was=draft.value.gender;
      draft.choose(key,id);
      if(key==='gender' && was!==draft.value.gender) { const at=fields.scrollTop; openTab(0); fields.scrollTop=at; return; }
      if(tab===0 || tab===3) focus='body';
      if(tab===1) focus='face';
      if(['bag','bagColor','wrist','tattoo'].includes(key)) focus='body';
      else if(tab===4) focus='accessories';
      else if(tab===2) focus=key==='beard'?'face':'id';
    }
    if(cmd==='left'||cmd==='right') angle+=(cmd==='left'?-1:1)*Math.PI/4;
    if(cmd==='zoom') {focus=focus==='body'?'face':'body';angle=0;}
    if(cmd==='undo') { const was=draft.value.gender; draft.undo(); if(was!==draft.value.gender) return openTab(tab); }
    if(cmd==='random') {draft.randomise();angle=0;}
    if(cmd==='reset') {draft.reset();openTab(0);return;}
    if(cmd==='cancel'||cmd==='apply') {dialog.close(cmd);return;}
    refresh();
  };
  const size=new ResizeObserver(render);
  dialog.onclose=()=>{
    size.disconnect();stopPaint();stopThumbs();clearTimeout(thumbTimer);cancelAnimationFrame(frame);dialog.remove();
    if(dialog.returnValue==='apply') apply({...draft.value,name:name.trim() || initial.name});
    restore();
  };
  document.body.append(dialog);
  dialog.showModal();
  openTab(0);
  size.observe(model);
}
