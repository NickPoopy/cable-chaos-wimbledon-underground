# Game Design Document — Cable Chaos: Wimbledon Underground

## 1. Vision

A fast, readable arcade runner set in the fictional broadcast cable tunnels
beneath Wimbledon. You are an engineering buggy racing to reconnect the TV
network before play begins. The tone is playful and packed with affectionate
broadcast-engineering in-jokes (genlock, BNC, fibre patches, rack units).

**Pillars**

1. **Instant to play, hard to master** — one-screen controls, deep score chase.
2. **Readable chaos** — the tunnel is busy but every hazard reads clearly.
3. **Fair difficulty** — deterministic, density-limited spawns; always a way through.

## 2. Core loop

Steer between five lanes of a downward-scrolling tunnel. Throttle raises scroll
speed (more score, more risk). Collect pickups, build a multiplier, dodge or
absorb hazards, and push for a high score before health or the clock runs out.

```
drive → collect (score ↑, multiplier ↑) → dodge hazards (health) → repeat
                                   ↘ run ends → save best → replay
```

## 3. Modes

| Mode    | Duration        | Seed             | Goal                                      |
| ------- | --------------- | ---------------- | ----------------------------------------- |
| Story   | 5 × 60 s levels | random           | Complete each tunnel before time runs out |
| Endless | unlimited       | random           | Maximise score before crashing            |
| Daily   | 90 s            | seeded from date | Beat the shared daily tunnel              |

## 4. Entities

### Collectables

| Item            | Ref     | Effect                  |
| --------------- | ------- | ----------------------- |
| Fibre patch     | fibre   | +100 base               |
| BNC connector   | bnc     | +250 base               |
| Genlock signal  | genlock | +150 and multiplier +1  |
| Spare battery   | battery | +50 and heal 1          |
| Turbo capacitor | turbo   | +75 and 3 s speed boost |

### Hazards

| Hazard         | Ref           | Effect                                         |
| -------------- | ------------- | ---------------------------------------------- |
| Cable drum     | cableDrum     | 1 damage                                       |
| Equipment case | equipmentCase | 1 damage                                       |
| Rack unit      | rackUnit      | 1 damage                                       |
| Puddle         | puddle        | No damage; 45% speed penalty while overlapping |

## 5. Scoring

- Base points per pickup, multiplied by the current multiplier.
- Distance points accrue continuously, scaled by actual scroll speed.
- Multiplier: raised by genlock pickups (cap ×8), decays one step every 6 s.
- All values live in [`src/config/balance.js`](../src/config/balance.js).

## 6. Progression & unlocks

| Vehicle         | Handling identity  | Unlock                |
| --------------- | ------------------ | --------------------- |
| OB Scout        | Balanced (default) | Available             |
| Fibre Sprinter  | Fast, twitchy      | Score 5,000 in a run  |
| Cable Hauler    | Heavy, stable      | Complete 10 runs      |
| Genlock Phantom | Top-speed monster  | Score 15,000 in a run |

## 7. Difficulty

`difficultyAt(t)` ramps scroll speed and obstacle density on a saturating
exponential curve (gentle early, steep mid, capped late) so runs stay playable
indefinitely. The level generator guarantees at least two open lanes per row,
so there is always a path through.

## 8. Controls & accessibility

- Keyboard, touch, and gamepad supported simultaneously (mixable).
- Post-hit invulnerability window with a blink tell.
- Reduced-motion aware loading animation; high-contrast HUD palette.
- Colour is never the _only_ signal — shape distinguishes every entity.

## 9. Audio (roadmap)

Procedural or lightweight synth SFX for pickup, crash, boost, and a low tunnel
drone. Muteable via settings (persisted in the save). Tracked in the roadmap.

## 10. Out of scope (v1)

Multiplayer, server leaderboards, in-app purchases, narrative cutscenes. Story
mode framing is delivered through level titles and the reconnect objective.
