# BULLET TIME

**Slow the world. Never your aim.** An original single-player first-person shooter about bending time: every bullet in the room is a real projectile you can watch cross the hall, dive away from, and answer before it lands. Built directly on the web platform: raw WebGL, Canvas 2D and synthesized Web Audio. No engine, no frameworks, no runtime dependencies.

It is built on [QUICKSCOPER](https://github.com/QSOLKCB/QUICKSCOPER), with pieces from [VANILLAJS](https://github.com/QSOLKCB/VANILLAJS), [AFTER-ZERO](https://github.com/QSOLKCB/AFTER-ZERO) and [OPT](https://github.com/QSOLKCB/OPT) (see [NOTICE](NOTICE)).

## Play

Any static server works (ES modules don't load from `file://`):

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

Start **Night Circuit** for the campaign. To see any of the new levels immediately, select **The Range**, pick a numbered arena, and enter practice. **The Gauntlet** offers endless waves with one life and separate arena records. **Daily Rewind** rotates the arena and seed at midnight UTC. Finish three waves without abilities to set a daily best and extend your streak. Replaying the same day can improve your score but only counts once toward the streak.

## Night Circuit

Clear a case to open the next one. Each case has four marks to earn across winning runs. Finish the case, collect all three time shards in a single run, meet the skill target and come back for an **Overtime** victory. Overtime adds a final wave and switches off passive healing. Between-wave recovery still works.

| Case | Arena | Waves | Skill target |
| --- | --- | ---: | --- |
| 01 | Terminal Nine | 2 | 3 bullet-time kills |
| 02 | Cold Freight | 2 | 3-kill chain |
| 03 | Arc Furnace | 3 | Break 4 glass panes yourself |
| 04 | Glass Garden | 3 | 2 mid-dive kills |
| 05 | Black Relay | 3 | 2 long shots |
| 06 | Slipstream | 4 | 5-kill chain |
| 07 | Zenith Crown | 4 | 4 mid-dive kills |

Follow the shard indicator before finishing the last wave. Each pickup gives 250 points and up to 25 focus. Marks add up to 28 and never get spent. Equip one ability in the case menu.

| Marks | Ability | Effect |
| ---: | --- | --- |
| 2 | Reserve | Start with full focus |
| 5 | Rebound | Recover 15 health on each mid-dive kill |
| 9 | Flywheel | Keep a chain alive for 1.2 seconds longer |
| 14 | Second wind | Survive one fatal hit per case with 25 health |

Progress, records, streaks and settings stay in this browser. Clearing site data removes them. If browser storage is unavailable you can still play, with changes limited to the session. The campaign, Overtime, daily challenge and Gauntlet have separate scores.

## Controls

| Action | Keyboard + mouse | Xbox |
| --- | --- | --- |
| Move / look | WASD / mouse | Left / right stick |
| Fire | Left click (hold for the carbine and vipers) | RT |
| **Bullet time** | **Q or right click** (toggle, or hold in Settings) | LT |
| **Shootdodge** | **Shift** (or F / middle click) while moving | B |
| Jump / crouch | Space / C or Ctrl | A / RS click |
| Reload | R | X |
| Weapons | 1–6 or mouse wheel | Y, LB, RB |
| Pause / mute | Esc or P / M | Menu |

## What bends

- **Bullet time.** The world drops to 22% speed. Mouse look stays real-time, your movement runs at half speed and your guns cycle at 80%, so you get a decisive edge. The view goes warm and desaturated, sound sinks under a low-pass filter, the music slows and a heartbeat comes in. The hourglass meter drains while it's active; kills refill it, headshots refill it more, and it recovers to 30% on its own.
- **Shootdodge.** Launch into a sideways, forward or backward dive (backward if you give no direction). Diving bends time automatically and costs no meter. You're a small, fast target, the camera rolls with the dive, and you land on your back for a moment, still able to shoot.
- **Real bullets.** Your rounds travel at 150 m/s and enemy rounds at 30 m/s, both swept against the world every tick. In bullet time you can see every streak, the air ripples it leaves and the casings tumbling out of your pistols. Rounds you step away from whistle past.
- **The final bullet.** When your shot will kill the last enemy of a wave, the camera rides the bullet in at a few percent of normal speed, then orbits the falling body. You can turn this off in Settings.
- **Ragdoll-style deaths.** Bodies are thrown along the bullet's path, topple backwards and tumble. Shotguns throw them hardest.
- **Glass.** Partitions shatter into slow-tumbling shards when shot, dived through or barged by enemies. Glass never stops a round.

## Arsenal and opposition

| Weapon | Notes |
| --- | --- |
| **Twin .45** | Akimbo pistols that alternate hands, 24 rounds. A head or torso pair drops a standard enemy. |
| **Breacher 12** | Pump shotgun, 9 pellets, huge knockback. |
| **Vector carbine** | Fully automatic, 32 rounds. Bloom grows with sustained fire. |
| **Magistrate .50** | Heavy revolver, 6 rounds. One torso shot drops a grunt or runner; big muzzle climb and knockback. |
| **Twin Vipers** | Akimbo machine pistols on full auto, 50 rounds alternating hands. Loose, fast and loud. |
| **Longshot .308** | Bolt-action marksman rifle, 8 rounds at 240 m/s. Each round punches through up to two bodies to hit whoever is behind (never through cover). Moving ruins its accuracy. |

Enemies are voxel androids: **grunts** (3-round bursts), **runners** (fast flankers who spray 5) and **heavies** (armoured, 6-pellet blasts). Each one shows a red glow at the muzzle and visor before it fires. Grunts and runners lead a walking target, aiming part of the way toward where you'll be. They read your normal pace, so moving in bullet time outruns their aim, nobody can predict a shootdodge, and heavies just fire where you are. They route around cover with a shared flow field and smash through any glass in their way.

## Skins

Open **◈ Skins** on the menu (or **Skins** in the pause menu) to dress each gun and the enemy squads. All skins are cosmetic only.

| Weapon finishes (any gun) | Enemy looks |
| --- | --- |
| Factory, Ivory & Brass (engraved), Ember (glowing inlay), Chrome Noir (racing stripe), Jade (gilt bands), Tiger Stripe | Syndicate (suits), Chrome Agents (polished, glowing eyes), Night Shift (riot armour, red optics), Masquerade (pinstripes and porcelain masks) |

Skins are data in [`src/skins.js`](src/skins.js): a palette plus a surface pattern that the renderer turns into extra geometry. The menu swatches in [`assets/skins/`](assets/skins/) are generated from the same data with `npm run skins`, so previews always match the game. To add a skin, add an entry there and rerun `npm run skins`. That also updates the offline cache list.

## Scoring

Kill 100 (runner 120, heavy 200) · headshot +50 · fired in bullet time +50 · mid-dive +100 · long shot (over 24 m) +50 · chain kills within 3.2 s for up to 5× · wave clear +250 × wave, which also restores 30 health and 25 hourglass. Results track waves, accuracy, headshots, bullet-time and mid-dive kills, best chain and glass broken.

## Develop

The static build and repository checks use Node 22+. Bun can run the simulation suite directly with `bun test tests/*.test.mjs`. No package installation is needed for these steps.

```sh
npm test         # simulation tests (node --test)
npm run check    # syntax, local imports, asset and offline-cache checks
npm run skins    # regenerate skin swatches from src/skins.js
npm run build    # package dist/
```

For a **single offline file**, run `bun scripts/standalone.mjs` from the repository root with Bun 1.3.5. Open `artifacts/Bullet-Time-Night-Circuit-Offline.html` in a desktop browser. This file embeds the scripts, CSS, icon and skin previews. Local-file save behaviour varies by browser, so keep the same filename and location for replays. The served game has a separate save and caches its runtime through the service worker.

### Rendering and authoring

The night venues use procedural surfaces and signs, a baked RGB light grid with contact shading, glowing fixtures and moving particles. The WebGL 2 renderer also supports WebGL 1. It retains scenery buffers until the venue changes. See [NOTICE](NOTICE) for the VANILLAJS, FPSJS, BlackSector and Seclusion design references.

Six unit meshes are generated with Three.js r180 from the [FOUNDRY](https://github.com/QSOLKCB/FOUNDRY/tree/366eeb755ec2dfcaad4fa8af287f48352a447064) checkout. To regenerate them, run `bun scripts/forge.mjs ../FOUNDRY` with that revision checked out next to this repository. The generated data is checked in, so playing and packaging require neither Three.js nor FOUNDRY.

### Browser checks

`scripts/browser-check.cjs` (Playwright, CI tooling only) renders the game in Chromium with software WebGL, drives bullet time, a shootdodge, glass, the final-bullet camera, incoming fire, pause, death, the skin picker, case unlocks and daily mode, and saves screenshots to `artifacts/`. The included workflow runs everything and deploys `dist/` to GitHub Pages on pushes to `main`. Enable it once under **Settings → Pages → Source → GitHub Actions**.

| File | Responsibility |
| --- | --- |
| `src/game.js` | Pure fixed-step simulation: three clocks (world / player / weapon), projectiles, dives, enemies, waves, killcam |
| `src/renderer.js` | WebGL: lit, additive-glow and point passes, figures and corpses, bullets, ripples, afterimages, glass, viewmodels, cameras |
| `src/skins.js` | Weapon and enemy skin data and pattern decals |
| `src/circuit.js` | Cases, rewards, save validation, daily plans and streaks |
| `src/world.js`, `src/districts.js` | Terminal Nine and six additional arena layouts |
| `src/surfaces.js`, `src/fixtures.js` | Procedural textures, lighting and generated mesh data |
| `src/clock.js` | Fixed real-time tick accumulator with drift-repaying vsync snapping (from VANILLAJS 1.2) |
| `src/lead.js` | Constant-velocity intercept solver behind enemy aim (from VANILLAJS 1.2) |
| `src/frame-gate.js` | Skips redrawing the frozen frame on the pause and results screens (from VANILLAJS 1.2) |
| `src/audio.js`, `src/music.js` | Synthesized effects, slow-motion filter, generative score |
| `src/app.js` | Input, lifecycle, effects, overlay, HUD, settings and skins UI |

## Original work

The arenas, characters, weapons, skins, UI and audio are original to this project. It's inspired by the slow-motion shooter genre but isn't affiliated with any existing game and uses none of their assets, names or characters. [Apache-2.0](LICENSE).
