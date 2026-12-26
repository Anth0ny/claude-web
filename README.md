# Midnight at Vesper Observatory

An original first-person mystery game for the browser. You are a detective, snowed in at a mountaintop observatory on the night its famous comet returns. The clock drive has been wrecked, a voice whispers in the walls, and a blue lantern burns in an empty dome. Question six people, solve the puzzles, find the lost Vesper Stone and name the thief.

The people: **Julie** (director), **Kayla** (astronomer), **Emily** (archivist), **Anthony** (caretaker), **Olivia** (auction house valuer) and **Mariah** (ghost show host).

The story, setting, characters, puzzles, artwork and music are original. It isn't based on or connected to any published game or book series.

## Play

Open `index.html` in a browser. There is nothing to install or build.

- Click things to look at them, doors to go through them, and people to talk to them. Arrows at the edges turn you around or step you back.
- **Bag** holds what you have found, **Journal** holds clues, people and a to-do list, and **Phone** calls Julie for a hint.
- Keys: arrow keys turn and step back, `Space` skips a line, `H` shows what can be clicked, `J` journal, `B` bag, `Esc` closes.
- **Stargazer** mode has a to-do list, gentler puzzles and more time. **Astronomer** mode has none of that.
- The game saves by itself in the browser.

## How it is made

- Rooms and characters are 3D scenes rendered to 1920 x 1080 pictures with Blender. `tools/render/` holds the scene scripts.
- Characters speak every line, with mouth shapes matched to the recording.
- `js/story.js` holds the whole script, clues and documents. `js/scenes.js` holds the rooms and what can be clicked.
- `js/puzzles.js`, `js/people.js`, `js/audio.js` and `js/game.js` run the game. `js/data.js` is generated.

After changing spoken lines, run `node tools/lines.js > lines.json`, then `tools/voice.py`, then `tools/pack_art.py`.

`node tools/play.js easy 1280 720` plays the whole game in a browser and reports any problem, and `node tools/lose.js` checks the wrong turns (both need Playwright).

## Credits

| Part | Source | Licence |
| --- | --- | --- |
| Body, hair and clothing models | MakeHuman community data, from the `ara3d-data` package | CC0 |
| Voices | Generated with Supertonic through sherpa-onnx | Model: OpenRAIL-M |
| Instruments in the music | FluidR3 GM soundfont | MIT |
| Fonts | Cinzel, Spectral, Caveat | OFL |
| Font | Special Elite | Apache 2.0 |
