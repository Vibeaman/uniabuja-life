# Notes for the online multiplayer version

The campus simulation runs in each browser and saves to `localStorage`. Player chat has its own server endpoint. It never accepts game saves, grade changes or payments.

## Real players on campus

`server/campus` is a small WebSocket server. Signed-in players with a username see each other outdoors, with their clothes, steps and keke rides. Common areas and town streets show nearby players on the same floor. Bedrooms, washrooms, changing areas and the separate lecture scene hide the avatar and its coordinates. `src/campus-live.js` is the game's side.

- It holds usernames, clothes and positions in memory only. Supabase confirms each sign-in. It also relays live chat text after the database confirms a send. The recipient merges the live copy with account history using the sender and message ticket. Saves, money and email addresses stay off the presence server.
- With no server, no connection or no sign-in, the game is single-player as before. It reconnects by itself.
- Players can hide themselves under ••• → Players.
- Everyone must be on one copy of the server, so keep a single replica.

Host it (Railway or any Node host): root directory `server/campus`, start `npm start`, watch path `/server/campus/**` (so game updates do not disconnect players), healthcheck `/health`. The live one is the Railway project `uniabuja-life-server` in Amsterdam. It uses the live Supabase project unless `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` (the public one, never the secret key) say otherwise. The game's address for it is `CAMPUS_SERVER` in `src/campus-live.js`; `VITE_CAMPUS_URL` overrides it. `ORIGINS` can list other allowed game addresses, separated by commas. `/health` shows that it is up.

Try it locally: `SUPABASE_URL=… SUPABASE_PUBLISHABLE_KEY=… ORIGINS=http://localhost:5173 npm run campus`, then `VITE_CAMPUS_URL=ws://localhost:8788 npm run dev`.

## Meeting real players

Tap a player (or walk up to one) to wave, say a set phrase, message, send cash, block or report. Phone → Players holds the chats.

- Waves and phrases are shown to everyone near. Only set phrases are public; typed messages go to one person.
- Apply `supabase/migrations/202612280002_messages.sql` after the wallet migrations. Check `supabase/tests/messages.sql` on staging with three unused verified users. It rolls back its test data.
- Deploy the Railway server and the client with the updated privacy notice. Both players must have opened the upgraded game with their usernames for offline mail. Earlier versions and missing migrations use live-only chat. Previous browser conversations stay local.
- Supabase returns the latest 120 messages across conversations on a new device and subsequent pages in order. Each device caches up to 60 lines per chat for 40 contacts. Unread counts are per device. Mail older than 30 days is excluded and pruned in batches on sends.
- To check the rollout, have two test users join the same library floor, wave, take the stairs and return. Close one game, send a message, then sign into the recipient on another device. Confirm it arrives once. Test block and unblock before trying a second message.
- Blocking is enforced by the server: neither sees or can message the other, and the blocked player is not told. The mailbox allows eight messages per ten seconds and ten distinct recipients per ten minutes.
- Cash uses `campus_send_v1` (₦100 to ₦50,000 each, ₦100,000 a day) and arrives as a gift to collect. Apply `supabase/migrations/202612270004_players.sql` after the rich list.
- Reports: `select * from campus_reports.latest;` in the SQL editor. Look at it often.

## What is already multiplayer-friendly

- **All game state is plain JSON** (`state` in the save). Nothing in it holds functions, 3D objects or DOM nodes, so a server can store one record per player.
- **Game rules are pure functions** with no DOM or 3D: `src/game.js`, `src/economy.js`, `src/career.js`, `src/social.js`, `src/life.js`, `src/talk.js`. They run in Node (see `test/`), so the same code can run on a server to check what a player is allowed to do.
- **Randomness is injectable.** Functions such as `economyDay`, `workShift`, `businessPayout`, `askOut` and `resolveElection` take an `rng` argument, so a server can use its own seeded random numbers and clients cannot cheat by rerolling.
- **The NEPA power schedule is deterministic per day** (`powerOn`), so every player sees the same power cuts.

## What needs to change

| System | Today | Online |
| --- | --- | --- |
| Clock | Each player has their own clock and day | One shared campus clock, or per-player clocks with shared calendar events (tests, elections, departmental dinner) |
| Money, fees, NELFUND, jobs, businesses | Changed in the browser | Changed only by the server (`perform` and the `*Day` ticks run there) |
| Friends (`state.rel`) | Keyed by NPC name | Keyed by player id for real players; NPCs keep names |
| Gestures | Animate you and an NPC | Broadcast to players in the same room so both see it |
| SUG elections | You against a computer score | Real candidates and real votes; keep the same office list, fees and CGPA rules |
| Businesses | Your own payout | Could compete for customers in the same hostel |
| Chat | Direct messages between accounts, with block and report | Moderated channels |

## Suggested order

1. Accounts and cloud saves. Done.
2. Shared presence: seeing others on campus. Built. Drawing them inside buildings comes later.
3. Server-side actions and daily ticks (anti-cheat for money).
4. Real friendships, gestures and dating between players.
5. Real SUG elections with player candidates and votes.
6. Moderated chat.

Keep features that involve real money or gambling out of the game.
