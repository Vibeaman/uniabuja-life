# Notes for the online multiplayer version

The campus simulation runs in each browser and saves to `localStorage`. Player chat has its own server endpoint. It never accepts game saves, grade changes or payments.

## Real players on campus

`server/campus` is a small WebSocket server. Signed-in players with a username see each other outdoors, with their clothes, steps and keke rides. In a building or off campus they are told who else is there. `src/campus-live.js` is the game's side.

- It holds usernames, clothes and positions in memory only. Supabase confirms each sign-in. Saves, money, emails and messages never pass through it.
- With no server, no connection or no sign-in, the game is single-player as before. It reconnects by itself.
- Players can hide themselves under ••• → Players.
- Everyone must be on one copy of the server, so keep a single replica.

Host it (Railway or any Node host): root directory `server/campus`, start `npm start`, watch path `/server/campus/**` (so game updates do not disconnect players), healthcheck `/health`. The live one is the Railway project `uniabuja-life-server` in Amsterdam. It uses the live Supabase project unless `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` (the public one, never the secret key) say otherwise. The game's address for it is `CAMPUS_SERVER` in `src/campus-live.js`; `VITE_CAMPUS_URL` overrides it. `ORIGINS` can list other allowed game addresses, separated by commas. `/health` shows that it is up.

Try it locally: `SUPABASE_URL=… SUPABASE_PUBLISHABLE_KEY=… ORIGINS=http://localhost:5173 npm run campus`, then `VITE_CAMPUS_URL=ws://localhost:8788 npm run dev`.

## Invite-only player chat

Open **Phone → Chats → Players** or **Online → Player chat**. Start a room and copy its code to a trusted friend. The other player joins with that code. Check for two active guests and send a message in each direction. For a local test, run `npm run dev` and open two tabs on the same development server. The development store resets on restart.

The Vercel function in `api/chat.js` requires a shared Redis REST database supporting pipelines. Connect an Upstash Redis integration or set server-only `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` for the deployment. The equivalent `KV_REST_API_URL` and `KV_REST_API_TOKEN` pair also works. Use a separate database for preview, keep tokens out of client variables and redeploy. Without storage the API returns 503. The browser never displays a local echo as a delivered message.

- Rooms last 24 hours from creation. Anyone with the code can read the latest 50 messages, including history before they joined. Access is by invitation, with no public directory. Leaving or muting does not revoke an invite.
- Each tab generates a temporary guest secret. The server assigns a different display tag per room. These are guest labels without verified identity. Reloading the page loses the current room and guest secret. Rejoin using the code.
- While the chat is open, the client checks for messages every 4.5 seconds. Presence expires after 20 seconds without a request. Leaving the room clears local drafts. Mute hides that person for the current visit.
- The service handles plaintext messages up to 280 characters. Use HTTPS and keep personal information out of messages. The server rate-limits requests and expires room data. Before opening public channels, add account-based blocking, reporting, moderation and an abuse response process.
- Run `node --test test/player-chat.test.js` to exercise the HTTP handler, isolation and local character replies.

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
| Chat | Temporary invite rooms and local character replies | Verified accounts and moderated channels |

## Suggested order

1. Accounts and cloud saves. Done.
2. Shared presence: seeing others on campus. Built. Drawing them inside buildings comes later.
3. Server-side actions and daily ticks (anti-cheat for money).
4. Real friendships, gestures and dating between players.
5. Real SUG elections with player candidates and votes.
6. Moderated chat.

Keep features that involve real money or gambling out of the game.
