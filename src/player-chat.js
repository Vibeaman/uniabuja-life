// Chat is opt-in. The room and guest credentials live only in this tab.
let room = '', guest = '', draft = '', muted = new Set();
const session = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('');
const tag = id => 'Student ' + id.slice(0, 6).toUpperCase();
export function playerChatView(canPay=false) {
  return `<div class="ph-head"><button class="ph-back" data-app="chats" aria-label="Back to Chats">‹</button><b>Player chat</b></div>
  ${canPay?`<section class="chat-payment">
    <button type="button" data-quick-send aria-expanded="false" aria-controls="chat-send-panel">₦ Quick send</button>
    <div id="chat-send-panel" hidden><section class="home-life pay-players"></section></div>
  </section>`:''}
  <section class="player-chat">
    <div data-start>
      <h3>Chat with friends</h3>
      <p>Start a room and share the code privately. Anyone with the code can read the last 50 messages. Rooms expire after 24 hours.</p>
      <button data-create>Start a room</button>
      <form data-join class="message-form"><input aria-label="Invitation code" placeholder="Paste invite code" autocapitalize="none" autocomplete="off" required maxlength="40"><button>Join</button></form>
      <p>You’ll get a temporary student nickname. Keep personal details out of chat.</p>
    </div>
    <div data-room hidden>
      <div class="room-bar"><button data-copy>Copy invite</button><button data-leave>Leave</button></div>
      <small data-online></small>
      <div class="player-log" role="log" aria-label="Player messages"></div>
      <form data-send class="message-form"><input aria-label="Message players" placeholder="Write a message…" autocomplete="off" maxlength="280" enterkeyhint="send" required><button>Send</button></form>
    </div>
    <p data-notice role="status"></p>
  </section>`;
}

// Keep chat mounted so polling, room identity and unsent text survive a transfer.
export function bindQuickSend(screen, openPayment) {
  const button=screen.querySelector('[data-quick-send]');
  if (!button || !openPayment) return ()=>{};
  const panel=screen.querySelector('#chat-send-panel');
  const chat=screen.querySelector('.player-chat');
  let dispose;
  function close() {
    dispose?.();
    dispose=null;
    panel.querySelector('.pay-players').replaceChildren();
    panel.hidden=true;
    chat.hidden=false;
    button.textContent='₦ Quick send';
    button.setAttribute('aria-expanded','false');
    button.focus({preventScroll:true});
  }
  button.onclick=()=>{
    if (!panel.hidden) return close();
    chat.hidden=true;
    panel.hidden=false;
    button.textContent='‹ Back to chat';
    button.setAttribute('aria-expanded','true');
    dispose=openPayment(close);
  };
  return ()=>{button.onclick=null;dispose?.();};
}

export function mountPlayerChat(screen, openPayment) {
  const stopPayment=bindQuickSend(screen,openPayment);
  const root = screen.querySelector('.player-chat');
  const find = selector => root.querySelector(selector);
  const feed = find('.player-log'), notice = find('[data-notice]');
  const send = find('[data-send]'), field = send.querySelector('input');
  const join = find('[data-join]'), create = find('[data-create]');
  const active = find('[data-room]'), start = find('[data-start]');
  let stopped = false, task, timer, last = '', pending = false;
  guest ||= session();
  field.value = draft;
  field.oninput = () => { draft = field.value; };
  const toggle = () => { active.hidden = !room; start.hidden = !!room; };
  toggle();

  function paint(data) {
    find('[data-online]').textContent = 'You are ' + tag(data.me) + ' · ' + data.online + ' active';
    const key = data.messages.at(-1)?.id || 'empty';
    if (last === key) return;
    const atEnd = !last || feed.scrollHeight - feed.scrollTop - feed.clientHeight < 40;
    last = key;
    const fragment = document.createDocumentFragment();
    for (const m of data.messages) {
      if (muted.has(m.from)) continue;
      const mine = m.from === data.me;
      const bubble = document.createElement('div');
      bubble.className = 'bub ' + (mine ? 'me' : 'them');
      const label = document.createElement('small');
      label.textContent = (mine ? 'You' : tag(m.from)) + ' · ' + new Date(m.time).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
      bubble.append(label, document.createTextNode(m.text));
      if (!mine) {
        const mute = document.createElement('button');
        mute.textContent = 'Mute';
        mute.setAttribute('aria-label', 'Mute ' + tag(m.from) + ' until you leave');
        mute.onclick = () => { muted.add(m.from); last = ''; paint(data); notice.textContent = tag(m.from) + ' muted until you leave.'; };
        bubble.append(mute);
      }
      fragment.append(bubble);
    }
    if (!fragment.childNodes.length) fragment.append('No messages yet. Share your invite to get started.');
    feed.replaceChildren(fragment);
    if (atEnd) feed.scrollTop = feed.scrollHeight;
  }

  async function sync(action) {
    if (pending || stopped) return;
    const text = field.value.trim();
    if (action === 'send' && !text) return;
    clearTimeout(timer);
    task?.abort();
    const request = task = new AbortController();
    const timeout = setTimeout(() => request.abort(), 12000);
    pending = action !== 'poll';
    create.disabled = join.querySelector('button').disabled = send.querySelector('button').disabled = pending;
    if (pending) notice.textContent = action === 'send' ? 'Sending…' : 'Connecting…';
    try {
      const response = await fetch('/api/chat', {
        method: 'POST', signal: request.signal, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, guest, room: action === 'join' ? join.querySelector('input').value.trim().toLowerCase() : room,
          text: action === 'send' ? text : undefined })
      });
      const data = await response.json();
      if (stopped || task !== request) return;
      if (!response.ok) {
        notice.textContent = data.error || 'Chat unavailable.';
        if (response.status === 404) leave();
        return;
      }
      room = data.room;
      toggle();
      if (action === 'send' && field.value.trim() === text) field.value = draft = '';
      if (pending || notice.dataset.retry) { notice.textContent = ''; delete notice.dataset.retry; }
      paint(data);
      if (action === 'send') { feed.scrollTop = feed.scrollHeight; field.focus(); }
    } catch {
      if (task === request && !stopped) {
        notice.textContent = 'Connection interrupted. Check the chat before resending.';
        notice.dataset.retry = 'yes';
      }
    } finally {
      clearTimeout(timeout);
      if (!stopped && task === request) {
        pending = false;
        create.disabled = join.querySelector('button').disabled = send.querySelector('button').disabled = false;
        if (room) {
          const poll = () => {
            if (document.hidden) timer = setTimeout(poll, 4500);
            else sync('poll');
          };
          timer = setTimeout(poll, 4500);
        }
      }
    }
  }
  function stop() { clearTimeout(timer); task?.abort(); task = null; }
  function leave() {
    stop();
    room = draft = field.value = last = join.querySelector('input').value = '';
    pending = false;
    create.disabled = join.querySelector('button').disabled = send.querySelector('button').disabled = false;
    muted.clear();
    feed.replaceChildren();
    toggle();
  }
  find('[data-leave]').onclick = () => { leave(); notice.textContent = 'You left the room.'; };
  find('[data-copy]').onclick = async () => {
    try { await navigator.clipboard.writeText(room); notice.textContent = 'Invite code copied.'; }
    catch { notice.textContent = 'Copy this code privately: ' + room; }
  };
  create.onclick = () => sync('create');
  join.onsubmit = e => { e.preventDefault(); sync('join'); };
  send.onsubmit = e => { e.preventDefault(); sync('send'); };
  if (room) sync('poll');
  return () => { stopped = true; stopPayment(); stop(); };
}
