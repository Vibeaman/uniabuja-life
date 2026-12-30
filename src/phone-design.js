// Each phone app keeps its own identity within a shared set of colour families.
const sections = [
  ['Student life', '#145749','#087868','me room house agent family health'],
  ['Campus guide','#174475','#006d89','map timetable portal courses keke'],
  ['Money & work','#164c42','#087052','wallet shop bank nelfund hustle jobs biz'],
  ['Social','#672459','#a63c62','chats whatsapp friends players online unigram events'],
  ['On campus','#763313','#aa4a21','chow news gist messages sug'],
  ['Your journey','#392b70','#70419b','stories memories album wrapped missions ladder cases games'],
  ['Your style','#49316d','#98456e','wardrobe style wallpaper']
];
const art = {agent:'key', love:'heart', cars:'car', family:'house', memories:'books', players:'chats', wallpaper:'camera', phonealerts:'bell'};
export const appArt = id => (id === 'shop' ? 'wallet' : art[id] || id);
export function phoneHeader(screen, id, iconSrc) {
  const [section, deep, mid] = sections.find(a => a[3].split(' ').includes(id)) || sections[0];
  screen.style.setProperty('--app-deep',deep);
  screen.style.setProperty('--app-mid',mid);
  return title => `<div class="ph-head app-banner"><button class="ph-back" data-app="home" aria-label="Back">‹</button>
    <div><span>${section}</span><b>${title}</b></div>
    <img alt="" src="${iconSrc(appArt(id))}" draggable="false"></div>`;
}

const covers = {
  courseform: ['memo','Mystery','#cee6ff'],
  dinner: ['ticket','Social','#ffdae9'],
  campaign: ['speaker','Politics','#ffe6a7'],
  lostbag: ['bag','Dilemma','#d5f6dc'],
  match: ['ball','Sport','#d9d6ff']
};
export function storyShelf(stories, s, iconSrc, esc) {
  const completed = s.storiesDone || [];
  const cards = stories.map(story => {
    const [art, genre, tint] = covers[story.id] || ['books','Campus','#ffedca'];
    const done = completed.includes(story.id), active = s.story?.id === story.id;
    const action = done ? '✓ Done' : active ? 'Playing' : s.story ? 'Up next' : 'Start →';
    return `<button class="story-cover" data-story="${story.id}" style="--paper:${tint}" ${done || s.story ? 'disabled' : ''}>
      <span class="story-art"><img src="${iconSrc(art)}" alt=""></span>
      <span class="story-copy"><span class="story-meta">${genre} · ${story.steps.length} steps</span>
      <strong>${esc(story.title)}</strong><span>${esc(story.blurb)}</span>
      <b>${action}</b></span></button>`;
  });
  return `<div class="shelf-label"><strong>${s.story ? 'Story collection' : 'Choose your story'}</strong>
    <span>${stories.filter(st => completed.includes(st.id)).length} / ${stories.length} finished</span></div>${cards.join('')}`;
}
