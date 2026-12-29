// Supabase stores messages. Railway pushes the committed text straight to the recipient.
// A missing migration keeps the previous live-only path. Never resend via a second
// transport after a timeout, since the first request may already have committed.
export function mailbox({call, player, inbox, prefs, apply, received, notify, legacy}) {
  let active, pending=false, dirty=false, unavailable=false, cursor=null, owner;
  function sync(settings=false) {
    const id=player();
    if (!id || unavailable) return Promise.resolve();
    dirty ||= settings;
    if (active) { pending=true; return active; }
    if (owner!==id) { owner=id; cursor=null; }
    active=(async()=>{
      do {
        pending=false;
        const updating=dirty;
        dirty=false;
        let data;
        try {
          data=await call({operation:updating?'settings':'sync',after_id:cursor,...prefs()});
        } catch(e) {
          dirty ||= updating;
          unavailable=!!e.missing;
          return;
        }
        if (id!==player()) return;
        const changedUser=inbox.name!==data.name;
        inbox.use(data.name);
        if (!dirty) apply(data);
        const newLines=[];
        for (const row of data.lines) {
          cursor=row.id;
          if (prefs().blocked_names.includes(row.who)) continue;
          if (inbox.merge(row) && !row.mine) newLines.push(row);
        }
        if (changedUser || data.lines.length) received(newLines);
        pending ||= data.lines.length===120;
      } while (pending && player()===id);
    })().finally(()=>{active=null;});
    return active;
  }
  async function send(to,text,ticket,reply=null) {
    const id=player();
    if (!id) return 'lost';
    if (!inbox.name) await sync();
    if (player()!==id) return 'lost';
    if (unavailable) return legacy(to,text);
    const params={operation:'send',username:to,message_text:text,request_id:ticket,...(reply?{reply_to:reply}:{})};
    for(let attempt=0;attempt<2;attempt++){
      try {
        const row=await call(params);
        if (id!==player()) return 'lost';
        if (row.why==='legacy') return legacy(to,text);
        if (row.why) return row.why;
        inbox.merge(row);
        try { notify(to,row); } catch { /* Saved already. Polling also checks for new mail. */ }
        return '';
      } catch(e) {
        // Before the database knows about replies, the words still go, without the quote.
        if (e.missing && params.reply_to) { delete params.reply_to; attempt--; continue; }
        if (e.missing) return legacy(to,text);
        if (e.status || id!==player()) return 'lost';
      }
    }
    return 'uncertain';
  }
  return {sync,send};
}
