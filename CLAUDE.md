# NOVA — notes for Claude

NOVA is a single-file browser 3D tactical shooter (written in Turkish; UI in English (default for new visitors), Turkish, French, Spanish, Russian, Chinese). It is published by
GitHub Pages straight from `main/index.html`: https://ozipapa1614.github.io/nova/ — every push to
`main` goes live for all players within 1–2 minutes.

The owner writes in Turkish: reply to them in Turkish and write commit messages in Turkish.

## Source of truth
- Edit `src/` only: `src/00_*.js … src/08_ui.js` (concatenated in name order) + `src/template.html`.
- Build: `python3 tools/build.py src index.html` (also writes `index.html.js`; delete it, it is not committed).
- Never hand-edit `index.html`. If someone did, port that diff into `src/` first, then rebuild —
  `tests/check.py` reports when `index.html` and the `src/` build differ.

## Checking
- `python3 tests/check.py` — build consistency, menus/store, bot matches on every map (2 full matches),
  PARKUR mode (5 bot rounds, UI flow, multiplayer map/round sync), cinematic intro, single-player flow,
  local multiplayer (room, join, sync, chat, voice), public-server matchmaking, admin panel (gems, powers), SERBEST mode (NPCs, pills, mods, multiplayer sync, content download),
  match rules (overtime, tactical timeout, surrender / kick votes, lobby map vote, agent ban; single-player and multiplayer),
  communication (profile card/title/spray, ping, radio, wallbang, inspect, sprays; single-player, phone and multiplayer),
  killcam (single-player + client) and spectators (3 browsers: join mid-match, follow / free cam, rejected actions, back to lobby),
  ATIŞ POLİGONU (hits / headshots / accuracy, REFLEKS, 30 HEDEF + record, TAKİP, menu weapons, controller, phone),
  DEATHMATCH (bot match, single-player FFA / respawn / ranking / gems, 3-browser multiplayer with spectator) and
  İLERLEME (match-end XP / level-up, stats + history, achievements, missions, battle pass, controller / phone / English,
  client stats in multiplayer, two-device cloud merge with the Firebase mock) and
  DERECELİ (rating math / tiers / season reset / pending marker / cloud merge, 3-browser ranked match with balancing, ±RP,
  kick / leave = loss, host gone = no change, 1-human room unranked, ranked public room, FRIENDS + GLOBAL leaderboard with the mock),
  MAÇA GERİ DÖN (page closed → bot + reserved slot → rejoin from the menu banner with a controller, auto-reconnect overlay, stranger / wrong
  token / kicked denied, ranked result + abandon loss, deathmatch, parkour) and region + ping matchmaking (mocked time zones, probes, English / phone UI) and
  HOST GÖÇÜ (4 browsers: host crash → successor, client + spectator reconnect, state / bots / input / notice, own-connection loss ≠ host, old host rejoins,
  ranked / XP / stats at the end; lobby + agent-select migration, join by code, deathmatch quit, host + successor crash with a planted bomb, parkour, no
  successor → match over, English / phone overlay; host frozen ~6 s → yields and rejoins the new host as a client, short freeze changes nothing) and
  review fixes (phone scoreboards / end button at 844×390, pause-menu TELSİZ / EMOTE with a pad, English lock texts, other-tab rejoin banner,
  casual quick match never ranked, team-only kick vote, ranked result after the match ended while away, profile download only on `pv` change) and
  KAMERA ODASI (room + cameras on every map, reachable, [F] camera view / switch / ESC, no PvP inside, shot camera → NO SIGNAL all match, client sync) and İKİ KAT (PLAZA: structure, walking the
  stairs up / down, cross-floor sight + bullet through the stairs, ceiling blocks sight, meshes, 2 browsers: client climbs, host sees it upstairs) and MAÇTA MÜZİK
  (YouTube mock: link parsing, main-menu ♪ panel (account note, no connect button), bottom-right 200×200 player, title / artist, next / skip, pause + hidden tab stop it, closed at match end, phone touch layout, 2 browsers: headphones)
  and section 10: default key layout, DAY / NIGHT (sun + glare, wall / PLAZA ceiling block it, night head lamp, screen brightness, bot night sight) and
  GRENADES (shop + limits, slot 4, throw, HE / flash / molotov effects, lost on death, bots; 2 browsers: same time of day, client buys / throws a molotov).
  and sections 11+ in `tests/sections.py` (called at the end of `check.py`; run only those while developing: `python3 tests/check.py --only=11,12`):
  11 OYUNCU GÜVENLİĞİ (profanity filter hits / false alarms, ⋯ popup, mute, hide, block + cloud merge on 2 devices, report queue / limits / `rep` rule, admin list, pad, phone, English),
  12 YENİ SİLAHLAR (buy, shotgun near / far damage + one hit per shot, auto / semi-auto, scope, penetration, models + skins, bots buy and kill, phone / English store, client shotgun).
  13 YENİ MODLAR (team deathmatch, 2v2 with one site, spike sprint: full bot matches, menu, pad, end screen, stats, English, phone buttons, 2 browsers, public room record).
  14 EĞİTİM (all 9 steps with real keys, first-visit banner, skip with a pad, phone, English).
  15 MAÇ TEKRARI (recording = reality at many moments, speed / pause / seek, events, keyboard, pad, last 3 in IndexedDB, open from history after reload, phone bar, English, 2 browsers).
  16 KLAN (rule off = soon, create, request + accept, invite, kick, leave, disband, `cl` rules, tag in lobby / scoreboard / kill feed / friends, pad, phone, English).
  17 TURNUVA (draw, bracket screen, lobby settings, start with a pad, short match rules, no gems / XP, 3 browsers with watching host, champion reward, host migration mid-tournament, walkover, phone, English).
  18 TAKAS (request / accept with a pad, offers, confirm reset, swap + cloud, stale device profile, lost message → inbox, give back, block / decline / match start, phone, English).
  19 3B LOBİ ODASI (walking / collision flood fill, terminal, wall screen, 4 arcade games, full take-off sequence with timings, cancel / skip / teleport, 3 browsers incl. one with the room off, PONG duel, host crash while drifting, phone, English).
  20 DİLLER / AKŞAM MODU / HARİTA DETAYLARI (English for new visitors, language question + training after sign-up, the 4 dictionaries and help pages complete, no Turkish left on the menu screens, evening mode in solo / lobby / live in a match with 2 browsers,
  details on all maps: same seed, nothing sticks out below head height, not built on low graphics, phone).
  21 MAĞAZA / ETKİLEŞİM / HİKÂYE (28 PLAZA shops + glass by bullet / sword / blast / running, interactive items, 2 browsers; station intro, living quarters, mysterious door, story, mission stages, boss, ending, quiet station, phone, English, pad).
  22 ÇOK OYUNCULU HİKÂYE (3 browsers: the admin opens the mysterious door, everybody sees the scene, shared mission stages, boss with several targets, host migration mid-mission, shared ending, songs).
  23 HİKÂYE 2 (one secret door in 12 maps, high / low graphics, an automatic player walks the whole of KAT SIFIR, Sessizler, wires, puzzle, bomb, Hakem, ending; 3 browsers: vote, sync, the client blows the whistle; phone, English).
  24 SONLAR (single-player: the Surgeon teleports; the three hidden entrances with real keys; stories 3–5 and the GRAND FINALE by an automatic player; ENDINGS screen, watch again; epilogue "10 YIL SONRA"; phone, English, Russian, pad).
  25 SONLAR BİRLİKTE (3 browsers: stories 3–5 and the finale in a room, real keys / shots by the clients, vote from a match, host crash in the finale, shared endings, epilogue, back to the lobby).
  26 STADYUM (locked until story 2 is finished: list, random, vote, tournament, saved choice; pitch shape, stands / crowd on high / low graphics, nothing of the stands inside the tunnels, the crowd sings and reacts, hush, muffled in tunnels, night floodlights;
  2 browsers: the lock follows the room owner, vote card, same song; phone, English).
  27 IŞIK / ULTRA (sunlight toggle with measured shadows, off = old shader, off at night / low, auto-off on slow devices; ULTRA on all 13 maps day + night without WebGL errors, textures baked, memory freed when off, resize, failure → back to HIGH, NEW TEXTURES switch at every quality; phone, 4 buttons fit, 6 languages).
  28 LIQUID GLASS (all main-menu / PLAY buttons are glass, lens map fits each button, low = no backdrop filter, pointer light, pad focus, phone in 6 languages).
  29 ANA MENÜ KÖŞESİ (👥 🎁 📰 icons + one deal card, nothing opens by itself; daily reward streak + cloud merge, daily deals cheaper / same for everybody / never repeated on neighbouring days, buying, news badge, menu music, pad, phone, 6 languages).
  30 SADE AYARLAR / TELEFONDA ÖLÜM (five settings tabs, no setting lost, texts fit in 6 languages; on a phone the kill / death info never covers the middle of the screen, no combat buttons while dead).
  31 SON SAHNELERİ (capsule paths never touch the station hull, landing places clear of houses / trees / people, the epilogue car stays on the road, forest trees off the road).
  32 İSTASYON (west wing: every room reachable, stairs to the capsule deck with real keys, railings, bot routes between all zones, only visible rooms drawn, hatches / doors open when somebody is near, camera stays inside, all interactions in 6 languages, 2 browsers).
  33 ADIM SESLERİ (surface of all 13 maps, wet next to water, concrete in the stadium tunnels, equal loudness, silent walking stays silent, station rooms).
  34 SON GÖRÜLME (a friend's last-seen time is the server's; a failed connection attempt never changes it; `f.met` = moment of a REAL direct contact).
  35 EV (home after ending 1: rules, collisions, capsule flights with real keys, light texture without coloured dots, room with a home owner).
  36 KASABA (every townsperson's whole day, all buildings walkable, talk, heroes of the endings, empty STADYUM / PLAZA visits, 2 browsers).
  37 DOKULAR + HARİTA + GECE (ULTRA textures in home / town / station without WebGL errors, mirror floor, sloped roofs, mini map + TAB, ping, day cycle, sleeping, 6 languages, phone, 2 browsers).
  38 YENİ ŞEHİRLER (three cities, towns, roadside places, every road walkable, road widths / scale, traffic flows and never hits the player, race / range / paintball start and end, full-screen map on a phone with real touches).
  41 NAVİGASYON (road network connects every city / town / island, routes stay on roads, real click / touch on the full-screen map, TAB map, pad, re-routing, turn arrow, arrival, automatic route for hero jobs, 6 languages, time per frame).
  40 TELEFON / EVLER / ARABALAR (the phone with real keys, all 15 apps, listings, live 3D car, taxi, calls, music, camera + selfie + gallery kept after a reload, wallpaper, pad, 6 languages without overflow; every town house can be entered, ≥ 5 house types per town, every type's smallest and largest house walked on both floors, all 11 homes for sale, both floors of the mansion, 25 car bodies; phone screen; 2 browsers).
  39 MÜLK / ŞEHİR HAYATI (buying homes and cars with gems, starting in the own home, family and bed there, car dealer, taxi to every map icon, public buildings, vendors, 6 languages, phone; 2 browsers: everybody starts in the own home, no family in rooms, own cars visible).
  Sections 1–18, 23, 25–31, 33 and 34 run with `spk_room = 0` (classic lobby screen, set in `INIT`); a test that needs the room passes `init="…setItem('spk_room','1')…"` (`ON` in `s19`).
  `--quick` skips the full matches. Needs Playwright + `/usr/bin/google-chrome`; no internet needed
  (local signalling server `tests/sigserver.py` and Firebase mock `tests/fbmock.py`).
- Exit code 0 and `SONUÇ: SORUN YOK` = healthy. Every problem line starts with `FAIL:`.

## Live services (do not change without the owner's OK)
- Firebase project `spike-oyun` (Realtime DB europe-west1). Accounts are nickname+password
  (stored as base32 emails `n…@spike-oyun.app`). These two ids keep the game's old name on purpose:
  a Firebase project id cannot be renamed and changing the email domain would lock every player out.
  Rules allow `users/<uid>` (owner writes; `pv` = stamp written after every `prof` push — the 15 s sync downloads `prof` only when `pv`
  changed, on login / tab focus or every 2 min, `src/02g_account.js`),
  `pub/<code>` (public room list), `clk` (server clock) and `gk/<code>` (admin gem gifts: only the admin
  account OZN = `nn55g4@spike-oyun.app` and the account `n<code>@spike-oyun.app` may read/write).
- Admin panel (`src/08b_admin.js`) is visible only when logged in as OZN.
- Store / cosmetics: catalog (swords, 44 weapon skins, 65 character skins, 14 kill effects, rarities) in
  `src/02h_shop.js`; CS-style cases (bought with gems in the store, opened at once, odds shown, duplicates refund 35%)
  in `src/02j_cases.js`; the "Yeniden Başlıyoruz" case (`cs4`) holds character skins c45–c65 named after the owner's
  friend group chat (rarity by how often the name came up); `ultra: 1` = top rarity ★★ Efsanevi (only Dederam, exactly 0.001% there = weight 100/99999); kill effects (Arsenal-style, drawn where the victim died, everyone sees them) in
  `src/07i_killfx.js`. Items with `ex: 1` drop only from cases. Profile fields: `ws/cs/kf` owned, `wsk/csk/kfx` equipped.
  Weapon skin patterns (camo, carbon, scales, flames, circuits…; seeded 128 px tiles, `pat/pc/pk/pg/flow` in `WPAT`)
  are generated in `src/02k_patterns.js` — every weapon skin has its OWN pattern type (`WPAT` in `02h_shop.js`; no two skins share one,
  test 3e checks types + pixels; a new skin needs a new `PATGEN` entry + `PAT_N` name + English in `EN_FRAG`); gun models get box-projected UVs (`src/07g_models.js`), the shader has
  `uTE` (pattern glow) and `uTO` (flowing pattern offset).
  Character skins (`src/02p_charlook.js`): `CLOOK[id] = [pattern, body code]` — every character has its OWN pattern (worn on torso + arms as a
  texture via `patTex`, 2D store preview fills with it) and its OWN body: 6 slots t torso / s shoulders / h head / l legs / k back / a accessory
  (`CB_N` names, `CB_T` / `CB_H` geometry, `cbStatic(body, crouch)` cached parts + `cbLegs`, parts `[mesh, fx, y, z, sx, sy, sz, role]` drawn by
  `drawCharacter` (07b) AND `previewChar` (02h)); codes come from an extended Reed-Solomon [6,3,4] code over GF(5) so any two characters differ in
  ≥ 4 visible parts (`cbDist`: wings hide the back slot, pumpkin hides the head; torso 5 = robot is an extra value). Visual only: hitbox, team
  stripe (always on the chest, team colour) and movement unchanged; no skin = `CB_DEF` (old body). Test 3e2 checks patterns / bodies / drawing.
  A new character skin needs a new unused pattern + a body code at distance ≥ 4 from all others.
- SERBEST (free roam, mode `fr`): `src/03d_free.js` (host: NPCs, pills, free weapons), `src/07h_npc.js`
  (drawing), `src/08c_spawn.js` (Q spawn menu), `src/08d_mods.js` (player JavaScript mods, run only on
  the host inside a Web Worker; they may act only through the checked `nova` API), `src/06b_pak.js`
  (content sharing: custom NPC images + 15 s sounds are sent in 16 KB chunks when joining a room).
- Multiplayer signalling: public PeerJS server 0.peerjs.com via the embedded MiniPeer (`src/00_peer.js`).
- Controls (`src/08e_controls.js`): Minecraft-style key rebinding in Settings (`KB`, saved as `spk_keys`; code reads keys
  through `kbIs` / `kbHeld` / `kbLabel`, never hard-coded codes). Defaults follow competitive FPS (Valorant / CS2): Shift walk, C crouch (NOT Ctrl:
  Ctrl+W closes the browser tab), Y inspect, Z ping, V push-to-talk, T spray, ENTER chat, 4 grenades, 5 request bomb; the non-CS extras sit together
  on the number row: 6 radio, 7 emote (same key closes the box, the other switches tab; inside the box items are picked with 1–5, 8, 9, 0, -, =
  = `commSelCodes`, labels via `kbLayKey` / keyboard layout map), 8 music on/off, 9 next song; F1 / F2 vote yes / no, F4 tactical timeout, F6 surrender (F5 = reload, never use it). A saved `spk_keys` keeps a player's old layout; Brawl Stars-style touch layout editor (drag + resize
  buttons and joystick, saved as `spk_tlay` in screen fractions) and `tbModeHidden` (touch buttons shown only in modes
  where they work).
- Game controller (`src/08f_pad.js`): Gamepad API (PlayStation / standard mapping) for play and menu navigation
  (gold focus highlight), rumble, pad-only aim assist, settings in `spk_pad`; tests mock the pad via `window.__pad`.
- Match rules (classic bomb mode): `src/03e_rules.js` (host logic: OVERTIME at 10–10 — ¤5000 each round, sides swap every
  round, first to lead by 2, ALTIN RAUNT after 6 OT rounds; TAKTİK MOLA 2 per team, next buy phase +30 s; TESLİM vote from
  round 4, once per 3 rounds per team, all humans of the team must say yes; OYUNCU ATMA vote in multiplayer, CS-style: only a
  TEAMMATE can be kicked, voters = the other humans of the target's team (`kickVoters`, ≥ 2 = `KICK_MIN`; parkour: all humans), majority,
  never the host, never in deathmatch (`kickable`) → `hostKick`, a bot takes over; synced to clients in snapshot field `mr`), `src/06c_lobby.js`
  (lobby map vote `cfg.map = -2` = OYLAMA, also the public-room default; agent ban phase `cfg.ban` before agent select),
  `src/08h_rules.js` (vote box on the HUD, ESC-menu section, timeout banner, map vote cards). Number of rounds: `cfg.rounds` (6/10/12/16/20/24/30, lobby `#lbRounds`, single-player `#spRounds`),
  applied by `setMatchRounds` in `newState` (`MATCH_ROUNDS` / `HALF_ROUNDS`, overtime at a tie). Keys `tmo` / `vsur` / `vyes` /
  `vno` (F4 / F6 twice / F1 / F2).
- Communication & gameplay details (phase 3a): `src/03f_comm.js` (host: PİNG — ray like bullets, ENEMY ping on a visible enemy,
  double press = TEHLİKE, one per player, 3 per 4 s; HIZLI TELSİZ — 10 messages into team chat, A/B also pings the site;
  SPREY — on the wall in front ≤ 260, once per round / 20 s in arena modes, synced list `S.sprays` = snapshot field `sy`).
  Team-only events carry `tmo` and are filtered per connection in `netHostUpdate`. `src/07j_comm.js` (drawing: ping diamonds
  through walls + labels + minimap, spray decals, wallbang holes, weapon INSPECT pose `INSP`, killer card band).
  `src/08i_comm.js` (TELSİZ / EMOTE box = `#emoteBox` with two tabs + SPREY entry, PROFİL screen, lobby mini cards, end MVP card,
  pause-menu KAMERA button since controller R3 = ping, pause-menu TELSİZ / EMOTE `#btnPauseComm` since many pads lack the touchpad).
  Scoreboards (classic / deathmatch / parkour) are laid out by `sbFit` (07c): on touch below the top button row, rows shrink to fit. Wallbang: `pen`/`penD` per weapon (`src/01_core.js`), `wallPen` /
  `bulletHits` in `traceBullet` (`src/03_game.js`); never through map border, TERRA stone walls or walls thicker than `penD`.
  Player cards (16), titles (20), sprays (16, drawn on canvas) in `src/02l_profile.js`; owned/selected in `SHOP.prof.pr`
  (`{c, t, s, u:{c,t,s}}`, cloud-synced), `profUnlock(kind, id)` for later progression, sent as cosmetics `cd` / `tl` / `sp`.
- Killcam & spectators (phase 3b): `src/07k_killcam.js` (every device keeps a 5 s / 20 Hz ring buffer `KC` of all players
  — typed arrays, filled by `recordHistory` on host / single-player and by `clientApplySnap` on clients — plus shot / sword events;
  on the local player's death a ~3.5 s replay from the KILLER's eye after 0.8 s, slow motion on the kill, killer card; the replay
  only swaps player fields during `render3D` (`kcBegin` / `kcEnd`), never the simulation; skip: any key / click / tap / ✕ ○;
  setting `spk_kc`; not in parkour, shortened to fit the respawn wait in arena modes). `src/06d_spec.js` (host: spectators in
  `NET.lobby.specs`, max 6, join with `hello.spec` even mid-match, get a late `start` + full snapshots, not in `S.pmap` so their
  'in' / 'act' are rejected, no team events / in-game voice; lobby switch `{t:'spec'}`; match end LOBİYE DÖN = `hostBackToLobby`
  → `{t:'relobby'}`, everyone back in the same room's lobby). `src/08j_spec.js` (follow cam on any player / free-fly cam `SPEC`,
  spectator HUD + minimap with both teams, keys `spNext` / `spPrev` / `spFree` in `KB_ACTS` (may share keys with game actions),
  touch `tbSp*`, controller R1 / L1 / △, lobby list + İZLEYİCİ OL / OYUNCU OL, neutral end screen without gems).
- Training modes (phase 4): ATIŞ POLİGONU = mode `tr` (single-player only, `#spMode`): `src/03g_range.js` (`trCreate` instead of
  `startRound`, own tick `trHostTick` when `S.tr` exists; targets = non-shooting bot players `tg0…tg5` on team 1 with `p.tg`, spawned
  in the player's view via `mapSpots()` (reachable open tiles, also used by deathmatch); drills `S.tr.d` free / k30 / rx / tk, stats via
  `trShot` (fireWeapon / swingSword) and `trOnDamage` (damage); unlimited reserve, abilities refill; bests in `spk_range`; no gems).
  `src/08k_range.js` (range menu `#trOv` = buy key / touch POLİGON (`tbBuy`) / controller ←, pauses the game; HUD `trTopBar`, TAB `trBoard`).
  DEATHMATCH = mode `dm` (arena mode in `arMode()`, single-player and `#lbMode`): `src/03h_dm.js` — free-for-all by giving every
  player its own team id (`team` = roster index, `dmTeams` in `dmRoster` / `dmSetup`), so all ally checks treat everyone else as an
  enemy; code that indexes by team 0/1 is handled there (`S.known` per player, `perspTeam`, `specList2`, lobby single list via
  `dmLobbyUi`, no spawn barrier, frozen during countdown and after the finish). Kill limit `S.arena.kl` (30), 8 min, respawn 2.2 s far from
  enemies (`dmSpawnSpot`) with spawn protection (yellow shield in `drawCharacter`, hint DOĞUŞ KORUMASI), final order `S.arena.rk`
  (synced in snapshot `am`), `dmRank()` (sorted list) / `dmPlace()` (shared place on ties); gems by place (`GEM_REWARD.dm2/dm3`).
  `src/08l_dm.js` (top bar, scoreboard, end ranking, lobby). `soloOn()` = parkour / deathmatch / range (no radio). Any new code that
  indexes arrays by team (0/1) must handle `dmOn()`. Help screen (template.html) has DEATHMATCH / ATIŞ POLİGONU sections (TR + EN).
- Progression (phase 5a): `src/02m_prog.js` (logic, data in `SHOP.prof.pg`: `x` XP / `lr` level rewards given / `bx` + `bc` battle pass
  season XP + claimed tiers / `t` totals / `md` per mode / `wk` kills per weapon / `h` last 30 matches / `a` achievements / `ms` missions /
  `cl` claimed mission keys; level N→N+1 = 400 + 120·N XP, gems every level, items at 5/10/20/30/50 (`LV_ITEMS`); XP per mode `XP_MODE`
  (free roam / range give none, spectators nothing); ~38 achievements `ACH` (auto reward + toast, some checked live on kills via `progLiveKill`);
  missions `MS_D` / `MS_W` picked by date (`progNow()` = server clock when logged in, `window.__progNow` in tests), daily reroll; `PASS`
  Season 1 (40 tiers × 1000 XP, until 31 Jan 2027, pass-only skins `bp: 1` = w45 / w46 / c66, not sold, not in cases); cloud merge
  `progMerge(W, L)` called from `SHOP.cloud` — the other side's matches (by id), XP, claims, achievements, level rewards are added once).
  `src/03i_stats.js` (host per-player match counters `p.ms` — shots, hits, HS, assists, plants, defuses, ACE, clutch, streak, wallbang /
  sword kills, rounds won, kills per weapon — sent once at match end as event `mst`). `src/08m_prog.js` (⭐ İLERLEME menu button, `#scr-prog`
  with tabs GÖREVLER / BATTLE PASS / BAŞARIMLAR / İSTATİSTİK, end-screen `#endXp` panel via `progEnd`, achievement toasts, level badge
  `lvBadge` on scoreboards / lobby / profile card / MVP + killer card). New locked cards / titles / sprays for levels and the pass in `02l`.
- Ranked (phase 5b): `src/02n_rank.js` (logic, data in `SHOP.prof.rk`: `r` rating (start 1000) / `q` + `qt` placements left / total
  (5 first season, 3 later) / `n` all-time ranked matches (cloud merge `rkMerge`: side with more matches wins) / `w` `l` season W/L / `pk` season
  peak / `hs` past season peaks / `h` last 10 / `pend` pending match / `x` resolved ids; Elo `rkDelta` (K 32, placements 64, +4/+2 in-team bonus,
  loss never positive, win ≥ +5); tiers `RK_MIN` Demir … Ustalar I–III + NOVA (2050+); season = `PASS.s` → soft reset halfway to 1000;
  pending marker `rkPendSet` / `rkPendResolve` (leave / page closed / kicked = loss, host gone = cancel; phase 6 rejoin hooks in there);
  friends summary `users/<uid>/p/sm` (`rkPubSync`); GLOBAL leaderboard `lb/<uid>` read once per session (`lbSession`) — **its Firebase rule is
  NOT deployed yet**: until the owner adds it, reads are denied, the tab shows "yakında" and nothing is written). `src/06e_ranked.js` (lobby
  `cfg.rk` locks rules: 20 rounds, agent ban, hard bots; `rkPrep` in `selStart` balances teams by rating (snake, bots = humans' average) and puts
  `cfg.rkm` in `start`; < 2 humans → unrated `cfg.rkx`; host sends deltas in event `rkr` from `stOver`; ESC quit needs two presses; admin powers
  off). `src/08n_rank.js` (code-drawn badges `rkBadgeCv` / `rkBadgeUrl` / `rkBadge` / `rkImg`, lobby switch + bar, in-game tag, end panel `#endRk`,
  İLERLEME tab DERECELİ with ARKADAŞLAR / GENEL + DERECE / SEVİYE sort, PROFİL line). Public rooms carry `rk` (`GAME_VER` 14), "Dereceli oda ara".
- Rejoin + region matchmaking (phase 6a): `src/06f_rejoin.js` (host: `launchGame` gives the match an id `cfg.mid` and each human client a
  secret token `{t:'rjt'}` (`NET.rj`); `hostDrop` → bot takes over (`rjBotAI`) but the slot is reserved (`NET.rj.res`, HUD "… BAĞLANTISI KOPTU — BOT
  OYNUYOR"); `hello` + `rj:{m,k,id}` → `hostRejoin`: same slot back (id, team, money, weapons, K/D, `p.ms`, cosmetics, ranked), late `start` (`rj:1`) +
  full snapshot, "… GERİ DÖNDÜ"; denies `over` / `kick` (`hostKick` → `NET.rj.ban`) / `left` (client sent `{t:'bye'}` from `quitToMenu`) / `bad`;
  strangers still can't join a running match; after the match an `over` deny for a valid token of a reserved slot carries that player's ranked row
  (`NET.rj.rkr`, `rkApplyRow`) instead of the abandon loss. Client: `spk_rejoin` {c code, h host peer, m, k, id, mo, rk ranked id, t last seen,
  e estimated end, tb tab (`RK_TAB`; banner hidden while another tab refreshed it < 6 s, `pagehide` releases it)} refreshed every 2 s, cleared on match end / purposeful leave / kick / deny; valid ≤ 45 min and until the estimated end. Connection lost without
  reload → `rjCanAuto()` → `rjAutoStart` (client sim frozen, overlay `#rjOv`, retries ~60 s via `clientJoin(…, opt {rj, peer, quick})`, 5× room
  not found = host gone → cancel). Host leaving sends `hostByeMsg()` from `netShutdown` → clients don't retry (ranked cancel). Ranked: `rkPendCheck`
  waits while `rjHold(id)`; afterwards loss. Ping: host `{t:'hp'}` every 2 s → client `hq` → `conn._rtt` → `NET.pg` (lobby `{t:'pg'}`, snapshot `pg`),
  `pingOf(id)`. **6b hook points:** `rjTarget()` / `rjSetTarget(peer, code)` (reconnect target), `hostByeMsg()`, `rjCanAuto()` in `clientLost`,
  `clientJoin` `opt.peer`. `src/02o_region.js` (region from time zone + language TR EU ME NA SA AS OC AF, `rgMine()` honours `spk_region`, `rgDist`,
  `pubProbe(codes, ms)` = short probe connections `{t:'probe'}` ×3, answered in `hostRecv` without adding a player); `02i_pub.js` (`GAME_VER` 15,
  `rg` in `pub/<code>`, quick-match: same / near region → probe best 3 → lowest ping). `src/08o_rejoin.js` (menu banner `#rjBan` / `#btnRejoin` /
  ✕ VAZGEÇ, overlay `#rjOv` (in `PAD_OV`), ping bars `pingDraw` (3 scoreboards) / `pingSlot` (lobby), Settings `#stRegion`, `#pubList`).
- Host migration (phase 6b): `src/06g_migrate.js` (host: successor list `MG.sc` = connected human PLAYERS `[id, peer id, name]`, lowest RTT (25 ms
  buckets) then join order, top keeps its place unless 1.5× + 30 ms worse (`mgOrder`), sent as `{t:'mgl'}` + lobby view `sc` / `hid`; backup `{t:'mgb'}`
  (`mgBackup`: rejoin tokens / reservations / bans, `p.ms`, input counters, loss streak, planted, `S.nid`, parkour order, lobby keys `mk`, specs) ONLY to the
  top 2, ~1 s + on events (`mgHostSnap` from `netHostUpdate`); `hostByeMsg(pg)` → `mgByeMsg` adds `mg:{l, q, h, n}` (q = quit on purpose → `R.left`, page
  close → reserved slot); host keeps its own `spk_rejoin` (token `R.tok[hostId()]`, `h` = top successor, `hl` = the rest; `mgHostRec`). Client: `mgArm(peer)`
  listens on its own MiniPeer id; host lost (bye / conn close / ~3 s no snapshot, own stalls discounted by `mgClientTick`) → `mgStart` freezes, overlay
  (`08p`, `#rjOv` mode `mg`), dials candidates in order with its own peer (`mgDial`, hello `mg:{id,k,h}` + `rj`); its own turn → pending: becomes host
  (`mgPromote` → `mgTakeMatch`: client S + backup → host S, bots re-AI, old host → bot) only if the bye named it, another member dialed it, or signalling
  says the old host is gone ('nf'); else 6a overlay (`mgFallback` → `clientLost`). New host holds the sim (`mgHolding`, ≤ 6 s) until players rejoin via
  `hostRejoin` (`d.mg` → quiet, `start` `mg:1|2` → client `mgResume` keeps its state), then "X YENİ HOST OLDU" + `{t:'mgok'}`; claims the room-code peer id in
  the background (`mgClaim`), public rooms carry `pub/<code>.h` (`GAME_VER` 16, `clientJoin` falls back to it, `pubProbe` hosts map). Lobby / agent select:
  `mgHello` gives players / specs their ids back (lobby keys `{t:'mgk'}`), select → lobby. Host identity: `hostId()` (`NET.hid`, lobby `hid`) — never
  hard-code `'h'`. No migration on the end screen (`over`) or without a successor (only bots / spectators): old behaviour. Free-roam mods stop.
  Frozen host (phone in background): a > 2.5 s gap in its 500 ms timer / `visibilitychange` (`mgWoke`) or a `{t:'mgnew'}` from a new host that failed
  to claim the room-code id (`mgAnnounce`) → `mgCheck` asks known human peers (`MG.known`) not talking to it with a throwaway peer (`mgProbe`, `{t:'mgq'}`,
  answered by `mgQuery`); a host of the same match id → `mgYield`: byes its remaining clients towards it, stops the loop, leaves `pub/` alone and
  rejoins as a client through 6a (`rjAutoStart`, `A.mg` → hello `mg` → `start` `mg:1` keeps state; ranked not a leave). Newest host always wins.
- Bots (phase 7, `src/05b_botplan.js`): `makeRoundPlan` picks a different plan every round from `S.botMem.h` (last 6 rounds: site, strategy,
  win, planted site): attackers HIZLI / TOPLU / BÖLÜNME / YAVAŞ / SAHTE (`plan.strat`), lost site avoided, same strategy rarely twice; each attacker
  gets its own route `plan.r[id]` (via point → stage point with a wait `'x'` exec / `'f'` fake / `'L'` lurk → entry), `botAtkRouteGoal`, early exec
  when a teammate dies (`botPlanCheck`); defenders get varied setups (2-1-2, 3-2, stack on the recently hit site), random holds from `BOTNAV`
  (per-map candidates: via / stage / hold, cached by `MAPDATA`), one may push for info (`plan.push`), re-pick a hold after contact. Humanlike
  movement in `botAct`: corner glances (`botGlance`), sweep while holding, walk when sneaking / crowded (`botCrowded`), keep moving when the target
  is very far, switch weapon / sword when out of ammo (`botGunSlot`).
- Houses (`src/07l_houses.js`): `buildHouses` puts theme houses (`HOUSE_ST`) + street lamps / fences + an outer ground ring outside every map's
  border (mesh `houses` / `housesEm`; like other decor NOT drawn on low graphics — software / weak GPUs; windows are single quads to keep it light;
  visual only, seeded by map id).
- Camera room (`src/01e_camroom.js` logic, `src/07m_camroom.js` view): `camRoomCarve` hollows the centre block (`m.centerBlock`) of every map into a
  6×4 room with a west and an east door (`CAMR`, `CAMMASK`; bot points / spawns / heal orbs avoid it, A* adds cost); `camRoomCams` mounts ~7 cameras
  (A, B, mid, entries, spawn exits). `camNoPvp(p)`: no damage to / from players inside (`damage`), no firing / sword (`updateCombat`), no abilities
  (`useAbility`). Client-only view `CAMV` (enter with the use key / touch KULLAN / pad ↓ inside the room, switch A/D ←/→ click / joystick / L1 R1,
  leave use / ESC / ○); `render` swaps the viewer for `camvViewer`, HUD `drawCamHUD`. Cameras can be SHOT: `camShot` (called from `traceBullet`, host only,
  same floor, needs a pitched shot) sets bit `S.cb` (snapshot field `cb`, event `camx` → `camBreakFx` sparks + 'zap'); a broken camera shows NO SIGNAL in the
  camera view (`UIS.camDead`), is marked ✕ SİNYAL YOK in the list, is drawn dark without its red light, stays broken for the rest of the MATCH (`newState` resets).
- Map generator must be deterministic on every device: the grid is NOT sent over the network, every browser builds it from the seed. Never use `sort(() => R() - 0.5)` (comparison order depends on the browser and even on JIT warm-up: players saw different maps) — use `shufR(arr, R)` (01b); section 20 checks it.
- Two-floor map PLAZA (`src/01f_floors.js` logic, `src/07n_floors.js` drawing; map entry has `floors: { vw, vh, fl }`): one floor is generated with
  `genBigMap` (spawn size `gen.spawn`) and copied twice side by side in the grid — left half = UPPER floor (B removed, A stays), right half = LOWER
  floor (A removed) — so the grid stays A↔B mirrored. PLAZA uses `gen.siteMid`: the site replaces the mid room in the CENTRE of each floor (`genBigMap` → half A / half B, `genFloors` makes it all A upstairs, all B downstairs; the 8×8 centre block stays inside the site, the camera room is carved into the lower floor's one, no ORTA label). `FLR` (null on other maps): `split`, `off` / `ox` (upper → lower shift), `fl` floor height
  (= `WALL_H`), per tile `rmp` / `rx` / `base` (ramp / ground height, `flGround`), `ceil` (lower floor ceiling), `port` (stair door tiles). Stairs
  (`flTower`, 4: two in each spawn) are ramps on the lower floor (the upper floor's stairwell holes `T_HID` count as wall for the buy-phase spawn barriers); the 2-tile band at the top exists on both floors and stepping on the door tile
  moves players / projectiles to the other floor (`flPortal`, x ± off, jz ∓ fl). `raycast` follows door tiles (`RC.ox` / `RC.oz` / `RC.cr`) and is
  cut by the ceiling / ramps (`flBand`); `losClear` / `seesPoint` / `visibleFPS` / `canSee` use the apparent position (`flShift`); `traceBullet`
  splits the trace per floor; A* / `bfsFrom` jump through doors; bots steer to apparent points (`flApp`). Drawing: `QR` / `worldToScreen` / the
  camera move upper-floor positions onto the lower floor (`GLX.flx` during `render3D`; static meshes in `FL_MESH` shifted in `mkMesh`), per-tile
  floor, ceiling + lamps, stepped stairs (`flBuildMeshes`), minimap shows the current floor (`flMiniBounds`). Any new code that compares positions
  of two players or casts rays between them must go through these helpers (other maps: all helpers are no-ops).
- In-match music (`src/08q_ytmusic.js`): main menu ONLY, small round ♪ button top-right (`#btnYt`) → panel `#ytOv` (not in Settings any more):
  account note `#ytAccNote` only (an embedded player cannot be given an account; it uses the browser's YouTube login, so Premium = no ads where
  third-party cookies are allowed — Chrome / Edge, not Safari; the game cannot see the account, its name or Premium status — the YouTube API has no
  Premium field — so the old "YOUTUBE HESABINI BAĞLA" button that only opened youtube.com was removed at the owner's request) + 3 YouTube links (`ytId` parses watch / youtu.be / shorts / embed / live /
  music links), on/off + volume, saved as `spk_yt` {on, l, v, i}. In a match a VISIBLE 200×200 YouTube IFrame player `#ytBox` sits bottom-right (desktop: just
  above the ammo panel, `78·hudScale + 8` px; touch: TOP-right corner with the caption below it (`.yttop`), every right-half touch button at the same height is shifted left together with CSS `translate` by `ytShift`, and the kill feed moves left by `YTM.feedOff`);
  song name + artist above it (`ytMeta` from `getVideoData`), ⏭ / ✕; keys `mus` (8) / `musN` (9), pause-menu `#pmMus`. YouTube rules: the player is never hidden,
  covered, shrunk or audio-processed (so NO reverb, no speaker routing) and must not play in the background → `ytWant()` hides + pauses it while any overlay /
  pause / settings / end screen / cinematic is open or the tab is hidden; ended / unplayable videos skip to the next. Only the listener hears it; `p.mu`
  (client `{t:'mu'}` → host, snapshot field `mu`) draws headphones + rising notes on that character for everyone (`drawCharacter`); while it plays the game's
  speaker music (`MUS`) is muted locally. When the match ends (`over`) or the player leaves the match the player is DESTROYED (`ytKill`, fresh
  `#ytFrame`), the next match builds a new one. Tests mock `window.YT` (section 9: desktop, phone layout, 2-browser sync).
- Day / night (`src/07o_tod.js`): host picks per match `cfg.tod` (1 day, 2 night, ~35 % night; `todRoll` in `launchGame`; NEON = `alwaysNight`,
  parkour / range always day), sent in `start` so clients / spectators / rejoin / new host agree; `nightOn()`. Day: every theme has a sun
  (`todDayOf` adds one to MERKEZ / VOLKAN / UZAY), soft 2D halo + gentle glare when looking at it (`todSunGlare` in `render3D` → `todGlare` in
  `drawScreenFX`; blocked by walls via sloped `raycast` and by the PLAZA lower-floor ceiling). Night (`todNightOf`): dark sky mesh `skyN` (stars, moon,
  dim clouds), amb 0.36 / dif 0.2, darker shorter fog, and a head lamp: world shader uniforms `uHL` (pos + strength) / `uHD` (dir + cone cos) light
  only a ~980-unit cone in front of the viewed player (`todLampSet`); everyone else's lamp + faint beam drawn in `drawCharacter` (`todLamp`).
  Bots at night spot far enemies only in their own lamp cone, when the enemy's lamp faces them or right after a shot (`todBotSees` in `perceive`).
- Grenades (`src/03j_nades.js` logic, `src/07p_nades.js` drawing): shop section BOMBALAR — HE ¤300 (max 1), flash ¤200 (max 2), molotov ¤400 (max 1);
  `p.gr = [he, fl, mo]`, `p.gk` selected (snapshot fields `gr` / `gk`), lost on death / economy reset. Slot 4 (`curW` → pseudo weapon `WEAPONS.nade`,
  hidden; `switchSlot(p, 4)` = take / next type; `nextSlot` includes 4 for the touch / pad swap button). Left click throws far, right click short,
  pitch changes the distance; projectile type `'nade'` (`PROJ.nade`: bounces with damping, lands at `data.fz` then rolls; `pj` carries `k` / `fz` / `h0` /
  `fu`, host migration restores the fuse). HE: 1.6 s, r 330, ≤ 98 dmg, needs LOS; flash: 1.4 s, blinds EVERYONE looking (teammates / thrower too) by
  angle + distance, walls / smoke block; molotov: area `'molo'` (r 120, 7 s, 40 dps, `nadeFireTick`). Team damage follows `ffOn()`. Event `'nt'` = throw
  animation. Bots buy (`nadeBotBuy`) and throw at last-known enemies / the site / a planted bomb (`nadeBotUse`, quick-throw without slot 4).
- Display/audio prefs (`src/08g_prefs.js`): crosshair styles + preview, FOV, HUD scale, colour-blind palettes
  (team colours always come from its palette helpers and CSS vars `--ally` / `--enemy`), per-category volumes
  (`spk_vol`, gain chain in `src/02_audio.js`).

- Player safety (phase 8.1): `src/02q_safety.js` (logic) + `src/08r_safety.js` (UI, overlay `#sfOv` in `PAD_OV`). Session mute `SF.m[key] = {v voice, c chat}` (key = `u:<uid>` or
  `n:<name>` for guests; `sfVoiceOff` in `VC.play` / `gainFor`, `sfChatOff` in the HUD 'chat' event and `lobbyChatAdd`; radio lines are hidden only when BLOCKED). Permanent block list `spk_block` + profile
  field `bl` = `[{u, n, t, x?}]` (`x: 1` = unblocked tombstone, newest `t` per player wins, merged by `sfMerge` in `SHOP.cloud`); blocked players' friend / join requests are dropped in `02f`. Match players carry
  `p.uid` (roster field `uid`), lobby `specs` too. Reports: `rep/<id>` = `{by, u, n, r: hile|kufur|bozma|ad, m, c, t}` — queue + limits (1 per player per match, 5 / hour) in `spk_rep`, retried every 2 min; OZN reads / deletes
  them in the admin panel (`sfAdmLoad`). Profanity filter: `SF_WORDS` patterns (`=` whole word, `^` word start, `*` anywhere, `i` = i / ı, `İ` = only i) on a same-length normalised copy (`sfPlain`), `sfShow(text)` at display time
  (setting `PREF.pf` / `spk_pf`), `FR.validNick(n, true)` / `sfBadNick` for NEW names only (old accounts can still log in).
- Firebase rules that the owner still has to add are kept in `tools/firebase_rules.json` (new paths only: `lb`, `rep`, …; merge them into the existing rules, never replace the whole file); `tests/fbmock.py` implements the
  same rules, switched off until `/lbmode?on=1` / `/repmode?on=1`. Until a rule is live the UI says so (leaderboard "yakında", reports wait in the queue).
- New weapons (phase 8.3): `mpist` Çakal (machine pistol), `pump` Boğa (shotgun: `pel` pellets, `dmg` per pellet; `fireWeapon` traces each pellet, `PEL` collects damage per target → ONE `damage()` call, event `sh` carries the other
  impact points in `pl`; no wallbang), `lmg` Ayı, `dmr` Şahin (scoped semi-auto). Adding a weapon: `WEAPONS` + `WEAPON_ORDER` + pen list (`01_core`), `SFX` + `SND_CAT` (`02_audio`), `GUNM` box preview (`07b`), `GUN_STYLE` (`07g`) and a model —
  `src/07q_guns.js` builds models in code (`GUN_SHAPES`: `'p'` bevelled side polygon, `'x'` / `'z'` cylinders, roles main / dark / acc so every skin works) —, bot buying (`05_bots` `botBuy` / `botAct`), `GG_ORDER` (gun game), `EN_EXACT` type
  name, help text (TR + EN), bump `GAME_VER`.

- New modes (phase 8.4): `src/03l_modes2.js` — `MODE_IDS` / `MODE_NAMES` (single source of mode ids; `modeOf` uses it), `bombMode(m)` = classic-type modes (`bomb`, `w2`, `kb`; `bombOn()` is true for all three, ranked only for `bomb`).
  TAKIM DEATHMATCH `td` (arena mode: team kills `S.arena.sc`, limit `kl` = 12 × team size, no agent select), 2'YE 2 `w2` (team size 2, 12 rounds, ONE open site `cfg.os` — `siteAt` returns null on the closed one, bots plan only for it;
  `w2Fit` balances humans 2 + 2, extra humans become spectators; `lobbyMax()` = 4), KISA BOMBA `kb` (7 rounds max, first to 4, sides swap after round 3, `kbRound` gives everybody the same random weapon `S.kw` + 50 armor + full abilities;
  no store / timeout / surrender). A new mode needs: `MODE_IDS`, `#spMode` + `#lbMode` options, `XP_MODE` + `PG_MODES` + `PG_MODE_N`, `rjLeftMs`, `tbModeHidden`, help (TR + EN).

- Interactive training (phase 8.5): mode `tu` (single-player only, own tick `tuHostTick` when `S.tu` exists, `endRound` returns at once, not in `PG_MODES` → no XP / gems). `src/03m_tutor.js`: `TU_STEPS` (9 steps: `n` / `d()` texts `[tr, en]`
  with the key of the current input device, `st` setup, `ck` → progress 0..1, optional `en` on leave), target dummies `p.tud`; `src/08s_tutor.js`: menu button `#btnTut`, first-visit banner `#tuBan` (`tuSuggest`: no `spk_tut` and never
  played), top panel, world marker + arrow + minimap dot, pause-menu `#btnTuSkip`, end overlay `#tuOv`. Saved in `spk_tut` (`done` / `skip`).

- Match replay (phase 8.6): `src/07r_replay.js`. Recorder `RR.r` (started in `uiStartGame`, `rrTick` from `kcRecord` at 10 Hz on host AND clients / spectators, `rrEvent` at the top of `handleEvent`): per player 8 × Int16 (`RR_F`), world
  changes `W` (phase, score, bomb, areas, deps, temp walls, corpses, arena, K/D), events `E` (`RR_EV`), shots `sV`; not in pk / fr / tr / tu, ≤ 45 min. `rrFinish` (after `uiShowEnd`) → memory `RR.last` + gzip into IndexedDB `nova_rp` (last 3;
  id = match-history entry id `RR.hid`). Player `RP`: builds its own `S` (`G.mode = 'rp'`, `G.myId = '__rp'` → `specOn()` true, spectator camera / HUD), `rpSeek` / `rpAdvance` / `rpRate`, bar `#rpBar`, buttons `#btnEndRp` and İLERLEME → İSTATİSTİK
  history detail. Opened from the end screen the live match keeps running: `RP.live`, `rpSwap` / `rpLive(fn)` put the live `S` back for the network step; `relobby` / `start` / `bye` / lost connection close the replay. New world state that should
  appear in replays must be added to `rrWorld` + `rpWorld`.

- Clans (phase 8.7): `src/02r_clan.js` (logic `CL`, actions return `'ok'` or an error text) + `src/08t_clan.js` (PROFİL → KLAN tab). Firebase `cl/<TAG>` = `{n, o founder, m {uid: nick}, q join requests, i invites}`, own tag `users/<uid>/p/cl`
  (separate PATCH, synced in `clSync` every 15 s, clan data every 2 min); invites / acceptance also go through the inbox (`t: 'cli' / 'clo'`). Tag = 2–5 × A–Z 0–9 (`clTagClean`). **The `cl` rule is not live yet** → reads denied → `CL.gs = 'off'` → "yakında"
  (mock: `/clmode?on=1`). The tag travels as cosmetic `ct` → `p.ct`; always draw player names with `nmT(p)` where the tag should show. Founder: accept / reject / kick / disband, any member can invite (also from the lobby ⋯ popup).

- Tournament (phase 8.8): `src/03n_tourney.js` (host logic, state `NET.lobby.tn` = `{on, id, k kind '14' / '18' / '24', ts, n, hn humans, T entrants, B matches (n − 1, first round … final), cur, ph show|play|done, at, ch}`, sent in the lobby view as
  `tnView` with `left` seconds) + `src/08u_tourney.js` (lobby select `#lbTn` → `cfg.tn`, bracket screen `#scr-tn`, HUD tag, winner banner). `tnStart` draws, `tnTick` (250 ms, host) starts the next match after the countdown and 4.5 s after a match's `over` calls
  `tnOver` → `hostBackToLobby`. Match = `launchGame` without agent select, mode `kb` with `cfg.tn: 1`, `cfg.tw` rounds to win (2, final 3), one site `cfg.os`, `cfg.tni` [stage, name, name]. Lobby players not in the roster watch (clients: `NET.spec`; the host
  itself: `tnWatch()` inside `specOn()`). Bot–bot = draw, left = walkover (`tnResolve`). `tnLive()` = skip the normal end screen; no gems / XP / stats / replay. Champion: title `sampiyon` + card `c16` (`tnReward`, ≥ 2 humans). Host migration keeps it going (`tnTake`, `tnHello`).
  A tournament room is never public.

- Trading (phase 8.9): `src/02s_trade.js` (logic `TK`, messages `{t:'tr'}` relayed by the host between two logged-in lobby players: ask / yes / no / of / cx / ok / x / out / in) + `src/08v_trade.js` (overlay `#tkOv`, opened from the lobby ⋯ popup). Item keys `'ws:w1'`; Battle Pass items
  (`bp`) and items the other side owns are refused; both sides ≥ 1 item, level ≥ 3. Both confirm the same hash → each side first REMOVES its items (ledger entry `p: 1` in `SHOP.prof.td`), sends `out`, and adds the received items only after the partner's `out` (`p: 0`); missing `in` → Firebase
  inbox `t: 'tro'`; nothing for 2 min → items given back (`p: 2`, a late `out` still completes). `tkMerge` (in `SHOP.cloud`) applies ledger entries so an old device profile cannot bring traded items back — any new code that removes owned items needs the same care.

- 3D lobby room (phase 9): `src/03o_room.js` (logic `RM`), `src/07s_room.js` (meshes / textures built once, two render passes: space, then interior; HUD), `src/08w_room.js` (enter / exit, input, phases, loading screen, translations), `src/08x_arcade.js` (`ARC`, 4 games in `ARC_G`,
  bests in `spk_arc`). `uiShow('scr-sp' | 'scr-lobby')` → `rmScreen` enters the room; `UI.screen` stays the same and body class `rmwalk` only HIDES the lobby screen, so all lobby code keeps working (`RM.panel` = rules screen open, `rmWalk()` = walking). No `S` / map is used: own
  collision (`RMG`, `RM_BOX`, `RM_CIR`, `rmStep`), own characters (`rmMk`, `p.rm` = no gun in `drawCharacter`), solo room has 4 decorative bots. Net messages `{t:'rm', k}`: p position (10 Hz), s everyone, q take-off phase (`el` elapsed), e emote, a / b arcade bests, g PONG duel (relayed).
  Take-off `RM.seq.ph`: idle → board (door opens, ≤ `RM_T.board` 25 s, outsiders are teleported in) → close → drift (≥ 10 s and ≥ 4 s after agent select; `selStart` runs here) → load (black `#rmLoad`) → `launchGame`. Always start matches through `rmStart(players, cfg)` (falls back to
  `selStart` when the room is off); `selFinish` hands over to `rmGate` while drifting. `rmBusy()` must be checked wherever `NET.sel` means "already starting". Players whose room is off (`spk_room` = '0', no WebGL) send no position and are not waited for. Tournament matches launch directly.

- Languages (`src/02e_lang.js`, dictionaries `src/02v_lang_fr|es|ru|zh.js`, UI `src/08y_lang.js`): the source text is Turkish; English = `EN_EXACT` / `EN_FRAG` / `EN_RULES`, the other four = `L10N[lang]['<trimmed Turkish>']` + `'§' + <LX_RULES template>` (missing → English) and
  `L10N_HELP[lang]` (help page, missing → English help). Inline two-language strings use `L2(tr, en, args)` / `tuT`. New visitors start in English, existing players without `spk_lang` stay Turkish; after SIGN-UP `#langOv` asks the language, then `tuAuto()` starts the training. A new Turkish string needs its English entry AND the four
  dictionaries. Text that is upper-cased / wrapped for the HUD must be translated BEFORE wrapping (`tl(...)`, `langLoc()`).
- Evening mode: `cfg.ev` (lobby `#lbEv`, host only; single-player `#spEv`, saved as `spk_ev`; in the match `#btnEv` in the ESC menu → `setEvening`, snapshot field `td`) decides day / night in `todRoll` (random only when `cfg.ev` is undefined); the 3D lobby room dims too (`rmDark`, `RMV.dk`). Not in ranked; NEON always night, parkour / range / training always day.
- ALL CONTROLS screen (`src/08z_keys.js`, `#kyOv`, data `KY_L`): opens after the training (before `#tuOv`) and from Settings; keyboard / touch / controller variants, pressed buttons light up their card. A new key action in `KB_ACTS` needs a row there (section 14 checks it).

- Map details (`src/07t_details.js`): `DT_KIT[theme]` (PLAZA = `plaza`, MERKEZ = `merkez`) = 16 atlas cells drawn with `DP` / `DA`, coping + skirting colours, `big` / `sm` wall items (`DI` helpers, local coordinates d = out of the wall, y, z = along the wall), `top` (hung across corridors), `fl` (floor decals),
  `amb` (particles). `dtRuns()` cuts the walls into straight runs (skips crates, low cover, ramps, the camera room, tiles with a prop / reboot station); built lazily on the first non-low render of a map (`dtReset` in `buildWorldMeshes`), meshes `det` / `detE` / `detT` / `detL` / `detF`. Visual only: no collision, items stay
  ≤ ~10 units from the wall and anything hanging stays above 79 (head height). A new map theme needs its own kit.
- PLAZA shops (`src/01g_shops.js` logic, `src/07u_shops.js` drawing + city outside): `gen.shops` carves 28 shops (mirrored, both floors), front tiles = `T_GLASS` (solid for movement, transparent for sight / bullets). Glass breaks by bullet (`glSegment` in `traceBullet`), sword, blast,
  thrown items and running into it (`glRun`, client sends `{a:'gls'}`); state = bits `S.gl` (snapshot field `gl`, event `gls`, replay), new every round, in arena modes after 45 s.
- Interactive items (`src/07v_interact.js`): wall items of `07t` (`IT.D`) and floor props of `07b` (`IT.P`, index ≥ 5000) keep their vertex range in the big mesh; table `IT_K` (name, reaction to a bullet, reaction to USE, colour); host event `dec`, client act `{a:'dec', i}`. Visual only, no collision change. The owner asked for FEW decorations: keep 150–600 items per map (section 20 checks).
- Living quarters + story 1 "SON KOPYA" (phase 10; single-player and, since phase 11, co-op): corridor, cafeteria, dormitory, gym north of the 3D lobby room (`RMW`, `RM_RECT`, `RM_PASS`, `rmZone` in `03o`, drawing `src/07w_wing.js`); `stGate` (`08za`) = loading screen before the station when SINGLE PLAYER is pressed (`rmCan()` false → classic screen at once).
  `src/03p_story.js`: `ST` (mysterious door; in a room only the admin opens it, state `ST.md` / `ST.mgo` goes to everybody as `{t:'rm', k:'st'}`, each browser plays the scene locally, the host accepts for all; dark room, hooded man, subtitles `SUB`, choice `#stAsk`), texts as `[tr, en]` pairs (other languages from `L10N` by the Turkish text), mission mode `gv` (`S.gv`, own tick `gvTick`, counted by `arMode()` as an arena mode: no shop / abilities / XP / gems / replay) on UZAY ÜSSÜ at night:
  0 generator → 1 three cores → 2 charge → 3 escape (timer) → 4 boss CERRAH (`src/03q_boss.js`, drawing `07x_boss.js`, bullets hit it through `bsHit` in `bulletHits`; HP kolay 9000 / normal 15000 / zor 22000 × (1 + 0.65 per extra player), aim `BS_AIM` leads moving targets via `bsLead`) → 5 the man's face → 6 gate → ending cinematic (`src/08zb_end.js`, `FN`, screen `#scr-fin`) → `#gvOv`. Enemies = copies of the players (same look, name + number); dying = next copy.
  Co-op: all humans are on team 0 (`gvRoster`, `gvHum`), `cfg.mode = 'gv'`; the host runs `gvSim`, clients get `gvSnap` / `gvApply` and events `gs` (speech) / `gf` (effects) / `fin` (kill count is `kl`: `k` is the event type), holding USE counts per player (`gvHoldTick`), host migration restores it. The ending runs in every browser (`gvLobbyIdle`, `fnAbort` when the room
  moves on). Lobby-only mode ids `gv` / `gv2` are converted by `modeCfgFix` (story 2 = `cfg.s2`); options appear after the story was found / finished (`stModeOpts`).
  Speaker music in the mission = `MUS.scary` (same songs at 0.42 speed, music box, tape dips); the boss fight has its own song (`SCORE`, below). Record `spk_gv`, title `sonkopya` (cloud). After the ending `gvDone()`: the SINGLE-PLAYER station is quiet (no bots, coffee / vending off, other notes, dark room lit with empty tanks, robe replays the story); starting games and the arcade keep working. Multiplayer rooms never change.
- Story 2 "SON DÜDÜK" (phase 11): `src/03r_deep.js` (logic), `src/07y_deep.js` (drawing / HUD), `src/08zc_end2.js` (ending). `SD` = the ONE real door among the ~390 decorative ones (ORMAN TAPINAĞI = `tapinak`, south wall of A SUNAK; `sdItem` finds the `07t` wall item there or a synthetic one on low graphics); USE opens it (`S.sd`, event `sd`), USE again asks
  (multiplayer: vote kind `'dw'`) and the match turns into `gv` with `cfg.s2`. Not in ranked / tournaments. Map KAT SIFIR = `DWM` (own grid; FLAT for all logic, the height `dwH(x, y)` exists only in drawing: `GLX.dw`): ~60 s of stairs → depot of unexploded bombs with Sessizler (blind, hear running; never die) and 3 wires → model table puzzle (12 maps,
  ascending round numbers, positions from `S.gv.pz`) → clock hall, first bomb, the Hakem rewinds the round unless his whistle is shot → he gives the last whistle → ending with every player (`FN2_SAY`). Title `sondudug`.
- Story music (`src/02w_score.js`, `SCORE`): synthesised songs, no files: `boss` (layers by boss phase), `bosse`, `home` (return to Earth), `fin` ("SON": long chords), story 2 `deep` / `clock` / `calm2` / `home2` / `fin2`; `SCORE.want()` picks the song from the game state, volume = music volume, `MUS` is silent meanwhile. Filter params are k-rate (CPU).
- The Surgeon teleports (phase 12, `src/03q_boss.js`): `BS_TP` seconds per phase between teleports, wind-up `BS_TPW`, attack kind `'tp'`; mostly to another room of the map (`bsSpot`, `B.far`: only needles until somebody sees him, after 24 s he comes to the player), sometimes next to the player. The new place becomes his arena (`B.cx / cy / R`).
- Stories 3–5 + GRAND FINALE (phase 12). The owner's rule: every ending is its OWN mission on its own map and 3–5 have nothing to do with the Surgeon; all of them (also the finale) work alone and in a room. `gvStart(k)` / `gvCfg(k, diff)`: k 0 story 1, 1 story 2, 2 finale, 3–5 stories 3–5 (`endK(e)` = ending number → k); lobby mode ids `gv3`–`gv5`, `gv6` = finale (`modeCfgFix` → `cfg.sk` / `cfg.gf`).
  `src/03t_quests.js` (logic) + `src/07z_quests.js` (drawing, HUD): 3 "8. KAMERA" (NEON, stealth; entrance = look through all cameras in a match's camera room → an eighth one `Q8`), 4 "YILDIZ YAĞMURU" (BUZUL, defence; entrance = 1000 points in the station's METEOR arcade, `Q_REC`), 5 "SON ŞARKI" (HURDALIK, search + melody; entrance = listen to the spawn speaker three times, then at the one
  on HURDALIK). Shared engines `qCam*` (light cones), `qMet*` (meteors; bullets via `qMetShot` in `traceBullet`), `qMel*` (melody pads); changing state `V.q`, places `V.P`. In a match everybody votes (`'dw'` with `q`). Found stories = `spk_gv.f`.
  `src/03s_ends.js`: table `ENDS`, records `spk_gv.e` (+ a title per ending, cloud), finale logic `gf*`: wake three copies (allied bots m0–m2) → camera box → melody lock → meteors → Referee's whistle calls the Sessizler → the Surgeon's copy with everybody's help (`gfHelp`) → talk → put out the core. `src/08zd_ends.js`: cinematics of endings 3–6 (`EN_FIN`), ENDINGS screen `#scr-ends` (menu button `#btnEnds` after the first ending; finale card unlocks at five).
- Epilogue "10 YIL SONRA" (`src/08ze_epilogue.js`): İSTASYONA / ODAYA DÖN on the finale's result panel → `epStart(next)`: music cuts dead, black, "10 YIL SONRA", he takes the agent mask off, family, drive, black cars, "sana ihtiyacım var…", THANK YOU FOR PLAYING / NOVA 2 SOON, button `#epBack`. Scenes `FN.ep.s` 0–6. People: `EP_P` + `epMan`; faces in `src/08zf_face.js` (sculpted mesh `epSurf`, skin painted on a canvas `epSkin`, hair / brows as
  single strands `epTuft`, eyes `epEyeTex`; built one per frame behind the black screen, queue `EPB`). The faces are fictional.
- The 3D lobby room is white with a hospital palette (white, light grey, mint, sky blue) but a wide hall, not a corridor; signs / posters `RM_SIGNS` + `rmSigns`, evening lamps `RM_NL`.

## Daily health check (scheduled task, 12:00 Europe/Istanbul)
1. Run `python3 tests/check.py`.
2. If it passes: change nothing, push nothing.
3. If it fails: find the root cause, fix it in `src/`, rebuild, rerun until it passes, then commit and push.
   Fix only what is broken — no new features, no balance changes, no visual changes.
4. If it cannot be fixed safely, do not push; report what is broken.
- STADYUM (phase 13, map 12): opens after story 2 (`lock: 2` in its `MAPS` entry → `mapOpen(i)` = `endHas(2)`; pick maps only through `openMaps()` / `mapOpen`, in a room the OWNER's unlock counts: `mapCfgFix` writes `cfg.ul`, clients ask `lobbyMapOpen`; locked maps stay visible but disabled in `mapLocks` and on the vote cards).
  `src/01h_stadium.js`: hand-made, mirrored grid (no random numbers): pitch `STP` in real proportions, penalty areas = sites A / B, goals carved into the wall (site tiles), camera room in the centre circle, both spawns and all tunnels UNDER the stands (`stCover(x, y)` = roofed: camera clamp, no sun, muffled sound). `stOn()` = this map is loaded.
  `src/07zs_stadium.js` (visual only): bowl of two tiers built from rings (`stRing` / `stBand`), ~12 500 spectators as quads from a 32 people × 2 poses atlas (`stFan`; pose switch = texture offset `to`), 24 sectors × 2 groups that hop with the beat (`CROWD.vis`), Mexican wave, flags, LED ribbons, ads (fictional brands only), score cube (`stScore`), goals, lines,
  minimap lines, intro flight (`stCine`). Touch = spectators in pairs, low graphics = one textured slope. Nothing of the stands may go below `WALL_H` inside the map rectangle (tunnels). Night = floodlights (`THEME.night`, `THEME.flood`: bots see normally).
  `src/02x_crowd.js` (`CROWD`): no speaker on this map (`MAPDATA.speakers = []`, `MUS` off); the stands shout the same three songs (`MUS.TRACKS` by round, 100–108 bpm, samba drums, key goes up every cycle). The crowd is NOT made of single voices (the owner said an earlier version sounded like one person shouting and was too loud):
  `pad` / `roar` write the power spectrum of hundreds of detuned people (harmonics × vowel formants) and turn it into an endless loop with a random-phase inverse FFT; every stand and every note starts at another place of the buffer, so all sources are independent. Six stands (`CR_SEC`): song / amb gain → delay → air low-pass → `PannerNode` (HRTF, touch equalpower)
  + one hall convolver; near stands louder and brighter. Under the stands the sound comes from the nearest exit along the corridor (`ways` BFS, `from`). Ducks on close gunfire (`gun`) and when a team has one player left (`hush`). Keep it quiet: about 0.045 RMS in the buy phase, 0.025 live, 0.07 at the goal. Reactions in `event(ev)` (called from `handleEvent`).
  Song = music volume (silent while YouTube plays), murmur + reactions = effects volume.
- SUNLIGHT (phase 14, `src/07zt_sun.js`; Settings → GÜNEŞ IŞIĞI VE GÖLGELER, `spk_sun`; unset = on except low graphics, turns itself off after 8 s of < 30 fps at the lowest resolution): real shadows in daytime matches. The shadow map is an OBLIQUE projection along the sun onto the ground; a texel stores the greatest height the ray passes
  (RGBA-packed). Static world (meshes with an identity matrix) is drawn once and again only when the mesh list changes; players / moving things go into a small second map around the camera every frame. Under a roof (`stCover`, camera room, PLAZA lower floor) the ambient light opens up (`SUN.in`). Shader: `#ifdef SUN` in `FS_SRC` (07a), shared functions `SUN_GLSL`.
  Programs: `GLX.base`, `GLX.mkProg(def, fs)`, `glUse(P)` (resets the uniform caches). Off at night, in KAT SIFIR and scenes without a sun. Hidden enemies cast no shadow (only what `drawCharacter` draws is in the list).
- ULTRA GRAPHICS (phase 14; Settings → KALİTE → ULTRA = `spk_gfx` 'high' + `spk_ultra` '1'; default off, nothing is compiled while off). `src/07zu_mats.js`: every wall / crate / low cover / floor material is a GLSL function `M(p)` → height, roughness, cavity, metal (or glow) + colour; `ULT_SET[theme]` picks four per map (a new map theme needs its own set; `null` = keep the old texture).
  `src/07zv_ultra.js`: `ulMats` bakes them on the GPU (2048², touch 1024², tests `window.__ultN`), one per frame, old textures until ready; scene shader `UL_FS` (parallax, normal mapping, GGX, sky reflection, bounce light, soft shadow edges, head lamp with relief, 4 lights taken from the brightest additive effects, water / toxic / lava, tree leaves, flames, smoke) — `ulItem` chooses the
  mode per queue item (`uNM.x`: 1 vT material, 2 floor, 3 water, 4 lava, −1 static detail, −2 moving things / weapon); full-screen sky `UL_SKY`; frame = HDR target → `ulMid` (SSAO, screen-space reflections for floor + water, reflectivity in the alpha channel, sun shafts) → transparents + weapon → `ulEnd` (bloom, tone mapping, FXAA + sharpening).
  Setting YENİ DOKULAR (`spk_tex`, `texPref`; unset = on only in ULTRA, '1' = at every quality, '0' = old textures even in ULTRA): outside ULTRA `txSet()` hands the baked colour maps to the old shader (`it.ts` = uv scale `uTS`, negative = alpha is the glow mask; floor through the detail texture; STADYUM's pitch keeps the old one).
  Never leave a texture of the current target bound (`ulUnb`, feedback loop). Any error → `ulFail` (`ULT.bad`) → HIGH for the session. Not used in parkour, KAT SIFIR, the 3D lobby room and the ending cinematics. Visual only: smoke keeps its opacity, hidden enemies stay hidden.
- Liquid glass menu (phase 14, `src/08zg_glass.js` + the LIQUID GLASS block at the end of the CSS in `template.html`): every button of `#scr-menu` and `#scr-play` (`LQ.el`). `--t` / `--ta` = tint. Chromium only (`body.lqr`): an SVG displacement filter per button (`lqMap`, rebuilt by a ResizeObserver when the size changes) inside `backdrop-filter` bends the live 3D
  background at the rim; other browsers and phones get blurred glass, low graphics (`body.lql`) no backdrop filter. `::before` = rim light, `--mx` / `--my` follow the pointer. A new menu button gets the look by itself; its `::after` stays free (XP bar).
- Main-menu corner (phase 15): `src/02y_daily.js` (logic) + `src/08zh_hub.js` (UI). Small icons `#mTop` (friends / daily reward / news) and ONE deal card `#hbDl`; everything else opens in the overlay `#hbOv` only after a click — the owner said an earlier version felt like too many pop-ups. Login reward `DY_R` (7-day streak, profile field `dy`
  merged by `dyMerge`), daily bundles `dealsFor(day)` (same for everybody, 30 / 40 / 50 % cheaper, store tab `'dl'`), news list `NEWS` (add an entry for every big update), menu song `SCORE` `menu` (`spk_mm`, plays only when `mmWant()`).
- Settings (phase 15): five tabs `#setTabs` → `.setp[data-p]` (gen / gor / ses / xh / knt), short label + ⓘ for the long explanation, rarely used parts in `<details class="setd">`. A new setting must go into the right tab, with its note as `.note` (becomes the ⓘ text).
- Phone HUD (phase 15): kill feed at 0.78 scale, max 3 lines, names cut by `cutName`; death info = thin strip `drawDeathStrip` (no big report); `body.tdead` hides the combat buttons while dead in round modes.
- Ending scenes (phase 15): `RM_HULL` (03o) = outer boxes of the station, used for drawing AND for the capsule paths; 42 capsule doors `RM_BAY`; `fnCapPath` / `fnBez` (08zb) lead each capsule from its own door around the station to Earth (`FN_ER`). Landing places `fnLand()` avoid houses `FN_HS`, trees `FN_TR`, people and the camera; capsules that would disappear behind a roof
  stay in the sky. Epilogue street `epStreet` / `epDrive` (08ze, the car follows its rear axle). After moving anything in these scenes run section 31.
- Station west wing (phase 15; layout + collision `03o`: `RMX`, `RX_R` (zone = 10 + index), `RM_PASS` with zone ids / door flag / floor, `RX_BOX` / `RX_CIR` / `RX_USE`; interactions `src/03pa_west.js` `rxUse`, local only; drawing `src/07wa_west.js`): two corridors, SERA, LABORATUVAR, REVİR, CEPHANELİK, KUPA ODASI (one trophy per ending), SİNEMA, KÖPRÜ, the balcony and, down the
  stairs, the KAPSÜL GÜVERTESİ with the 42 hatches `RM_BAY` (the lower 14 open when somebody is near), REAKTÖR, DEPO. Rooms never overlap in plan, so the height is single-valued: `rmFloor(x, y)` (lower deck −240); `p.jz` stays the jump height, positions on the network are unchanged. `rxVis` = zones seen through open doors, only those are drawn. `rmRoute` = breadth-first search over `RM_PASS`.
  A new room: `RX_R` + `RM_PASS` + meshes in `rxBuild` + a hull box `RM_HULL` + a bot point in `RM_WAY`.
- Footsteps (phase 15, `src/02z_steps.js`): `STEP_FX` (13 surfaces, synthesised), `stepSurf(x, y)` = the floor material in `ULT_SET[map id].floor` (a new map needs one), wet within one tile of water, `STEP_K` keeps all surfaces equally loud so that hearing distance does not depend on the map; `rmSurf` / `rmStepSnd` for the station. Hearing rules (walking = silent, bots) unchanged.
- HOME (phase 16, `src/03pb_home.js` logic, `src/07wb_home.js` drawing): whoever has finished ending 1 starts at home; garden capsule ↔ station (`hmFly`), zones 30 garden + town, 31 / 32 rooms, 33 travelling. In a room the owner's save counts (`cfg.hm`, `lobby.at`).
- TOWN (phase 16): `src/03pc_town.js` (layout `TW_B` buildings, `TW_KIND` furniture + places, roads, A* paths, 104 townspeople `TW_N` whose position is a pure function of the clock `twClock()`, so all browsers agree), `src/03pd_townsay.js` (all texts, 6 languages via `_tw`), `src/03pe_drive.js` (cars, traffic),
  `src/07wc_town.js` (meshes built lazily; `twStatic(ox, oz)` also draws the town in the final landing scene). STADYUM (zone 40) and PLAZA (41) are the real maps without a match (`TWM`). The heroes of finished endings live in the town. The statue in the park centre = the player's own character. `src/03tb_grave.js` is only a stub for a planned seventh ending.
- Scope (`src/07zd_scope.js`): raise animation, glass, zoom transition.
- Textures of home / town / station (phase 16, `src/07ze_tex.js`, only when ULTRA is on): procedural materials per pixel in `TX_FS`, no image files. The material number sits in the unused uv of untextured meshes (u = 20 + `TM.x`): set `_MT = TM.tugla` while building (and back to 0), everything else is guessed by `txTag` (names in `TX_RE`) from colour and normal.
  Scenes set `TX.sc` (1 outdoors, 2 station) before `glFlush`; `txMirror` = planar reflection of the station floor at `TX.h`; `txLamps` = the 8 nearest warm lamps. Any error → `TX.bad` → old drawing. Per item override: QR option `mt` (100 + id = untextured). Gable roofs `rfGable` are used at every quality.
- Day cycle, sleep, ping, map (phase 16, `src/03pf_day.js` + `src/07wd_map.js`): a town day is ~20 min (`TD_T`), the host's clock counts (`{t:'rm', k:'dn'}`); the EVENING setting only moves the town's clock, the station still follows it directly. Lying in the own bed at night → morning when at least half of the players on Earth sleep (`k:'zz'`). At night two thirds of the townspeople sleep at home (`twHome`).
  Ping = the match's key (Z, R3, phone ◆), `k:'pg'`, max 3 per 4 s, 9 s visible. Mini map top-left, TAB / tap / SHARE = whole map with names (`kpMarks`, `kpBase`; a new building appears by itself, its icon goes into `KP_IC`).
- TOWN LAND (phase 16, `src/03pc_land.js`, texts `src/03pd_yland.js`, drawing `twMLand` in `07wc_town.js`): the old grid is only the centre; the border `TW_BD` is an irregular closed curve (`twEdge(x, y)` = distance to it, inside positive), around it winding roads `TW_CV` (`twCrvD` = distance to the nearest centre line), houses placed along them by `twLandB` (seeded, no overlaps, front paths `TW_PN`),
  lake with a walkable pier, farm, forest park, plane-tree square, basketball court. The town also lies at x < 2600 (only where y > 1170): test with `twEarth(x, y)`, never with x alone. The mini map draws all of it from the same data.
- BIG WORLD (phase 17): `src/03pg_city.js` = logic of everything outside the old town rectangle `TWO`: city grid `CY` (blocks `cyBlk(i, j)`, which exist: `cyIn`), 7 towns `CY_TN`, 10 roadless islands `CY_ISL`, peaks, river, bays; every function of the position is seeded (`cyLand0` = distance to the shore, + on land; `cyH` = height).
  **World warp**: all game logic stays on the straight grid, only the drawing is bent: `wpF` logic → visible, `wpI` back, `wpA(x, y, dir)` = common anchor while one person / car is drawn (always clear it with `wpA()`), `WPS.in` = rigid anchor while inside a building, `wpBake` bends static meshes whose name matches `WP_RE` (`cy…`). `GLX.cam` = logic, `GLX.camV` = visible.
  Roads: `CY_CV` centre lines, `CY_CT` types (h highway, r roundabout ring …), `CY_RB` roundabouts; drawing `src/07wj2_roads.js` (lazy chunks), city `src/07we_city.js` (lazy, `cyFree` unloads). `GLX.prim` keeps every primitive except meshes named `/^cy[A-Z]/`. People `src/03pi_folk.js` (`CF`, function of the clock; `twFolk()` = everybody one can talk to), traffic `src/03pn_traffic.js` + `twTraffic` in `03pe`
  (looks ahead along its own path `twBlock`; cars inside a roundabout go first). Interiors `src/03pk_inside.js` (`IN`) / `src/07wj_rooms.js`, clothes `src/03pl_wear.js` / `src/08zi_shop.js`. Menu background = 50 % FPS / 50 % city (`src/08zj_menubg.js`, `window.__mbg`).
- Sea (phase 17): `src/03pn_water.js` (logic) + `src/07wk_water.js` (drawing). `SWM.md` = collision mode while moving (0 water blocks, 1 swimmer, 2 jet ski). `SWM.h` = world height of the swimmer (dive by looking down + forward, jump = up). Jet skis are the entries of `TW_CARS` with `jet: 1` (same boarding / network code as cars). Camera below the surface → `swUnder` (fog, light), reef tiles `swReef`.
- Animals (phase 17): `src/03po_animals.js` (74 species `AN_S`, name in `ad`; placed per cell `anCell`, position = function of the clock `anAt`; fleeing / following only locally) + `src/07wl_animals.js` (all meshes in code: `anQuad`, `anBird`, `anFish`, `anMisc`). They always run away, nobody can hit them. Seen species: `spk_an`.
- Metro (phase 17): `src/03pm_metro.js` + `src/07wm_metro.js`. 3 lines, 20 stations `MT_ST`; a station is an "interior" (`IN.k === 'metro'`, `mtOn()`) under the ground at its real place, height by position `mtFl(u, v)` (platform 0, upper halls 150, ramp / escalators / lift `MTR.lf` between); trains are a function of the clock (`mtTrain`), the own ride is `MTR.r`. While `mtOn()` the outside world is not drawn. Street entrances `mtDoors()` (searched for free space).
- Family + hero jobs (phase 17): `src/03pq_family.js` (`FM`: partner + two children at home after ending 1, love 0–100, menu `#fmOv` in `src/08zk_family.js`, `spk_fam`) and `src/03pr_hero.js` / `src/07wn_hero.js` (`HR`: six people per game day who need help, `spk_hero`). The owner's rule: the player is a good hero, never a criminal — no robbery, no violence against people.
- Names by language: `nmL(name)` (`src/03pd_znames.js`) shows a Turkish source name as a name of the chosen language; always draw people's names through it. `_tw([[tr, en, fr, es, ru, zh]])` registers a text for `tl` / `stL` in all languages.
- Outdoor light in ULTRA (`src/07zx_out.js`, shader parts `src/07zb_light.js`): `OW` = HDR frame + two sun shadow cascades + SSAO / SSR / bloom taken from `07zv`; façades are procedural (rooms behind the glass), ground = the forest temple's material blended with grass (`ground()`, `OW.gd`). Errors → `OW.bad` → the old `07ze` light. Weather `WX` (`src/03ph_weather.js`, `src/07wg_weather.js`) and wind (`uWd`,
  weight = |normal| − 1) are functions of the clock; tests: `window.__wx = 'yagmur'`. Trees `src/07va_tree.js` (`trTree`). `window.__tdU` must stay inside one day (0…1204), larger values overflow the light.
- Cars `src/07wf_cars.js` (`CR_K`, `crKind(c)`), townspeople height / weight `twFit(L)`.
- Crashing and breaking (`src/03pj_break.js`, `src/07wh_break.js`): `BK` — trees / lamps fall, windows break (stone = left click / 🪨 / R2, or a car), cars dent (`c.dm`, `c.dn`), adults are knocked over (no blood, back the next day); children and heroes can NEVER be hit (`bkSafe`), they always jump aside. Everything is repaired when `TD.n` changes. Network `{t:'rm', k:'bk'}`.
- Mini map `kpRadar` (`07wd`): turns with the view, dark map `kpDark`, bottom left (phone: top left).
- THREE CITIES + PLACES (phase 18): `CY_C` (03pg) = NOVA CITY, MERCAN SAHİL (west coast), SAN NOVA (north-east): cell ranges, ellipse, special blocks `sp`; all city code asks `cyIn` / `cyCty` / `cyCells()` (negative cell numbers exist: use `cyVX(i)` / `cyVY(j)` / `cyKey`). Drawing of beaches, piers, marina, Ferris wheel, neon `src/07wo_cities.js`.
  Town streets branch at random from the main roads (`grow` in 03pg: no rings, no rays). Roadside places `plAll()` / `PL_K` (gas station, motel, hamlet, market, caravans, windmill, rest area, range, paintball), drawing `src/07wp_places.js`; race track = road type `'p'`. Mini games `SP` in `src/03pt_sport.js` (race, range, paintball; records `spk_sport`).
- Scale and roads (phase 18; the owner found people too big and roads too thin): people are drawn at `PSC` = 0.88 on Earth (`psc()`; station, STADYUM and PLAZA visits = 1), eye height and camera too, running speed there `RM_SPE`. Half road widths: city `CY.rw` 205 (outer 75 = parking), country `TW_CR + CY_CO[i]` 152, highway 305 (two lanes each way), old town ~114. `twCrvD` already subtracts `CY_CO`,
  so all thresholds are measured from a road of half width `TW_CR`. Things on a city sidewalk sit at 183 + … from the street centre (see `cyLamps`): move them together with `CY.rw` / `CY.sw`.
  Phase 21 (owner: "roads 2× wider, nothing on them"): main roads `s` and town streets `t` are `CY_WX` = 152 wider (half width 304; `t` access roads to the range / paintball / race track keep `o = 1` = narrow),
  their roundabouts have radius `CY_RT`; town street spacing, town radii and house offsets (`CY_HC` = front-garden margin) grew with them; traffic lane on `s` at 74 + `CY_WX` / 2. `cyH` = `cyH0` (natural ground)
  flattened ACROSS every road (`twCrvN`: nearest segment, height = its centre line) so wide roads are never buried in a slope; the big bridge (`CY_BW`) is a ramp only on land, never a dam in the sea.
  Island / city villas (`cyVilla`) use the town house types `CY_VLT`. Sea animals never surface near roads / piers, herds stay off roads (`anOk(x, y, r)`). Driving: yaw rate ≤ `TW_LAT` / speed, times `TWD.sk` (Settings → KONTROLLER → ARAÇ DÖNÜŞ GÜCÜ, `spk_steer`, 0.5–2.5, default 1 = the old feel; local only, nothing on the network).
  `cyH` is hot: it reuses `cyH0`'s shore distance (`_cyL`) — keep it cheap. `rmUnlocked` (08w) ignores a pointer unlock when no lock was acquired since the last request (`G._lkT` vs `G._lockReqT`): a refused lock is not the player pressing ESC (it used to close the phone camera at once).
- Traffic (phase 18, `twTraffic` in `03pe_drive.js`): within 4000 units every car is really driven (`c.nr`, progress `c.s`, speed `c.v`, path samples `c.q`): slows down for bends, follows the car in front, stops for people; crossing paths → inside a roundabout first, then who arrived first (`c.at`), never stops inside a junction (`tfJn`); the player's car ALWAYS has priority; pulls right for a horn / faster player, drives
  around abandoned or crashed cars. Farther away the position is a function of the clock. Lanes: `03pn_traffic.js`. After changing it run section 38.
- Performance of the open world: city meshes are built in small steps (`GLX.mq`, `cyDraw`), the map in slices (`kpCityG`), phones draw ULTRA without SSAO / SSR / sun shafts, start at the last smooth resolution (`dynWorld`, `spk_dyn`), skip items of a few pixels (`owOpaque`). Never build something bigger than ~20 ms in one frame.
- Full-screen map (`07wd_map.js` `kpMini`, state `KP.big` / `KP.v`): tap / click the mini map or hold TAB; pinch, wheel, + −, drag, ⌖ = me, ✕ / ESC closes; `body.kpbig` hides the touch buttons.
- Starting a match while on Earth first beams everybody to the station (`hmToStation`, message `{t:'rm', k:'ist'}`); the capsule starts only when START is pressed there.
- `HM_OFF` + `src/08zl_duyuru.js` (announcement with countdown) existed only in the interim version of 23 Dec 2026 while story mode was closed.
- NO FREEZES (phase 19, `src/07ac_steps.js`): nothing heavy may be built in one frame. World builders are generators (`function*`): `yield` often, `mkMesh` inside them is queued (`GLX.mq`) and `mkMeshG` bends / tags / uploads in slices. `KRC.q` = wanted pieces of this frame `[priority, name, generator]`, `KRC.x` = requests from other files, `stPump(ms)` works on them (touch 4 ms per frame),
  `stAll(gen)` = everything at once (tests). First-time work (grids, paths, textures, shaders, town, first city pieces) is in `hwmList()`: the calculation part runs in idle frames of the main menu (`hwmIdle`), the rest behind the loading bar when somebody enters the home (`hwmStep`, `HWM.ok`). A new heavy first-time thing belongs there. Tests: `hwmStep(1e9)` or `twBuild(true)`.
  Vertex data = growing `Float32Array` (`GBuf`, pooled): write with `gv` / `gquad` / `gAppend` or `gbRoom(g, n)` + `g.f` + `g.n`; `g.v` is only a view (never `g.v.push`). Small untextured parts are drawn in batches (`src/07ab_batch.js`), VAOs, three narrow outdoor shaders, far shadow map in slices. Automatic resolution changes are rare on phones (each one is a small hitch).
  Turning mini map: static part cached in `kpTile` (redrawn in slices behind), never shows water on land while the big map is still being built.
- MEMORY of the open world (phase 19; an iPhone closes the page at about 1 GB, measured: 430 MB at home, ≤ 650 MB after a tour of all cities): static world meshes are packed on the GPU (`pkFmt` / `pkPut` in 07a: 28 or 36 bytes per vertex instead of 44, `b.q`; `glBindMesh` is the only place that knows the layout), `cyFree` (07we) drops pieces
  by their OWN position (4th element of a request → `CYX.at`), each kind only its own mesh names (`CY_PRT`; a block `3_4` once deleted the road `cyR3_4`), `memTrim` frees the match's ULTRA textures and shadow maps while the player is on Earth (not in the station: a lobby between two matches keeps them), `mtPrune` the signs of far metro stations. Section 38 checks the limit and that all roads are there after a tour.
- Browser support: ES2020 at most, and NO regex lookbehind (`(?<!…)` is a syntax error on iOS < 16.4 = the whole game does not start). A lost graphics context (`webglcontextlost`: phone back from the background, memory full) → `glLost` (07a) reloads the page, after the third time in 4 minutes with lower graphics; off in tests (`__NOSPLASH`).
- PROPERTY (phase 19–20, logic `src/03pv_own.js`): profile field `mk = { e, s, c, a }`; homes `MLH` (cheap → expensive, 11 for sale 1800 … 50000 gems: `t` + `tp` = a town house of that type, `k` = the highest wide floor of a tower in that city, `mal` = the mansion; `mlFind` picks the building), cars `MLC` (25 models with invented brands, 800 … 60000 gems, `k` = body in `CR_K`, `s` top speed, `a` acceleration → `mlPerf(c)`).
  The selected home is the starting place, also in rooms: everybody starts in the home of their OWN profile (`mlSpawn`); who has not bought anything starts in the old house. Own car = extra `TW_CARS` entry with `own` (number `ML_NO` = 900 in the position packet, place / colour via `{t:'rm', k:'oc'}`), only its owner can drive it, "bring it here" = `mlCall`. The family exists only in single player (`fmOn`) and lives in the selected home.
  Everything is bought in the phone app NOVA İLAN (our own brand: never use the name / logo of a real classifieds site): `src/08zm_own.js` (`mlList`, `mlDet`, texts and photo colour `ML_CI`), photos `src/08zl_photos.js` (`PHO`, WebP taken in the game in ULTRA; a new car / home needs its photos `c<k>` / `<id>1…`). The three dealerships show different cars (`ML_GL`).
- PHONE (phase 20, `src/08zn_tel.js`, overlay `#mlOv`): [B] on Earth, 📱 on touch / full-screen map, D-pad ↑. Screen stack `TEL.st`, apps `TEL_A` (a new app = entry + icon list `TEL_G` / `TEL_D` + name in `TEL_T`, six languages), always drawn into `#mlB` by `telUi()`. Not while driving faster than walking pace. Walking keys keep working while it is open. `telLive` draws the car of a listing into the GL canvas BEFORE the frame and copies it into the phone. Camera `TEL.cam` (viewfinder `#tpV`, selfie `telSelf`),
  photos in IndexedDB `nova_tel` (24), `spk_tel` = wallpaper, case colour, read messages. Music `TEL.mu` plays through `SCORE.want()`. Portrait on the desktop, landscape on phones (media query max-height 560px). No `color-mix`, no `aspect-ratio` (old iPhones).
- NAVIGATION (phase 20, `src/03px_nav.js`, state `NV`): tap / click any place on the full-screen map (`nvTap`) → marker + route along the roads; panel `nvPanel` = directions / clear + taxi. Road graph `nvBuildG` (built once in slices from `CY_CV`, `TW_RD`, `TW_CV` and the city grid; a new road type needs its cost in `NV_K`), Dijkstra from the destination over the whole graph (`nvDijG`), so `nvPath` finds the route from wherever the player is.
  Drawing: line on radar / big map, `nvHud` (next turn, distance), arrows on the road + light column `nvDraw`. `NV.au` = 1: destination of the running hero job (gold). Distances everywhere = `nvKm` (18.9 units = 1 m, same scale as the speedometer).
- TOWN HOUSES (phase 20): ten types `evBuild(tp)` in `src/07we_evler.js` (list per kind of town `EV_TP`, neighbours never the same, far away `evLod`), all of them can be entered (`inEv(b)` = lift-less interior record, plan `'koy'`, drawing `inHomeB` in `src/07wr_homes.js`, 1 or 2 floors). MERCAN MALİKANESİ = place `'mal'` of `plAll()` north of MERCAN SAHİL: outside `malBuild`, inside `malIn` (two floors, front door + pool door). "For sale" signs `mlSigns`.
- Car bodies: `src/07wf_cars.js` (0–7) + `src/07wf_cars2.js` (11–28); rare ones are built lazily (`KRC.x`) and drawn with the similar body `C.fb` until ready.
- CITY LIFE (phase 19, `src/03pw_life.js`, `src/07wq_life.js`): taxi (tap an icon of the full-screen map, or left-click the place in the middle of the TAB map → `lfTaxi`), 15 public buildings `lfSvc`, street vendors `lfVen`, police cars / ambulances (`c.sv`), planes, helicopter, airship, balloons. Easter eggs are planned for the next update.
