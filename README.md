# SwarmFighter

An arcade swarm shooter for iPhone, inspired by the fixed-screen space shooters of the early 1980s, with its own
name, craft, art and sound. It runs in Safari and can be added to the Home Screen.

**Version 0.9.** Steps 1 to 7 of [PLAN.md](PLAN.md) are done.

## How to play

- **Hold and drag anywhere** to fly in any direction. The ship fires while your finger is down. Your thumb never has to cover it.
- **Flying higher** makes your shots land sooner, so you fire faster, but leaves less time to dodge.
- **The swarm** flies in, settles into a shape, then dives. Craft caught mid-dive are worth double.
- **Carriers** take two hits. Some stop above you and open a beam. If it catches you, you lose that ship.
- **Get it back:** hit the carrier that has it. The ship flies home and joins you, so you have **twin ships** with double fire.
- **Catch bubbles.** Destroyed enemies sometimes drop one, and each holds an upgrade. Catch the same one again to make it stronger.
- **Losing a ship** costs one level of every upgrade. A better armed ship also draws a fiercer swarm.
- **The Flare.** Hitting enemies as they dive fills your lamp. When it is full, tap with a second finger, or tap the lamp, to
  clear every enemy shot and stun the attackers. Or hold on to it: a full lamp makes everything worth 1.5 times the points. Losing
  your ship empties it.
- **Losing a carrier** scares the swarm. It shrinks back and stops attacking for a moment.
- **Every eighth stage is a giant.** The other fourth stages are parades. In a parade nothing shoots; hit all 40 for 10,000 points.
- An extra ship arrives at 20,000 points, at 60,000, and every 100,000 after that.
- On a computer: arrow keys or WASD to fly, space to fire, F for the Flare, P to pause.

**Settings,** on the title and pause screens:

- **Difficulty:** Easy has slower shots, fewer attackers, more upgrades and five ships. It keeps its own best score. The daily swarm
  is always the same for everyone.
- **Clear view:** a darker, plainer sky and bolder enemy shots.
- Drag speed, pause button on the left or right, music and sound.

**With a game controller:** stick or d-pad to fly, any face button except A for the Flare, Menu to pause. The ship fires by itself. In
menus, A chooses and B goes back. Tap the screen once first, because iPhones only allow sound after a touch.

## Daily swarm, goals and ships

- **Daily swarm:** one try a day at a swarm that is the same for everyone on that date, with a set ship and a twist. After that
  you can practise it, but practice scores do not count. It is made from the date, so there is no server.
- **Goals:** twelve of them, each worth a star. They count in every kind of game.
- **Ships:** Fork (2 stars) has two guns side by side, Lance (5) fires heavy bolts that punch through, and Ripple (8) weaves its shots.
- **Score picture:** make one from the last screen, then share it or touch and hold to save it.

Scores, goals and settings are kept on your phone, in the browser. Clearing Safari's website data erases them.

## The swarm

| | First seen | What to know |
|---|---|---|
| Drone, raider, carrier | Stage 1 | Raiders are small fighter craft. Carriers take two hits and may snare your ship |
| Bulwark | Stage 3 | Its shield stops shots from the front. Hit it from the side as it turns, use a laser or missile, or break the shield with six hits |
| Twinpod | Stage 5 | Bursts into two little ones that dive at once |
| Phantom | Stage 9 | Shots pass through it while it is cloaked |
| Fireship | Stage 13 | Bursts into sparks when hit, unless a Flare has stunned it |
| The Swarm Leader | Stage 8 | A command ship. Its reactor glows just before it fires a fan of shots. Below half health it catches fire and speeds up |
| The Convoy | Stage 16 | An armoured space train. Shoot away its cars, then the engine. It speeds up as it shrinks |
| The Citadel | Stage 24 | A star fortress, guarded by four turrets that block your shots |

After stage 24 the giants return in the same order, and tougher from stage 32.

## Upgrades

| Bubble | What it does | Levels |
|---|---|---|
| Side guns (green) | Extra guns on your wings, firing straight ahead | 2: two guns, then four |
| Spread shot (yellow) | A fan of shots | 3: three, five, then seven shots |
| Laser (violet) | A beam that passes through enemies | 3: wider and deeper, then double damage |
| Missiles (pink) | Seek out enemies and burst on impact | 3: one, two, then two more often |
| Star (white) | 1,000 points, once your ship is fully upgraded | |

Spread shot and laser both fit the ship's nose, so catching one swaps out the other but keeps its level. Side guns and
missiles work with either.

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
| `src/daily.js` | The swarm of the day and its twists |
| `src/goals.js` | Goals, stars and ships |
| `src/card.js` | The score picture |
| `src/bot.js` | The demo player, used on the title screen and by the tests |
| `src/art.js` | Your ships, the skies and each frame, drawn with code |
| `src/fleet.js` | Every other enemy craft |
| `src/leader.js` | The Swarm Leader, drawn in layers |
| `src/pace.js` | Lowers the detail on slower phones |
| `src/sound.js` | Every sound and the music, made with code |
| `src/main.js` | Touch, screens and the clock |

## Tests

    npm test                  # the rules, and 24 whole games played by the demo player, 60 by a simulated beginner (about 2 minutes)
    python3 test/phone.py     # the real page at three iPhone sizes (needs Playwright and Chrome)

## Licence

GPL-3.0, see [LICENSE](LICENSE). The fonts, Dela Gothic One and Zen Maru Gothic, are under the SIL Open Font License.
