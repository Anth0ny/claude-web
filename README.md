# Candy Drew: The Secret of the Golden Gumdrop

A point-and-click mystery in the spirit of Nancy Drew, set in a candy manor on a snowy night.
The Golden Gumdrop has vanished, the road is snowed in, and one of six people took it:
**Kayla, Emily, Mariah, Olivia, Anthony or Julie**. The thief, the clues and the puzzle answers change every game.

## Play

Open `index.html` in a browser. There is nothing to install or build.
(To serve it instead: `python3 -m http.server`, then visit http://localhost:8000.)

- Click or tap things in a room to look at them, and people to question them.
- `M` map, `N` notebook, `H` hint, `Space` next line, `Esc` close.
- **Junior** marks what to click and checks suspects against your clues. **Senior** has harder puzzles and leaves the deduction to you.
- Progress saves in the browser.

## Graphics

Every scene is painted by code on a native 1920 × 1080 canvas, and puzzles are drawn at the screen's own pixel density.
Tall or narrow windows stack the picture above the text.

## Where things are

| File | What it holds |
| --- | --- |
| `js/story.js` | Names, roles, dialogue, clues, hints and endings |
| `js/cast.js` | How the six characters look. Edit `LOOKS` for skin, hair, eye and clothing colours |
| `js/scenes.js` | The seven rooms and the title poster |
| `js/puzzles.js` | The eight puzzles |
| `js/game.js` | Rooms, conversations, notebook, accusation and saving |
| `js/art.js`, `js/sound.js` | Drawing helpers, and the synthesised music and effects |
