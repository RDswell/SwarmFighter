# SwarmFighter: plan

*Working title.* One thumb, one ship, and a glowing swarm that never flies the same way twice.

## What should make it fun

1. **Playable in two seconds.** Tap Play, drag, done.
2. **Every loss feels like your own fault.** Dives are readable, shots are bright, the ship's hit area is small.
3. **One tempting risk.** Letting a carrier take your ship is how you get twin ships.
4. **Games of 2 to 5 minutes,** with a reason to say "one more".
5. **Its own world.** The feel of an arcade classic, but nobody else's name, sprites, sounds or levels.

## Steps

Each step ends with something you can play. Play it, say what felt good or bad, and the next step adjusts.

### Step 1: the core game (done, version 0.1.1)

- [x] One-thumb flying with automatic fire
- [x] Flying up and down as well as sideways
- [x] Drones, raiders and carriers that fly in, form up and dive
- [x] Five swarm shapes and four skies
- [x] Carrier's beam, rescue, twin ships
- [x] Parade every fourth stage
- [x] Score, best score, extra ships, pause, sound
- [x] Automatic tests

### Step 2: upgrades (done, version 0.2)

- [x] Bubbles that drop from destroyed enemies
- [x] Side guns, spread shot, laser and homing missiles, each with levels
- [x] Tougher, fiercer enemies to match a stronger ship

### Step 3: feel (done, version 0.3)

- [x] Early difficulty tuned with a simulated beginner
- [x] A choice of drag speed, and left- or right-handed pause button
- [x] Music that speeds up as the swarm thins out
- [x] Bigger moments: a slow-motion beat on a rescue, a swarm that flinches when a carrier falls

**Goal:** a first-time player reaches stage 3 within three tries. The simulated beginner does so in about 3 of 4 single
games. Still to check with real people on a real iPhone; notes from play are welcome at every step.

### Step 4: the Flare, our own twist (done, version 0.4)

- [x] Craft hit while diving fill your lamp: seven hits, and a carrier counts double
- [x] A second finger, or the lamp button, sets off a Flare that clears shots and stuns attackers
- [x] A full lamp pays 1.5 times the points, and is lost with your ship, so using it is a real choice

**Goal:** judgement beats habit. Over 80 test games the same player scored about 126,000 flaring only when cornered,
116,000 flaring at once and 96,000 never flaring.

### Step 5: more swarm (done, version 0.5)

- [x] Bulwarks with a shield you must hit from the side
- [x] Twinpods that split, raiders that swap places, drones that dive in a stream
- [x] Phantoms that fade from sight, and fireships that burst into sparks
- [x] A giant every eighth stage: the Swarm Leader, the Convoy, the Citadel
- [x] Something new in every stage from 1 to 16

### Step 6: reasons to come back (done, version 0.6)

- [x] A daily swarm, the same for everyone, one try a day, with a different twist each day of the week
- [x] Three ships to unlock, each with its own way of firing: Fork, Lance and Ripple
- [x] Twelve goals that earn stars, and stars unlock ships
- [x] A score picture to save or share

Not included: a shared table of everyone's scores. That needs a server, or Game Center in step 8.

### Step 7: ready for everyone (done, version 0.9)

- [x] Easy mode: slower shots and dives, fewer at once, more upgrades, five ships, and its own best score
- [x] Enemy shots are spiky stars, so shape as well as colour marks danger, and a Clear view setting makes them bolder on a dark sky
- [x] Detail drops by itself on a phone that cannot keep up; menus draw half as often, and a paused game stops drawing
- [x] Game controllers, in play and in the menus

Measured: enemy shots keep a contrast of at least 3.4 to 1 with every sky, for normal sight and for simulated red, green and
blue colour blindness, and at least 9.6 to 1 in Clear view. A busy late stage takes about 10 of the 16.7 milliseconds
available per frame with a desktop processor slowed to a sixth. Simulated beginners reach stage 13 in a typical game on Easy, against about stage 4 on Normal.

Still to check on real phones: an older iPhone, a controller in Safari, and people with colour blindness.

### Step 8: the App Store (1.0)

- [ ] Wrap the game as an iPhone app with Capacitor
- [ ] Vibration, which Safari does not offer to web games
- [ ] Game Center scores and achievements
- [ ] Test with friends through TestFlight, then submit

**Needs:** a Mac with Xcode, and a paid Apple Developer account. Check the name is free before this step.

## Difficulty now

With no upgrades. Each upgrade level adds a little more to all three.

| | Stage 1 | Stage 5 | Stage 10 |
|---|---|---|---|
| Shot speed (units a second) | 184 | 220 | 265 |
| Craft diving at once | 2 | 4 | 7 |
| Longest wait between dives, before chance | 1.7 s | 1.3 s | 0.9 s |

Shells thicken too: carriers every 3 stages, raiders and drones every 5. In 24 test games the demo player lasted from about
1 to 9 minutes and reached between stage 2 and stage 31. From stage 8 carriers fire three shots at once, and from stage 12
raiders fire two.

## Questions for you

1. Should it stay in space, or move somewhere stranger, such as under the sea?
2. Is the App Store the goal, or is the Home Screen enough?
