// Online game currency is independent of the editable single-player save.
// Client publishable key only. Set both Vite overrides to use an isolated project.
const env = import.meta.env || {};
const defaults = env.PROD && !env.VITE_SUPABASE_URL && !env.VITE_SUPABASE_PUBLISHABLE_KEY;
const url = defaults ? 'https://ydnmxtbbgbhoplbvpadv.supabase.co' : env.VITE_SUPABASE_URL?.replace(/\/$/,'');
const key = defaults ? 'sb_publishable_6uC4U6I1KaoAnw8T34D5dQ_JV0UteTI' : env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const walletReady = Boolean(url?.startsWith('https://') && key?.startsWith('sb_publishable_'));
const money = n => '₦' + n.toLocaleString('en-NG');
export function recipient(raw) {
  const name = raw.trim().replace(/^@/,'').toLowerCase();
  if (!/^[a-z][a-z0-9_]{2,19}$/.test(name)) throw Error('Use 3–20 letters, numbers or underscores. Start with a letter.');
  return name;
}
export function amount(raw, balance) {
  if (!/^[1-9][0-9]{0,6}$/.test(raw) || +raw>1000000) throw Error('Enter a whole amount from ₦1 to ₦1,000,000.');
  if (+raw>balance) throw Error('Your online balance is too low.');
  return +raw;
}
const errors = {
  unknown_player:'No player has that username.', username_unavailable:'That username is taken.',
  same_player:'Choose another player.', insufficient_balance:'Your online balance is too low.',
  ticket_mismatch:'Transfer details changed. Check your activity.', invalid_transfer:'Check the amount.',
  verified_account_required:'Verify your email to continue.'
};
let session, email;
const proofKey='uniabuja:link-proof';
const base64url = bytes => btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
export async function linkProof() {
  const verifier=base64url(crypto.getRandomValues(new Uint8Array(48)));
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier));
  return {verifier,challenge:base64url(new Uint8Array(digest))};
}
export async function googleLoginUrl(project,origin,storage) {
  const {verifier,challenge}=await linkProof();
  const target=new URL('/auth/v1/authorize',project);
  target.search=new URLSearchParams({provider:'google',redirect_to:origin+'/',
    code_challenge:challenge,code_challenge_method:'s256',prompt:'select_account'});
  storage.setItem(proofKey,JSON.stringify({verifier,time:Date.now()}));
  return target.href;
}
export function readCallback(current) {
  const params=current.searchParams, fragment=new URLSearchParams(current.hash.slice(1));
  const code=params.get('code');
  const failed=['error','error_code','error_description'].some(k=>params.has(k)||fragment.has(k));
  if (!code && !failed) return null;
  for (const name of ['code','error','error_code','error_description']) params.delete(name);
  current.hash='';
  return {code,failed};
}
function signIn(result) {
  session={token:result.access_token,id:result.user.id};
  email=null;
  if (typeof window !== 'undefined') localStorage.removeItem(proofKey);
}
export async function completeLink(code,storage=localStorage,request=post) {
  const pending=JSON.parse(storage.getItem(proofKey)||'null');
  if (!pending || Date.now()-pending.time>3600000) throw Error('Open the link in the browser that requested it, or request a new link.');
  const result=await request('/auth/v1/token?grant_type=pkce',{auth_code:code,code_verifier:pending.verifier});
  signIn(result);
  storage.removeItem(proofKey);
}

async function post(path,data,token) {
  const headers = {apikey:key,'Content-Type':'application/json'};
  if (token) headers.Authorization='Bearer '+token;
  const res = await fetch(url+path,{method:'POST',headers,body:JSON.stringify(data),signal:AbortSignal.timeout(15000)});
  const body = await res.json().catch(()=>null);
  if (!res.ok) {
    const error = Error((Object.hasOwn(errors,body?.message) && errors[body.message]) || (res.status===429 ? 'Too many attempts. Try again later.' :
      res.status===401 ? 'Session expired. Sign in again.' : 'Could not complete this request. Check your connection or sign-in code.'));
    error.expired = token && res.status===401;
    error.rejected = Object.hasOwn(errors,body?.message);
    throw error;
  }
  return body;
}
export function walletEntry(account=false) {
  if (account && walletReady) return `<button class="ph-row ph-btn" data-app="account"><span>${session?'My online account':'Sign in or create account'}<small>Player profile · Campus tour</small></span><b>›</b></button>`;
  return walletReady ? '<button class="ph-row ph-btn" data-app="money"><span>Send game money<small>Online wallet · @username</small></span><b>›</b></button>' : '';
}
export function mountWallet(screen,esc,request=post,beforeRedirect=()=>{}, {opay=false,quick=false,finish=()=>{},finishLabel="Back to campus"}={}) {
  let google=false, teamEmail=!walletReady;
  const root=screen.querySelector('.pay-players');
  let closed=false, busy=false, snapshot, review, step=0;
  const rpc = (operation,params={})=>request('/rest/v1/rpc/campus_wallet_v1',{operation,...params},session.token);
  const pendingKey = ()=> 'uniabuja:pending:'+session.id;
  function draw(html) {
    if (closed) return;
    root.innerHTML = html + '<p role="status"></p>' + (session && (!quick || !snapshot?.username) ? '<button type="button" data-do="logout">Sign out</button>' : '');
    screen.scrollTop=0;
  }
  function auth() {
    if (walletReady && defaults && location.origin!=='https://uniabuja-life.vercel.app') {
      return draw('<article><strong>Player accounts</strong><p>Use the live game for sign-in. Preview links cannot return to this browser address.</p></article>');
    }
    draw(`<article class="campus-welcome"><span>🎓 UNIABUJA LIFE</span><strong>Welcome to campus</strong>
      <p>Create your player account or sign in to continue. Your student and progress stay on this device.</p>
      ${quick?'<small>Signing in leaves this chat. Copy your room invite first so you can rejoin.</small>':''}
      ${google && !email ? '<button type="button" data-do="google">Continue with Google</button>' : ''}
      ${email ? `<form data-do="verify"><label>Check ${esc(email)}. Open the link in this browser, or enter the code if your email includes one.<input name="code" inputmode="numeric" autocomplete="one-time-code" required></label><button>Verify code</button></form><button data-do="reset">Change sign-in method</button>`
        : teamEmail ? `<details ${google?'':'open'}><summary>Team email sign-in</summary><p>Sign-in emails are limited to project team members.</p><form data-do="email"><label>Email<input type="email" name="email" required autocomplete="email"></label><button>Email me a sign-in link</button></form></details>` : ''}
      </article>`);
  }
  function confirmView(retry=false) {
    draw(`<article><strong>${retry?'Check interrupted transfer':'Confirm transfer'}</strong><p>From @${esc(snapshot.username)} to @${esc(review.username)}</p>
      <h2>${money(review.quantity)}</h2><p>Game money only · No fee · Final once sent.</p>
      ${retry ? '<p>The last request may have gone through. Retry with the same receipt to avoid paying twice.</p>' : '<p>Remaining balance · '+money(snapshot.balance-review.quantity)+'</p>'}
      <button data-do="send">${retry?'Retry same transfer':'Send '+money(review.quantity)}</button>
      ${retry?'<button data-do="refresh">Check receipt</button>':'<button data-do="cancel">Cancel</button>'}</article>`);
  }
  const tour = [
    ['🎓','Meet your student','On the start screen, fill in your student ID, choose a department and pick a place to live. Already have a student? Tap Continue to keep playing.'],
    ['🗺️','Find your way','Tap the ground to walk. Drag to look around. Open Map to find your faculty, then tap a building to see what you can do there.'],
    ['📱','Make your first lecture','Open your phone and check your timetable. Walk to your faculty, go inside and choose Attend your lecture. Arrive early to get a seat.']
  ];
  function showTour(index) {
    step=index;
    const [icon,title,body]=tour[step];
    draw(`<article class="campus-welcome" aria-live="polite">
      <span>${icon} CAMPUS TOUR · ${step+1} / ${tour.length}</span>
      <progress aria-label="Campus tour" value="${step+1}" max="${tour.length}"></progress>
      <strong>${step===0?'Welcome, @'+esc(snapshot.username)+'! ':''}${title}</strong><p>${body}</p>
      <button data-do="${step===tour.length-1?'finish':'next'}">${step===tour.length-1?esc(finishLabel):'Next →'}</button>
      ${step?'<button class="quiet" data-do="back">Back</button>':''}
      ${step<tour.length-1?'<button class="quiet" data-do="finish">Skip tour</button>':''}
    </article>`);
  }
  function home(data,message='',registered=false) {
    snapshot=data;
    if (!data.username) return draw('<article class="campus-welcome"><span>🎓 PLAYER PROFILE</span><strong>Choose your username</strong><p>This is your permanent public name. You can give your student a different name.</p><form data-do="register"><label>Username<input name="username" placeholder="@yourname" autocapitalize="none" autocomplete="username" spellcheck="false" required maxlength="21"></label><small>Start with a letter. Use 3–20 letters, numbers or underscores.</small><button>Create my account</button></form></article>');
    if (registered) return showTour(0);
    if (!opay && !quick) return draw(`<article class="campus-welcome"><span>🎓 UNIABUJA LIFE</span><strong>Welcome back, @${esc(data.username)}!</strong><p>Your student and progress are saved on this device.</p><button data-do="finish">${esc(finishLabel)}</button><button class="quiet" data-do="tour">Take the campus tour</button></article>`);
    const pending=sessionStorage.getItem(pendingKey());
    if (pending) {
      review=JSON.parse(pending);
      if (!data.history.some(t=>t.amount<0 && t.ticket===review.ticket)) return confirmView(true);
      sessionStorage.removeItem(pendingKey());
      message='Transfer confirmed.';
    }
    if (quick) {
      if (message) return draw(`<article role="status"><strong>${esc(message)}</strong><p>Only you can see this receipt in chat.</p><button data-do="finish">Back to chat</button></article>`);
      return draw(`<article class="quick-card">
        <strong>Send game money</strong>
        <small>Available · ${money(data.balance)}</small>
        <form data-do="review">
          <label>Player username<input name="username" placeholder="@username" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="21" required></label>
          <small>Ask for their exact @username. Chat nicknames are temporary.</small>
          <label>Amount in game naira<input name="amount" placeholder="Enter amount" inputmode="numeric" maxlength="7" required></label>
          <div class="quick-amounts">${[100,500,1000].map(n=>`<button type="button" data-amount="${n}">${money(n)}</button>`).join('')}</div>
          <button>Review transfer</button>
        </form>
      </article>`);
    }
    draw(`<header>ONLINE · @${esc(data.username)}<h2>${money(data.balance)}</h2>Game money only. Separate from your solo save.</header>
      ${message?'<strong>'+esc(message)+'</strong>':''}
      <form data-do="review"><label>Player username<input name="username" placeholder="@username" autocapitalize="none" required maxlength="21"></label>
      <label>Amount in game naira<input name="amount" inputmode="numeric" placeholder="500" required maxlength="7"></label><button>Check recipient</button></form>
      <article><strong>Recent transfers</strong>${data.history.map(t=>`<p>${t.amount<0?'Sent to':'Received from'} @${esc(t.username)} · ${money(Math.abs(t.amount))}<br><small>${esc(new Date(t.sent_at).toLocaleString('en-NG'))}</small></p>`).join('') || '<p>No transfers yet.</p>'}<button data-do="refresh">Refresh balance</button></article>`);
  }
  async function run(op,fields) {
    if (closed || busy) return;
    busy=true;
    root.querySelectorAll('button,input').forEach(el=>el.disabled=true);
    const notice=root.querySelector('[role=status]');
    if (notice) notice.textContent='Please wait…';
    try {
      if (op==='finish') return finish();
      if (op==='tour') return showTour(0);
      if (op==='next' && step<tour.length-1) return showTour(step+1);
      if (op==='back' && step>0) return showTour(step-1);
      if (op==='logout' || op==='reset') {
        const token=session?.token;
        session=email=null;
        if (token || (!google && !teamEmail)) loadOptions(); else auth();
        if (token) void request('/auth/v1/logout?scope=local',{},token).catch(()=>{});
        return;
      }
      if (op==='google' && google && !session) {
        const target=await googleLoginUrl(url,location.origin,localStorage);
        if (closed) return;
        beforeRedirect();
        location.assign(target);
        return;
      }
      if (op==='email') {
        const address=fields.get('email').trim();
        const {verifier,challenge}=await linkProof();
        const pending=JSON.stringify({verifier,time:Date.now()});
        if (typeof window !== 'undefined') localStorage.setItem(proofKey,pending);
        await request('/auth/v1/otp',{email:address,create_user:true,code_challenge:challenge,code_challenge_method:'s256'});
        if (!closed) { email=address; auth(); }
        return;
      }
      if (op==='verify') {
        const result=await request('/auth/v1/verify',{email,token:fields.get('code').trim(),type:'email'});
        if (closed) return;
        signIn(result);
      }
      if (op==='register') {
        const data=await rpc('register',{username:recipient(fields.get('username'))});
        if (!closed) home(data,'',true);
        return;
      }
      if (op==='review') {
        const username=recipient(fields.get('username')),quantity=amount(fields.get('amount'),snapshot.balance);
        if (username===snapshot.username) throw Error(errors.same_player);
        const player=await rpc('lookup',{username});
        if (player.username!==username) throw Error('Recipient changed. Please recheck.');
        review={username,quantity,ticket:crypto.randomUUID()};
        return confirmView();
      }
      if (op==='cancel') {
        review=null;
        return home(snapshot);
      }
      if (op==='send' && review) {
        const id=pendingKey();
        sessionStorage.setItem(id,JSON.stringify(review));
        const result=await rpc('send',review);
        if (!result?.history) throw Error('No receipt returned.');
        sessionStorage.removeItem(id);
        if (!closed) home(result,'Sent '+money(review.quantity)+' to @'+review.username+'.');
        review=null;
        return;
      }
      const data=await rpc('view');
      if (!closed) home(data);
    } catch(e) {
      if (closed) return;
      if (e.expired) { session=null; loadOptions(); }
      else if (op==='send' && !e.rejected) confirmView(true);
      else if (op==='send') { sessionStorage.removeItem(pendingKey()); home(snapshot); }
      else if (op==='refresh' || (op==='verify' && session)) draw('<button data-do="refresh">Try again</button>');
      root.querySelector('[role=status]').textContent=e.message;
    } finally {
      busy=false;
      root.querySelectorAll('button,input').forEach(el=>el.disabled=false);
    }
  }
  root.onsubmit=e=>{e.preventDefault();return run(e.target.dataset.do,new FormData(e.target));};
  root.onclick=e=>{
    const button=e.target.closest('button[data-do],button[data-amount]');
    if (!button || closed || busy) return;
    if (quick && button.dataset.amount) {
      root.querySelector('input[name=amount]').value=button.dataset.amount;
      return;
    }
    return run(button.dataset.do);
  };
  function loadOptions() {
    google=false;
    teamEmail=!walletReady;
    auth();
    if (walletReady && (!defaults || location.origin==='https://uniabuja-life.vercel.app')) {
      const status=root.querySelector('[role=status]');
      status.textContent='Checking sign-in options…';
      fetch(url+'/auth/v1/settings',{headers:{apikey:key},signal:AbortSignal.timeout(10000)})
        .then(async res=>{
          if (!res.ok) throw Error();
          const {external}=await res.json();
          if (closed || session) return;
          google=external?.google===true;
          teamEmail=external?.email===true;
          if (busy) return;
          if (!google && !teamEmail) throw Error();
          if (!email) auth();
          else status.textContent='';
        }).catch(()=>{ if (!closed && !busy) status.textContent='Sign-in unavailable. Reopen to retry or keep playing solo.'; });
    }
  }
  if (session) { draw('<p>Loading your profile…</p>'); run('refresh'); }
  else loadOptions();
  return ()=>{closed=true;root.onclick=root.onsubmit=null;};
}

// Do not start a second play session or overwrite the local character on link return.
export function connectIntro(accountButton,dialog,esc) {
  if (!walletReady) return;
  accountButton.hidden=false;
  let dispose;
  const open = () => {
    dispose?.();
    if (!dialog.open) dialog.showModal();
    const resume=document.getElementById('continue');
    const canResume=resume && !resume.classList.contains('hidden');
    dispose=mountWallet(dialog,esc,post,undefined,{
      finishLabel:canResume?'Return to start screen':'Set up my student',
      finish:()=>{
        dialog.close();
        const target=canResume?resume:document.getElementById('intro-form');
        target.scrollIntoView({block:'start'});
        if (canResume) resume.focus();
      }
    });
  };
  accountButton.onclick=open;
  dialog.onclose=()=>{dispose?.(); accountButton.textContent=session?'My online account':'Sign in or create account';};
  const current=new URL(location.href);
  const callback=readCallback(current);
  if (!callback) return;
  const {code,failed}=callback;
  history.replaceState(null,'',current);
  dialog.showModal();
  const box=dialog.querySelector('.pay-players');
  box.textContent='Verifying your account…';
  const retry=()=>{
    box.innerHTML='<p>Sign-in was cancelled or could not be completed. Try again in the same browser.</p><button>Return to sign-in</button>';
    box.querySelector('button').onclick=open;
  };
  if (failed) return retry();
  completeLink(code).then(()=>{ if(dialog.open) open(); else accountButton.textContent='My online account'; }).catch(retry);
}
