# Notes for the online multiplayer version

UniAbuja Life is single-player today: everything runs in the browser and saves to `localStorage`. These notes record how the student-life systems are built so they can move to a server later.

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
| Chat | None | Needs moderation and reporting; no chat with strangers without filters |

## Suggested order

1. Accounts and cloud saves (same JSON, stored on a server).
2. Shared presence: see other players walking on campus and in buildings.
3. Server-side actions and daily ticks (anti-cheat for money).
4. Real friendships, gestures and dating between players.
5. Real SUG elections with player candidates and votes.
6. Moderated chat.

Keep features that involve real money or gambling out of the game.
