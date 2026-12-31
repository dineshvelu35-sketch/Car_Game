# Horn OK Racer

3D car racing on Indian roads. 40 levels on 8 roads, 40 cars, prize money, paint, repair bills, and a horn that clears the way.

**Test APK (always the newest):** https://github.com/dineshvelu35-sketch/Car_Game/releases/download/latest/HornOkRacer.apk

## Folders

| Folder | What it holds |
|---|---|
| `web/` | The whole game. Open `web/index.html` in a browser to play. No build step |
| `android/` | Small Android app that runs the game offline, in landscape |
| `tools/` | A test driver that plays every level, and the script that tunes difficulty |

## Main files in web/js

| File | What it does |
|---|---|
| `cars.js` | The 40 cars: price, speed, grip, strength, shape, paints |
| `themes.js` | The 8 roads, weather and traffic |
| `sim.js` | Driving, rivals, traffic, damage, prizes, repair prices |
| `scenery.js`, `world.js` | Roads, land, trees, buildings, sky |
| `vehicles.js` | Lorry, bus, auto, tractor, tanker |
| `game.js` | Screens, race view, saving |

## Commands

- `npm test` plays all 40 levels with the test driver
- `npm run calibrate` tunes difficulty again after changing cars or roads

Every push to `main` builds a new test APK. See `CREDITS.md` for licences.
