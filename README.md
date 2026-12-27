# SwarmFighter

An arcade swarm shooter for iPhone, inspired by the fixed-screen space shooters of the early 1980s, with its own
name, creatures, art and sound. It runs in Safari and can be added to the Home Screen.

**Version 0.1.1.** Step 1 of [PLAN.md](PLAN.md) is done.

## How to play

- **Hold and drag anywhere** to fly in any direction. The ship fires while your finger is down. Your thumb never has to cover it.
- **Flying higher** makes your shots land sooner, so you fire faster, but leaves less time to dodge.
- **The swarm** flies in, settles into a shape, then dives. Creatures caught mid-dive are worth double.
- **Queens** take two hits. Some stop above you and open a beam. If it catches you, you lose that ship.
- **Get it back:** hit the queen that has it. The ship flies home and joins you, so you have **twin ships** with double fire.
- **Every fourth stage is a parade.** Nothing shoots. Hit all 40 for 10,000 points.
- An extra ship arrives at 20,000 points, at 60,000, and every 60,000 after that.
- On a computer: arrow keys or WASD to fly, space to fire, P to pause.

## Run it

    npm start

Then open http://localhost:8000. There is nothing to install or build.

## Put it on your iPhone

1. On GitHub open Settings, then Pages, and deploy from `main`. On a free account the repository must be public for this.
2. Open the address in Safari, tap Share, then Add to Home Screen. After that it opens full screen, and works offline.

## The code

| File | What it does |
|---|---|
| `src/sim.js` | All the rules, with no drawing. Swarm shapes, flight paths and difficulty live here |
| `src/bot.js` | The demo player, used on the title screen and by the tests |
| `src/art.js` | Every creature and sky, drawn with code |
| `src/sound.js` | Every sound, made with code |
| `src/main.js` | Touch, screens and the clock |

## Tests

    npm test                  # the rules, and 24 whole games played by the demo player
    python3 test/phone.py     # the real page at three iPhone sizes (needs Playwright and Chrome)

## Licence

GPL-3.0, see [LICENSE](LICENSE). The fonts, Dela Gothic One and Zen Maru Gothic, are under the SIL Open Font License.
