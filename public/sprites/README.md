# Pokémon World HD-2D Sprite Override Folder

The game ships with a built-in, zero-network procedural pixel-art sprite atlas (`src/assets/pixelSpriteAtlas.ts`) covering all 9 generations of Professors, Villain Teams, Champions, Gym Leaders, NPCs, Houses, Labs, Centers, Marts, Game Corners, Bushes, Trees, Coral, Kelp, Dynamax Dens, and Props.

## Using Custom Sprites (From Serebii / Custom Pixel Art)
To override any built-in sprite with your own transparent PNG:

1. Place the PNG at:
   - `public/sprites/characters/<key>.png`
   - `public/sprites/buildings/<key>.png`
   - `public/sprites/environment/<key>.png`
2. Refer to `public/sprites/MANIFEST.json` for every supported `<key>`.
3. Refresh the browser — `pixelSpriteAtlas.ts` automatically detects and renders your custom PNG on the 2.5D pop-up cards while falling back to the built-in pixel sprite for everything else.
