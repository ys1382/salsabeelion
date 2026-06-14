# Pixel Farm RPG

Stardew Valley-style proof of concept built with Phaser 3. No install required — runs in any browser.

## Run

```
cd rpg
python3 serve.py
```

Then open http://localhost:8074

## Controls

| Key | Action |
|-----|--------|
| Arrow keys / WASD | Move |
| Space | Interact (near the sign) |

## What's here

- Animated pixel-art character with 4-direction walk cycle
- Top-down tile world: grass, dirt paths, water border, trees, sign, flowers
- Collision: player can't walk through trees or water
- NPC sign interaction with rotating dialogue lines
- All art generated in code — no external assets needed
