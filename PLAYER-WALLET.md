# Player transfers — online beta

Only virtual naira moves between verified Supabase accounts. Solo cash, savings, NPC names and temporary chat nicknames have no authority here. This first version gives each account ₦5,000 once and allows transfers up to ₦1,000,000. There is no cash-out, solo import, or automatic conversion into the local gameplay balance. Review starter credit and anti-abuse limits before public rollout. Use an invite-only test project with pre-created verified test accounts to prevent signup farming.

## Enable a preview

1. Apply `supabase/migrations/202612220001_player_wallet.sql` to a dedicated development Supabase project. Keep campus_wallet private. Expose only the public RPC through the Data API.
2. Enable email sign-in and set Site URL to the game origin. The default email link uses PKCE. Open it in the same browser within an hour. Custom SMTP is needed for non-team addresses. If template editing is available, include `{{ .Token }}` for manual code entry. Use test accounts you control. Players stay signed in after a reload: the access token stays in memory, and only the renewal token is kept in this browser's local storage (`uniabuja:session`) until they sign out.
3. Run `supabase/tests/player_wallet.sql` before registering usernames, using two verified test users without wallets. This transaction rolls back. Check access with signed-in clients as well.
4. The production build uses the Uniabujalife public URL and publishable key. For a separate test project set both Vercel preview variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (sb_publishable_ prefix). Never expose a secret key or service role. Redeploy. Local dev keeps these entries hidden unless configured. No user access tokens are persisted in the game save.
5. For a dedicated preview, set the test project Site URL to the preview origin. In two browser profiles, open Phone → OPay → Send game money. Claim separate usernames. Verify a ₦700 transfer leaves ₦4,300 and ₦5,700 after refreshing. Check both histories. Confirm a rejected or cancelled transfer leaves balances unchanged. Try two concurrent sends of ₦3,000 from the same ₦4,300 account. Only one should succeed.

A pending transfer request ID is kept in session storage for retries in the same tab. After closing the tab check recent activity before initiating a new transfer. Wallet history shows the last 20 transfers. Usernames are permanent and searchable by exact handle. Account deletion requires a ledger retention workflow because transfers reference both accounts.

## Blocked usernames

`supabase/migrations/202612270006_reserved_names.sql` stops players picking official-sounding names (admin, support, vibeaman and so on). They see "That username is taken." To take one yourself, first pick any normal username in the game, then run this in the SQL editor:

    select campus_wallet.give_name('your_username', 'vibeaman');

Block another name with `insert into campus_wallet.reserved values ('name');`.

## Google sign-in

Create a Google OAuth web client with the live game origin and the exact callback shown in Supabase Auth → Providers → Google (https://ydnmxtbbgbhoplbvpadv.supabase.co/auth/v1/callback for production). Enter the client ID and secret only in Supabase. Use basic identity scopes and add beta testers while the Google app is in testing. Allow the game root as the Supabase return URL. No game email sender is needed for Google sign-in.

Check the account dialog on mobile and desktop. With Google disabled it should offer only enabled alternatives. With Google enabled, try cancelling and retrying, then sign in twice with the same account to verify the same username and balance. From the phone, verify that Continue restores the local character after the redirect.

## Student saves

Apply `supabase/migrations/202612270001_student_save.sql` once. It adds the private schema `campus_save` and one function, `campus_save_v1`, that signed-in players can call for their own student only. Until it is applied the game plays as before and saves in the browser. `supabase/tests/student_save.sql` checks it and rolls back.

- The browser copy is written first. `src/cloud-save.js` sends it about once a minute when it changed, and when the page is hidden.
- Each save has a revision. A device can only replace the revision it last saw, so an old phone cannot overwrite newer progress. When two copies both moved on, the player chooses.
- An account keeps one student, plus one spare copy (from a day or more ago, or the previous student) in `spare_body` for support.
- Campus wallet balances are separate and are never read from a save. UniGram photos stay in the browser.

## Gifts of spending cash

Apply `supabase/migrations/202612270002_gifts.sql` once, after the player wallet. Then, in the SQL editor:

    select * from campus_gifts.give('username', 5000000, 'Well done!');

The player sees the gift within about a minute of playing, taps Collect, and the cash goes into their solo spending money. Each run gives a new gift, up to ₦50,000,000. Only the SQL editor can give one. Players can only see and collect their own, once, with one student. `supabase/tests/gifts.sql` checks this and rolls back.

## Campus Ballers (rich list)

Apply `supabase/migrations/202612270003_rich_list.sql` once, after gifts, then `202612270005_rich_list_refresh.sql`. The game sends each signed-in player's net worth (cash, savings, businesses, car) about every five minutes. Phone → Ballers shows the top 100, made again once an hour (`select campus_rich.refresh(true);` makes it now). Players can take themselves off, and drop off after 30 days away.

Solo money lives in the player's own save, so it can be edited. A total above ₦2,000,000 + ₦200,000 for each day since the account was made + collected gifts is held back. In the SQL editor:

    select * from campus_rich.board where not counts;     -- who is held back
    select campus_rich.allow('username');                  -- let them rank
    select campus_rich.allow('username', false);           -- keep them off

This stops silly totals, not careful cheating. Do not give real prizes from this list. `supabase/tests/rich_list.sql` checks the rules and rolls back.

## Google sign-in

On the live addresses the game uses `directLoginUrl`: Google returns an ID token straight to the game (`https://uniabujalife.xyz/`), and the game hands it to Supabase with a one-use nonce. Google's screen then names our own address. Test projects still go through Supabase.

The Google client "UniAbuja Life Web" must list `https://uniabujalife.xyz/` and `https://uniabuja-life.vercel.app/` (with the final slash) as authorised redirect URIs. Google shows the app's name and logo only after brand verification, which needs the start page to link to `privacy.html`. Its home page there is `about.html`: the start page draws the 3D campus, which freezes Google's checker because it has no graphics card.

## Admin page

`/admin` shows who is online, time played, every player's game info, gifts and reports, and gives money (₦1 to ₦1 trillion at a time). It opens with a code of 4 to 12 digits. The database checks the code and every request, so the page holds no secret.

Apply `supabase/migrations/202612280001_admin.sql` once, then choose the code in the SQL editor. Never write the code in this repository, which is public.

    select campus_admin.set_code('....');  -- also shuts the page on every device
    select campus_admin.unlock();          -- if wrong tries have locked it

Five wrong codes lock it for 15 minutes, and each wrong code after that doubles the wait, up to a day. A device that has opened it stays in for 30 days after its last visit, even while the code is locked, until Lock is pressed.

The game checks in once a minute through `campus_ping_v1` while it is on screen. Time is measured by the server. `campus_admin.log` keeps every gift and change made from the page.
