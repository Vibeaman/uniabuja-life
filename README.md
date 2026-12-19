# UniAbuja Life

A 3D campus life game set at the University of Abuja, built with Three.js and Vite.

**Deploy to Vercel:** see [DEPLOYMENT.md](DEPLOYMENT.md). This is a static Vite site: build `npm run build`, output `dist`. **No account service, Supabase or environment variables are required to play.**

```bash
npm install
npm run dev   # http://localhost:5173
```

Controls: **tap/click a spot or building to walk there automatically**. Open **Map** (or press **M**, or tap the minimap) for the playable campus layout and destination list. Routes avoid buildings, trees, poles and vehicles; building taps target their entrance. Tap **Stop** or use WASD/arrows/joystick to cancel automatic walking. At an entrance, tap the prompt or press **E** to enter. Drag to orbit, scroll or use **＋/−** to zoom, and toggle **Aerial / Follow view**. Shift runs while walking manually. **P** opens the phone. On mobile, the bottom dock opens **My Room**, **Buy** (room furnishings), **Map**, and **Phone**.

## Features

- **Gender:** choose Male or Female on the ID card (permanent for that student). It decides which hostels you can live in (Old Girls and New Girls hostels for female students, Old Boys for male, International, Postgraduate and the lodges for anyone), your starting look, and what Mama Gate allows. Every hairstyle and outfit stays available to everyone.
- **Start screen:** your student ID card fills in as you type, with a 3D photo of your character (tap **🎲 New look** to shuffle it) and your matric number. Pick two traits and a dream, then start your first day.
- **Free camera:** tap **🎥 Free camera** (or press **C**) to fly around campus without moving your character: WASD/arrows or the joystick to fly, Shift for faster, drag to turn, scroll or ＋/− to zoom. Tap **🎥 Back to me** to return.
- **Buildings based on the real campus** (stylized): the Senate's courtyard block with sun fins, central tower, flags and coloured night lighting; the library's glass front, canopy and round stair tower; the Faculty of Law's portico and Lady Justice statue; the University Clinic's red hipped roof, ramp and ambulance; hostel blocks with open corridors, louvre windows, burglar bars, laundry and water tanks (the New Female and International hostels are newer and cleaner); a verandah classroom block for Education, brick and roof garden for Environmental Sciences, a dome and fume stacks for Science, a saw-tooth workshop for Engineering, blue glass for Management Sciences, a glass bridge for Social Sciences and a mural for Arts. Glass glows at night unless NEPA has taken light.
- **3D map:** the phone Map is a tilted 3D view of the real campus model, with labels, you and your route on top; tap any building to walk there. The corner minimap draws buildings and trees raised.
- **The campus:** grass with dry-season patches, red laterite earth along the roads, interlocking paving on walkways, palms along the main avenue, flame trees, bougainvillea and granite hills on the horizon under a gradient sky. The minimap and phone Map use the same illustrated style.

- Pick your faculty, department and where you live: one of the five hostels (Old Boys, Old Girls, New Girls, International, Postgraduate) or an off-campus lodge in Giri, Iddo or Gwagwalada.
- Each department has its own weekly timetable. Lectures only count at your faculty during your slots.
- Walk or take a keke on campus. For okada rides, go through the Main Gate to the Outside Keke Park. Okadas run only between that park and Giri, Iddo or Gwagwalada from 06:00 to 21:00. The Campus Keke Park remains inside the gate.
- Default aerial camera, adjustable zoom and a follow-view toggle. Tap navigation is available directly in the 3D world and gameplay map.
- Full-screen, detailed 3D cutaway interiors for hostels, faculties, library, cafeteria, Senate, SUG and health centre, with separate rooms, doors, windows and people. Hostels have a lobby with a shop, a common room, kitchen, toilets and showers, and upstairs bedrooms with bunk beds, reading tables, wardrobes and lockers. The library has a reading hall, bookshelves, book stacks, quiet study carrels, an e-library and a photocopy centre. Faculties, the Senate, SUG and the library have a first floor reached by the stairs (use the floor buttons or tap the stairs). Tap furniture or a room to walk there through the doorways; tapping a station such as the bunk bed, kitchen or reading table shows its actions. Drag to turn the building, zoom with scroll or ＋/−, and toggle a top view. These are stylized game rooms, not surveyed university interiors.
- Phone (press P): gameplay map with automatic walking, a separate offline geographic reference map (OpenStreetMap-derived outlines), timetable, keke, wallet, messages and optional live presence. Real geographic reference points are not the same as the simplified 3D game coordinates.

## Inside buildings

Tap a room, marker or piece of furniture to see the actions available there. Choose one to walk to it and begin. The Actions button still opens the full building list. Bathing and toilet use have a privacy mosaic, and the avatar stays clothed. The animation follows the task timer while the interior is open.


- **Your own room:** furniture, wall colour and layout you choose in **Phone → My Room** appear in your real room (Room 101 upstairs in your hostel, or your room in an off-campus lodge), and update live while you're inside.
- **Off-campus lodges:** Giri, Iddo and Gwagwalada have a "face-me-I-face-you" compound: your room, a neighbour's room, shared bathroom, kerosene kitchen, mama put, provision kiosk, public toilet, keke stand and (Gwagwalada) a market stall. Leave by keke.
- **Every place has an inside:** the sports complex (pitch, track, stands, changing room), Main Gate (security post, POS stand, suya spot) and Keke Park (keke rank, ticket booth, waiting shed).
- **Day, night and power cuts:** rooms follow the game clock. Most days NEPA takes light for a few hours (a fixed schedule per day): lights, TVs and campus street lamps go off and you carry a lantern.
- **Talk to people:** tap anyone inside (or **💬 Talk to someone**) to gist and to get one small daily job from them, such as helping the porter or washing the keke.
- **Sound:** footsteps, doors, coins and background sound for each place, generated in the browser (no audio files). Toggle with 🔊.

## Camera, mood and sharing

- **Inside camera:** in any building tap **👤 Inside** for a close-up view behind your character (drag to look around, scroll or ＋/− to move closer, WASD/arrow keys to walk). **🏠 Above** goes back to the cutaway.
- **Mood:** shown in the top bar and worked out from your needs (Very Happy, Happy, Okay, Stressed, Tired, Hungry…). A good mood helps you learn a little more and adds up to +5 to test scores; a bad mood takes away.
- **Slim top bar:** time, mood, money and seven small need bars (including Fun). Tap it for full details (values, CGPA, noodles, test day).
- **Place card:** near or inside a building, a card at the bottom shows its name, a greeting from someone there and **Enter**, **🏠 Go home** and **📍 Go to…** buttons.
- **Phone home screen:** big clock, day and place, phone battery (charges at home when there is light), light/no-light, mood, a "What's new" banner and your semester Wrapped.
- **Semester Wrapped:** every 28 days you get a shareable card with lectures attended, hours studied, CGPA, money earned and spent, favourite food spot, best gist partner and a fun title. Open it any time from Phone → Wrapped.
- **Photo mode:** 📷 takes a captioned picture of the scene to share or save; 👁 hides all the panels first.

## Student life

- **Your start (no reroll):** a new game rolls your family background. **Big Man Pikin** (₦120,000, ₦30,000 a week, Daddy pays fees, Daddy's Camry), **Average Family** (₦15,000, ₦10,000 a week, parents pay fees, sometimes late, plus foodstuff from Mum), **Scholarship Student** (fees and an ₦8,000 weekly stipend while CGPA stays at 3.50+, learn 20% faster) or **Struggling Fresher** (₦6,000, no allowance, earn 25% more).
- **School fees:** due at the start of every session (two 28-day semesters) and payable within 14 days. **Hostel accommodation is part of school fees**; off-campus lodges are not. Unpaid fees after the deadline mean no tests. Pay in **Portal**, at the Senate bursary, or let parents, a scholarship or NELFUND pay. Amounts are game estimates.
- **NELFUND student loan:** apply in the **NELFUND** app once your course registration is done. It is interest-free, pays your school fees straight to the university and can add ₦20,000 monthly upkeep (sometimes late). The app shows your loan balance; repayment would start two years after NYSC at 10% of salary.
- **Jobs and skills:** seven part-time campus careers (cafeteria, lab, tutoring, registry, photography, POS, sports), each with five levels. Work one 3-hour shift a day at the job's building; finish all 4 tasks for a 15% bonus. Promotions need shifts and the right skill level. Train seven skills at buildings and on the job.
- **Businesses:** charging stand (earns more on power-cut days), POS stand, provision shop, salon, food stall and printing centre (booms before tests). Profit lands every day at 18:00; selling returns 60%.
- **Personality and dream:** pick two traits (Bookworm, Hustler, Social Butterfly, Party Starter, Neat Freak, Fitness Freak, Night Owl, Foodie) and one of 30 dreams across academics, skills and talents, money and careers, friendship and leadership, and campus life. Switch in Phone → Me until you achieve it. Achieving your dream pays ₦50,000.
- **Fun and nightlife:** a new Fun need. Ludo, Nollywood on your phone, Friday/Saturday hostel jam sessions, SUG movie night, departmental dinner, FIFA at the game centre, club nights in Gwagwalada, cinema and a day out at Jabi Lake.
- **Run for SUG office:** buy a nomination form (CGPA rules apply), campaign once a day at different places, and the result comes out the morning after election day. Winners earn a daily allowance until the next election and can hold office hours.
- **Friends and dating:** friendships grow from Stranger to Best friend as you gist, help and text people. Gestures (wave, compliment, high five, buy a snack, dance, hug) unlock as you get closer and play out in the room. Ask a close friend out, then go on dates.
- **Mama Gate:** Mrs Felicia Adeyemi-Okoro, 54, the self-appointed "Chief Decency Officer", sits on a red plastic chair under an umbrella just inside the Main Gate (weekdays 07:00–16:00, Fridays till 14:00, lunch 12:30–13:30). Anyone coming in from Giri, Iddo or Gwagwalada (by keke, okada or car, or on the Gwagwalada school bus, which always stops at the gate) is inspected. Boys with afro, dada (locs), freeform, braids, cornrows or twists get turned back; girls may wear braids, cornrows, twists and afros, but dada, freeform and dyed hair are stopped for everyone. Beg her, wait for her lunch break or for her to go home, sneak through the back fence (security may catch you), or go back to town and use the barbing salon or hair salon. A cap fools her about half the time, some days she is in a sweet mood, and if you become close to her (talk to her, fetch her water) she lets you pass.

See [MULTIPLAYER.md](MULTIPLAYER.md) for how these systems are set up for a future online version.

## Launch polish

- **Sound**: OPay bank alert chime on credits, WhatsApp pop for class-group messages, a heavy buzz when NEPA takes light (most nights at 9:00 PM) and a cheer when it returns, a heartbeat when exhausted. Ambient layers mix by location: keke and bus engines near the Keke Park and gate, bukka chatter near the cafeteria and SUG, Afro lo-fi beats in your own room. All synthesised with Web Audio.
- **Screen**: a phone-torch blackout during night outages (softer with a lamp, off with a generator at home); a pulsing vignette, slow walk and slumped posture when energy is below 15.
- **Sapa rescue**: call home once a week from OPay when under ₦1,000; borrow ₦2,000 from your roommate (₦2,300 repaid automatically); beg your roommate for food; doze on a bench anywhere on campus; trek back from town for free.
- **Statement of Result**: a 1080×1920 result slip (matric number, tests, GPA, CGPA, standing, net worth, carryovers, dream) at the end of each semester and from the Me app, with Share, Save, WhatsApp and X. Clearly marked as a game result, not an official document.
- **Phones**: pinch to zoom, a larger tap tolerance, no duplicate buttons or keyboard hints, and Day 1 coach marks pointing at the first lecture, the phone and the door.
- **Pacing check**: `npm run sim` plays semesters with the real rules. Attending most lectures and buying handouts averages a 4.0 CGPA (3.2–4.8); every lecture plus study ≈ 4.9; half the lectures and no handouts ≈ 1.0.

## Live movement

Walking, campus keke trips and automatic student routines continue while you browse your phone, menus or map. Pan the map without cancelling your route. Use Stop or steer the student to interrupt a trip. Typing in search fields does not steer the student. Hostel game opponents finish their turns even if you switch apps.

## Autonomous student

Your student is always looking after themselves. When a need runs low and you are not giving commands, they pick the best nearby fix (cost, distance and time), walk there, go to the right room inside and do it: toilet, food, bath, nap or night sleep (off-campus students take a keke home), fun and company. Any command of yours (moving, tapping a place, opening a building, Stop) takes priority, and they wait about 15 seconds before acting on their own again.

## Campus life 2

- **OPay app**: a ledger of every credit and debit, with alerts when money arrives, 7-day spending and bills.
- **Class WhatsApp group**: course-rep notices (cancelled 8 AM classes, venue changes, handouts, assignments, dues) and class banter.
- **Academics**: handout prices by faculty, assignments printed at the cybercafé, carryovers (₦5,000 to register, at the Senate Building), Faculty Week.
- **Upkeep**: gear (lamp, power bank, solar fan, hotplate, gas, fridge, earplugs); off-campus rent, NEPA bills and generator fuel; cooking at home.
- **Transport**: morning rush (06:30–08:30) and fuel scarcity change fares and times; the Street-Smart trait gets 15% off.
- **Traits**: each trait unlocks a special action (Bookworm night class, Night Owl TDB reading, and more).
- **Clout and festivals**: Matriculation, Rag Day, Old School Day and Faculty Week unlock outfits and clout. SUG President needs 40 clout.
- **Characters**: HOD, handout plug and campus photographer with favours; a noisy roommate at night.
- **Graduation**: after 400 level (Day 225) with no carryovers, scored on academics, your dream, social life, money and record.

## Players online

```bash
npm run presence   # tiny presence server on :8787 (dev server proxies /presence to it)
```

Vercel hosts the static game, not this long-running server. Production works without it and shows single-player mode, with no fabricated online count. Optionally set `VITE_PRESENCE_URL` only if you separately host a compatible HTTPS presence endpoint. No backend is required for gameplay.

## Wardrobe

Open **Phone → Wardrobe** to dress your character. Tabs:

- **Clothes:** the five ready-made looks, plus tops (T-shirt, singlet, polo, button-up shirt, football jersey, blouse, sweatshirt, hoodie, bomber jacket) and bottoms (jeans, chinos, joggers, sweatpants, shorts, short skirt, long skirt), in 18 free colours, with Ankara, Adire or Aso-oke fabric patterns.
- **Native & formal:** senator kaftan, buba & sokoto, agbada, iro & buba, gown and suit, in any colour or fabric.
- **Shoes & bags:** sneakers, palm slippers, sandals, loafers, boots, heels; backpack, sling bag, tote, laptop bag, handbag or none.
- **Body & art:** skin tone, body type, height and tattoos (wrist, forearm, full sleeve, neck). Facial marks (Pele, Abaja, Gombo, beauty spot) are in Face & Hair.

Each piece is bought once with in-game money and kept forever; colours, body and face choices are free. Older saves keep their look and anything they bought. Students on campus wear a mix of everyday, native and formal clothes.

## Face & Hair

Open **Phone → Face & Hair** (or the link in Wardrobe) to style your character with a close-up 3D preview. Everything is free and saves automatically: 15 hairstyles (low cut, bald, high-top fade, afro, afro puff, cornrows, braids, long box braids, locs, twists, Bantu knots, ponytail, bun, long straight, bob), 7 hair colours, face shape, eye shape and colour, eyebrows, nose, lips (including red lipstick and nude gloss), facial hair, glasses and sunglasses, earrings, and headwear (face cap, beanie, kufi and an aso-oke gele). **🎲 Surprise me** picks a random look. Students around campus also get varied faces, hair and headwear.

## Room decorating

Open **Phone → My Room**, or enter your own hostel/lodge and choose **Decorate my room**. The 3D diorama shows your furniture, wall colour and layout. You can view your room from anywhere, but must be at your own hostel entrance or off-campus lodge to edit it.

- A mattress, study table and plastic chair come free with your room.
- Buy beds, desks, an armchair, rugs, lamps, a plant, a bookshelf and wall art with in-game money. Purchases are owned permanently; replacing or storing an item does not sell it. Place owned items again for free.
- Four wall colours and three arrangements (Cosy corner, Study zone, Open centre) are free. Furniture uses designated spots rather than free dragging.
- Designs are saved per residence in the existing browser save. Furniture is cosmetic and does not change needs or academic results. The personalized 3D room-design preview is separate from the interactive, generic furnished building cutaways. No multiplayer invitation system is provided.
