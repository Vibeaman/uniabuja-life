import { campusTour } from './campus-tour.js';
import { LIVE } from './move-home.js';
import { dropPhone } from './push.js';
import { EMAIL_ERRORS, checkCode, cleanCode, cleanEmail, createAccount, dropStep, emailOpen, emailView, goodPassword, keepStep, passwordLogin, savedStep, sendCode, setPassword } from './email-login.js';
// Online game currency is independent of the editable single-player save.
// Client publishable key only. Set both Vite overrides to use an isolated project.
const env = import.meta.env || {};
const defaults = env.PROD && !env.VITE_SUPABASE_URL && !env.VITE_SUPABASE_PUBLISHABLE_KEY;
const url = defaults ? 'https://ydnmxtbbgbhoplbvpadv.supabase.co' : env.VITE_SUPABASE_URL?.replace(/\/$/,'');
const key = defaults ? 'sb_publishable_6uC4U6I1KaoAnw8T34D5dQ_JV0UteTI' : env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const walletReady = Boolean(url?.startsWith('https://') && key?.startsWith('sb_publishable_'));
// New students need an account wherever sign-in can work. Preview links and local builds without
// a test project cannot return from Google, so they skip straight to the student.
export const accountRequired = () => walletReady && (!defaults || LIVE.includes(location.origin));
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
  verified_account_required:'Sign in to continue.',
  not_admin:'Enter your code again.', invalid_gift:'Check the amount.', too_late:'They have already collected it.', not_ranked:'They are not on Campus Ballers yet.'
};
let session;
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
// On the live game Google returns straight to our own address, so its screen names the game and not the
// database host. The client ID is public. The nonce ties the reply to this browser: Google signs its
// hash, and Supabase checks the original.
const GOOGLE_CLIENT='615050058028-0slb28maai4e44e5v31o74vhslf84nr0.apps.googleusercontent.com';
export async function directLoginUrl(origin,storage) {
  const {verifier:nonce}=await linkProof(), {verifier:state}=await linkProof();
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(nonce)));
  const target=new URL('https://accounts.google.com/o/oauth2/v2/auth');
  target.search=new URLSearchParams({client_id:GOOGLE_CLIENT,redirect_uri:origin+'/',response_type:'id_token',scope:'openid email',
    nonce:Array.from(digest,b=>b.toString(16).padStart(2,'0')).join(''),state,prompt:'select_account'});
  storage.setItem(proofKey,JSON.stringify({nonce,state,time:Date.now()}));
  return target.href;
}
export function readCallback(current) {
  const params=current.searchParams, fragment=new URLSearchParams(current.hash.slice(1));
  const code=params.get('code'), idToken=fragment.get('id_token');
  const failed=['error','error_code','error_description'].some(k=>params.has(k)||fragment.has(k));
  if (!code && !idToken && !failed) return null;
  for (const name of ['code','error','error_code','error_description']) params.delete(name);
  current.hash='';
  return idToken ? {idToken,state:fragment.get('state'),failed} : {code,failed};
}
// Stay signed in across reloads. Only the renewal token is kept in this browser, never in the
// game save; the short-lived access token stays in memory. Signing out removes it.
const sessionKey='uniabuja:session';
function store() { try { return globalThis.localStorage || null; } catch { return null; } }
function remembered() {
  try {
    const kept=JSON.parse(store()?.getItem(sessionKey)||'null');
    return kept?.refresh && kept.id ? kept : null;
  } catch { return null; }
}
function forget() { try { store()?.removeItem(sessionKey); } catch { /* storage blocked */ } }
// Ends the session here first, so it works offline too, then tells the server to drop the renewal token.
export async function signOut(request=post) {
  const kept=remembered(), token=session?.token;
  session=null; forget();
  const quiet=dropPhone(); // notifications for them stop on this phone
  try {
    const live=token || (kept && (await request('/auth/v1/token?grant_type=refresh_token',{refresh_token:kept.refresh})).access_token);
    if (live) await request('/auth/v1/logout?scope=local',{},live);
  } catch { /* already signed out on this device */ }
  await quiet;
}
export const signedIn = () => Boolean(session || remembered());
export const accountId = () => session?.id || remembered()?.id || null;
// Call a database function as the signed-in player, renewing the session when it is due.
export async function accountCall(name,params,{leaving=false}={}) {
  const due=!session || session.expires-Date.now()<60000;
  if (due && leaving) throw Error('No time to renew'); // the page is closing
  if (due) await renew(post);
  const once=()=>post('/rest/v1/rpc/'+name,params,session.token,leaving);
  try { return await once(); }
  catch(e) {
    // The database has not been given this function yet.
    if (e.status===404) throw Object.assign(e,{missing:true});
    if (!e.expired || leaving) throw e;
    await renew(post);
    return once();
  }
}
// A database function that does not need a player to be signed in.
export const openCall = (name,params) => post('/rest/v1/rpc/'+name,params);
// A current sign-in token, for the campus server to check who is joining.
export async function accountToken() {
  if (!signedIn()) return null;
  if (!session || session.expires-Date.now()<60000) await renew(post);
  return session.token;
}
let renewing;
// Swap the renewal token for a fresh session. A lost connection keeps the player signed in to
// retry; a token the server refuses signs them out.
function renew(request) {
  renewing ||= (async()=>{
    const ended=()=>{ session=null; return Object.assign(Error('Session expired. Sign in again.'),{expired:true}); };
    for (;;) {
      const kept=remembered();
      // Another tab signed out, or signed in as someone else.
      if (!kept || (session && kept.id!==session.id)) throw ended();
      let result;
      try { result=await request('/auth/v1/token?grant_type=refresh_token',{refresh_token:kept.refresh}); }
      catch(e) {
        if (![400,401,403].includes(e.status)) throw e;
        // Each token works once. If another tab has just renewed, use the one it saved.
        const now=remembered();
        if (now && now.refresh!==kept.refresh) continue;
        forget();
        throw ended();
      }
      if (remembered()?.id!==kept.id) throw ended();
      signIn(result);
      return;
    }
  })().finally(()=>{ renewing=null; });
  return renewing;
}
function signIn(result) {
  session={token:result.access_token,id:result.user.id,
    expires:result.expires_in ? Date.now()+result.expires_in*1000 : Infinity};
  if (result.refresh_token) {
    try { store()?.setItem(sessionKey,JSON.stringify({id:session.id,refresh:result.refresh_token})); } catch { /* storage blocked: this visit only */ }
  }
  if (typeof window !== 'undefined') localStorage.removeItem(proofKey);
}
export async function completeDirect({idToken,state},storage=localStorage,request=post) {
  const pending=JSON.parse(storage.getItem(proofKey)||'null');
  storage.removeItem(proofKey); // one use
  if (!pending?.nonce || !state || state!==pending.state || Date.now()-pending.time>3600000) throw Error('Sign-in took too long or started in another browser. Try again.');
  signIn(await request('/auth/v1/token?grant_type=id_token',{provider:'google',id_token:idToken,nonce:pending.nonce}));
}
export async function completeLink(code,storage=localStorage,request=post) {
  const pending=JSON.parse(storage.getItem(proofKey)||'null');
  if (!pending || Date.now()-pending.time>3600000) throw Error('Sign-in took too long or started in another browser. Try again.');
  const result=await request('/auth/v1/token?grant_type=pkce',{auth_code:code,code_verifier:pending.verifier});
  signIn(result);
  storage.removeItem(proofKey);
}

async function post(path,data,token,leaving=false) {
  const headers = {apikey:key,'Content-Type':'application/json'};
  if (token) headers.Authorization='Bearer '+token;
  const res = await fetch(url+path,{method:path==='/auth/v1/user'?'PUT':'POST',headers,body:JSON.stringify(data),signal:AbortSignal.timeout(15000),keepalive:leaving && JSON.stringify(data).length<60000});
  const body = await res.json().catch(()=>null);
  if (!res.ok) {
    const reason = String(body?.error_code || body?.code || '');
    const error = Error((Object.hasOwn(errors,body?.message) && errors[body.message]) || (path.startsWith('/auth/') && Object.hasOwn(EMAIL_ERRORS,reason) && EMAIL_ERRORS[reason]) || (res.status===429 ? 'Too many attempts. Try again later.' :
      res.status===401 ? 'Session expired. Sign in again.' : 'Could not complete this request. Check your connection and try again.'));
    error.status = res.status; error.reason = reason;
    error.expired = token && res.status===401;
    error.rejected = Object.hasOwn(errors,body?.message);
    error.code = /^[a-z_]{3,40}$/.test(body?.message) ? body.message : '';
    throw error;
  }
  return body;
}
export function walletEntry(account=false) {
  if (account && walletReady) return `<button class="ph-row ph-btn" data-app="account"><span>${signedIn()?'My online account':'Sign in or create account'}<small>Player profile · Campus tour</small></span><b>›</b></button>`;
  return walletReady ? '<button class="ph-row ph-btn" data-app="money"><span>Send game money<small>Online wallet · @username</small></span><b>›</b></button>' : '';
}
export function mountWallet(screen,esc,request=post,beforeRedirect=()=>{}, {opay=false,quick=false,signup=false,finish=()=>{},finishLabel="Back to campus",leave=null,reopen=false}={}) {
  let google=false, email=false, mail=null, typed=null, fresh=null;
  const root=screen.querySelector('.pay-players');
  let closed=false, busy=false, snapshot, review, tour;
  const rpc = async (operation,params={})=>{
    const call=()=>request('/rest/v1/rpc/campus_wallet_v1',{operation,...params},session.token);
    if (!session || session.expires-Date.now()<60000) await renew(request);
    try { return await call(); }
    catch(e) {
      // The server refused the token before doing anything, so asking again is safe.
      if (!e.expired || !remembered()) throw e;
      await renew(request);
      return call();
    }
  };
  const pendingKey = ()=> 'uniabuja:pending:'+session.id;
  function draw(html) {
    if (closed) return;
    root.innerHTML = html + '<p role="status"></p>' + (session && !tour && (!quick || !snapshot?.username) ? '<button type="button" data-do="logout">Sign out</button>' : '');
    screen.scrollTop=0;
    if (tour) root.querySelector('.campus-tour button')?.focus?.({preventScroll:true});
  }
  function auth() {
    if (walletReady && defaults && !LIVE.includes(location.origin)) {
      return draw('<article><strong>Player accounts</strong><p>Use the live game for sign-in. Preview links cannot return to this browser address.</p></article>');
    }
    if (mail) return draw(emailView(mail,esc));
    draw(`<article class="campus-welcome"><span>${signup?'STEP 1 OF 6':'🎓 UNIABUJA LIFE'}</span><strong>${signup?'First, save your game':'Sign in to your game'}</strong>
      <p>${email?'Use Google or your email':'Use a Google account'} to keep your student safe and play on any phone.${signup?' Next, you’ll create your student.':''}</p>
      <p><b>UniAbuja Life is a game by Vibeaman, not the university.</b> We never ask for your student portal login, matric number${email?' or bank details':', bank details or any password'}. <a href="/privacy.html" target="_blank" rel="noopener">Privacy</a></p>
      ${quick?'<small>Signing in leaves this chat. Copy your room invite first so you can rejoin.</small>':''}
      ${google ? '<button type="button" data-do="google">Continue with Google</button>' : ''}
      ${email ? '<button type="button" class="quiet" data-do="mail-up">Create an account with email</button><button type="button" class="quiet" data-do="mail-in">Sign in with email</button>' : ''}
      </article>`);
  }
  function confirmView(retry=false) {
    draw(`<article><strong>${retry?'Check interrupted transfer':'Confirm transfer'}</strong><p>From @${esc(snapshot.username)} to @${esc(review.username)}</p>
      <h2>${money(review.quantity)}</h2><p>Game money only · No fee · Final once sent.</p>
      ${retry ? '<p>The last request may have gone through. Retry with the same receipt to avoid paying twice.</p>' : '<p>Remaining balance · '+money(snapshot.balance-review.quantity)+'</p>'}
      <button data-do="send">${retry?'Retry same transfer':'Send '+money(review.quantity)}</button>
      ${retry?'<button data-do="refresh">Check receipt</button>':'<button data-do="cancel">Cancel</button>'}</article>`);
  }
  function showTour() {
    tour=campusTour(esc(snapshot.username),esc(finishLabel));
    draw(tour.view());
  }
  function home(data,message='',registered=false) {
    snapshot=data;
    if (!data.username) return draw('<article class="campus-welcome"><span>'+(signup?'STEP 1 OF 6':'🎓 PLAYER PROFILE')+'</span><strong>Choose your username</strong><p>This is your permanent public name. You can give your student a different name.</p><form data-do="register"><label>Username<input name="username" placeholder="@yourname" autocapitalize="none" autocomplete="username" spellcheck="false" required maxlength="21"></label><small>Start with a letter. Use 3–20 letters, numbers or underscores.</small><button>Create my account</button></form></article>');
    if (signup) return finish();
    if (registered) return showTour();
    if (!opay && !quick) return draw(`<article class="campus-welcome"><span>🎓 UNIABUJA LIFE</span><strong>Welcome back, @${esc(data.username)}!</strong><p>Your student is saved to your account.</p><button data-do="finish">${esc(finishLabel)}</button><button class="quiet" data-do="tour">Take the campus tour</button></article>`);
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
  const step=(name,more={})=>{ mail={signup,...mail,step:name,...more}; auth(); };
  function waitForCode(address,type) { step('code',{address,type}); keepStep(mail); }
  // Signed in with email. The start screen carries on; anywhere else the game reopens, as it does after Google.
  function entered(result) {
    typed=fresh=mail=null; dropStep(); signIn(result);
    if (reopen) { beforeRedirect(); location.assign(location.origin+'/?signed=1'); return; }
    return rpc('view').then(data=>{ if (!closed) home(data); });
  }
  async function mailStep(op,fields) {
    if (op==='mail-back') { typed=fresh=mail=null; dropStep(); return auth(); }
    if (op==='mail-up' || op==='mail-in' || op==='mail-forgot') { dropStep(); return step({'mail-up':'up','mail-in':'in','mail-forgot':'forgot'}[op]); }
    if (op==='mail-create') {
      const address=cleanEmail(fields.get('email')), password=goodPassword(fields.get('password'),address);
      if (await createAccount(request,address,password)==='exists') {
        step('in',{address});
        throw Error('This email already has an account. Sign in, or use Google if you joined that way.');
      }
      typed=password; return waitForCode(address,'signup');
    }
    if (op==='mail-login') {
      const address=cleanEmail(fields.get('email')), password=String(fields.get('password')||'');
      const result=await passwordLogin(request,address,password);
      if (closed) return;
      if (result==='code') { typed=password; return waitForCode(address,'signup'); }
      return entered(result);
    }
    if (op==='mail-reset') { const address=cleanEmail(fields.get('email')); await sendCode(request,address,'recovery'); typed=null; return waitForCode(address,'recovery'); }
    if (op==='mail-resend') { await sendCode(request,mail.address,mail.type); keepStep(mail); auth(); root.querySelector('[role=status]').textContent='A new code is on its way. Use the newest one.'; return; }
    if (op==='mail-code') {
      fresh=await checkCode(request,mail.address,cleanCode(fields.get('code')),mail.type); dropStep();
      if (closed) return;
      if (typed) try { await setPassword(request,fresh,typed); return await entered(fresh); } catch(e) { if (!fresh) throw e; }
      return step('new');
    }
    if (op==='mail-password' && fresh) { await setPassword(request,fresh,goodPassword(fields.get('password'),mail.address)); return entered(fresh); }
  }
  async function run(op,fields) {
    if (closed || busy) return;
    busy=true;
    root.querySelectorAll('button,input').forEach(el=>el.disabled=true);
    const notice=root.querySelector('[role=status]');
    if (notice) notice.textContent='Please wait…';
    try {
      if (op==='finish') return finish();
      if (op==='tour') return showTour();
      if (tour && op!=='logout') return draw(tour.choose(op));
      // In the game, signing out always ends on the start screen.
      if (op==='logout' && leave) return leave();
      if (op==='logout') {
        const token=session?.token;
        tour=null;
        session=null;
        forget();
        if (token || !google) loadOptions(); else auth();
        if (token) void request('/auth/v1/logout?scope=local',{},token).catch(()=>{});
        return;
      }
      if (op==='google' && google && !session) {
        const target=await (defaults ? directLoginUrl(location.origin,localStorage) : googleLoginUrl(url,location.origin,localStorage));
        if (closed) return;
        beforeRedirect();
        location.assign(target);
        return;
      }
      if (op.startsWith('mail-')) return await mailStep(op,fields);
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
      if (e.expired) { session=mail=null; loadOptions(); }
      else if (op==='send' && !e.rejected) confirmView(true);
      else if (op==='send') { sessionStorage.removeItem(pendingKey()); home(snapshot); }
      else if (op==='refresh' || (op.startsWith('mail-') && session)) draw('<button data-do="refresh">Try again</button>'+(session?'':'<button data-do="logout">Sign out</button>'));
      root.querySelector('[role=status]').textContent=e.message;
    } finally {
      busy=false;
      root.querySelectorAll('button,input').forEach(el=>el.disabled=false);
    }
  }
  root.onsubmit=e=>{e.preventDefault();return run(e.target.dataset.do,new FormData(e.target));};
  root.onclick=e=>{
    const peek=e.target.closest('button[data-peek]');
    if (peek?.previousElementSibling) { const box=peek.previousElementSibling, show=box.type==='password'; box.type=show?'text':'password'; peek.textContent=show?'Hide':'Show'; peek.setAttribute('aria-label',(show?'Hide':'Show')+' password'); return; }
    const button=e.target.closest('button[data-do],button[data-amount]');
    if (!button || closed || busy) return;
    if (quick && button.dataset.amount) {
      root.querySelector('input[name=amount]').value=button.dataset.amount;
      return;
    }
    return run(button.dataset.do);
  };
  function loadOptions() {
    google=email=false;
    auth();
    if (walletReady && (!defaults || LIVE.includes(location.origin))) {
      const status=root.querySelector('[role=status]');
      status.textContent='Checking sign-in options…';
      fetch(url+'/auth/v1/settings',{headers:{apikey:key},signal:AbortSignal.timeout(10000)})
        .then(async res=>{
          if (!res.ok) throw Error();
          const {external,mailer_autoconfirm:confirms}=await res.json(); // email accounts only while addresses must be confirmed
          if (closed || session) return;
          google=external?.google===true;
          email=external?.email===true && confirms===false && emailOpen();
          if (email && !mail) mail=savedStep();
          if (busy) return;
          if (!google && !email) throw Error();
          auth();
        }).catch(()=>{ if (!closed && !busy) status.textContent='Sign-in unavailable. Reopen to retry or keep playing solo.'; });
    }
  }
  if (signedIn()) { draw('<p>Loading your profile…</p>'); run('refresh'); }
  else loadOptions();
  return ()=>{closed=true;root.onclick=root.onsubmit=null;};
}

// Do not start a second play session or overwrite the local character on link return.
// `createStudent` opens the student steps. Returns the way in for new players: account first.
const signupKey='uniabuja:signup';
// `restore` looks for a student already in the account; it answers true when it brings one in.
export function connectIntro(accountButton,dialog,esc,createStudent,changed=()=>{},restore=async()=>false) {
  if (!accountRequired()) return createStudent;
  accountButton.hidden=false;
  const out=Object.assign(document.createElement('button'),{type:'button',id:'intro-signout',className:'intro-quiet',textContent:'Sign out'});
  accountButton.after(out);
  out.onclick=async()=>{ out.disabled=true; await signOut(); out.disabled=false; label(); accountButton.focus(); };
  const label=()=>{ accountButton.textContent=signedIn()?'My online account':'Sign in'; out.hidden=!signedIn(); changed(signedIn()); };
  label();
  let dispose;
  const resume=()=>{ const b=document.getElementById('continue'); return b && !b.classList.contains('hidden') ? b : null; };
  const open = signup => {
    dispose?.();
    if (!dialog.open) dialog.showModal();
    dispose=mountWallet(dialog,esc,post,()=>{
      // Come back from Google to the same place.
      if (signup) sessionStorage.setItem(signupKey,'1'); else sessionStorage.removeItem(signupKey);
    },{
      signup,
      leave:()=>{ void signOut(); dialog.close(); accountButton.focus(); },
      finishLabel:resume()?'Return to start screen':'Create my student',
      finish:async()=>{
        const box=dialog.querySelector('.pay-players');
        box.innerHTML='<p role="status">Looking for your student…</p>';
        if (await restore()) return;
        dialog.close();
        if (signup || !resume()) return createStudent();
        resume().focus();
      }
    });
  };
  // Without a saved student there is only one thing to do next, so signing in leads straight there.
  accountButton.onclick=()=>open(!signedIn() && !resume());
  dialog.onclose=()=>{ dispose?.(); label(); };
  const current=new URL(location.href);
  const callback=readCallback(current);
  if (callback) {
    const {code,failed}=callback;
    const signup=sessionStorage.getItem(signupKey)==='1' || !resume();
    sessionStorage.removeItem(signupKey);
    history.replaceState(null,'',current);
    dialog.showModal();
    const box=dialog.querySelector('.pay-players');
    box.textContent='Verifying your account…';
    const retry=()=>{
      box.innerHTML='<p>Sign-in was cancelled or could not be completed. Try again in the same browser.</p><button>Return to sign-in</button>';
      box.querySelector('button').onclick=()=>open(signup);
    };
    if (failed) retry();
    else (callback.idToken ? completeDirect(callback) : completeLink(code)).then(()=>{ if (dialog.open) open(signup); else label(); }).catch(retry);
  }
  // Back from Google's place in the phone, or from reading the code in a mail app that made this page reload.
  else if (current.searchParams.has('signed')) { current.searchParams.delete('signed'); history.replaceState(null,'',current); if (signedIn()) open(false); }
  else if (!signedIn() && emailOpen() && savedStep()) open(savedStep().signup);
  return ()=>open(true);
}
