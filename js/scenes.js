/* Every place you can stand, and what you can touch there.
   A spot is [box, label, cursor, action]. The box names an entry in BOXES[view]
   (measured from the 3D scene by the renderer) or is written here as [x, y, w, h] in percent.
   Actions: go:view  talk:person  doc:name  puzzle:name  look:key  do:name */
'use strict';
const VIEWS = {
  exterior: { place: 'The front door', music: 'theme', amb: 'wind', fx: 'snow', spots: [
    ['door', 'Knock on the door', 'go', 'do:enter'],
    ['sign', 'Read the sign', 'look', 'look:sign'],
    [[44, 14, 26, 26], 'Look at the dome', 'look', 'look:domeout'],
  ] },
  hall: { place: 'Great Hall', music: 'hall', left: 'hall_w', spots: [
    ['to_dome', 'Climb to the dome', 'go', 'go:dome'], ['to_library', 'Library', 'go', 'go:library'], ['to_lounge', 'Lounge', 'go', 'go:lounge'],
    ['portrait', 'Look at the portrait', 'look', 'go:c_portrait'], ['chalkboard', 'Look at the blackboard', 'look', 'go:c_chalk'],
    ['orrery', 'Look at the orrery', 'look', 'go:c_orrery'], [[66, 52.5, 17.5, 12], 'Look at the desk', 'look', 'go:c_desk'], ['julie', 'Talk to Julie', 'talk', 'talk:julie'],
  ] },
  hall_w: { place: 'Great Hall', music: 'hall', right: 'hall', spots: [
    ['to_workshop', 'Workshop', 'go', 'go:workshop'], ['to_library', 'Library', 'go', 'go:library'], ['hallclock', 'Look at the clock', 'look', 'look:hallclock'],
  ] },
  library: { place: 'Library', music: 'library', back: 'hall', left: 'library_w', right: 'library_e', spots: [
    ['cabinet', 'Look at the plate cabinet', 'look', 'go:c_cabinet'], ['comparator', 'Look at the brass machine', 'look', 'go:c_comparator'],
    ['papers', 'Read the almanac', 'look', 'doc:almanac'], ['cordelia', 'Look at the photograph', 'look', 'look:cordelia'], ['emily', 'Talk to Emily', 'talk', 'talk:emily'],
  ] },
  library_w: { place: 'Library', music: 'library', right: 'library', spots: [
    ['typewriter', 'Look at the typewriter', 'look', 'go:c_typewriter'], ['papers', 'Read the almanac', 'look', 'doc:almanac'], [[66, 2, 24, 72], 'Look at the books', 'look', 'look:books'],
  ] },
  library_e: { place: 'Library', music: 'library', left: 'library', spots: [
    ['cabinet', 'Look at the plate cabinet', 'look', 'go:c_cabinet'], ['to_darkroom', 'Try the darkroom door', 'go', 'do:darkroom'],
  ] },
  lounge: { place: 'Lounge', music: 'lounge', amb: 'fire', fx: 'fire', back: 'hall', right: 'lounge_e', spots: [
    ['fireplace', 'Look at the fire', 'look', 'look:fire'], ['starchart', 'Look at the star chart', 'look', 'doc:chart'], ['magazine', 'Read the magazine', 'look', 'doc:magazine'],
    ['camera', 'Look at the camera', 'look', 'go:c_camera'], ['olivia', 'Talk to Olivia', 'talk', 'talk:olivia'], ['mariah', 'Talk to Mariah', 'talk', 'talk:mariah'],
  ] },
  lounge_e: { place: 'Lounge', music: 'lounge', amb: 'fire', left: 'lounge', spots: [
    ['radio', 'Look at the radio', 'look', 'go:c_radio'], ['trunk', 'Look at the trunk', 'look', 'go:c_trunk'],
  ] },
  dome: { place: 'The Dome', music: 'dome', back: 'hall', spots: [
    ['telescope', 'Look at the telescope', 'look', 'look:telescope'], ['drive', 'Look at the clock drive', 'look', 'go:c_drive'], ['hatch', 'Look at the iron door', 'look', 'do:hatchview'],
    ['dials', 'Look at the dials', 'look', 'go:c_dials'], ['laptop', "Look at Kayla's laptop", 'look', 'go:c_laptop'], ['lantern', 'Look at the blue lantern', 'look', 'look:lantern'],
    ['to_hall', 'Go down to the hall', 'go', 'go:hall'], ['kayla', 'Talk to Kayla', 'talk', 'talk:kayla'],
  ] },
  workshop: { place: 'Workshop', music: 'workshop', amb: 'clocks', back: 'hall_w', spots: [
    ['gears', 'Look at the box of gears', 'look', 'go:c_bench'], ['clockwork', 'Look at the clockwork', 'look', 'look:clockwork'], ['cot', 'Look at the bed', 'look', 'look:cot'],
    ['photo', 'Look at the photograph', 'look', 'go:c_photo'], [[1.5, 4, 17, 46], 'Look at the clocks', 'look', 'look:clocks'], ['anthony', 'Talk to Anthony', 'talk', 'talk:anthony'],
  ] },
  darkroom: { place: 'Darkroom', music: 'dome', back: 'library_e', spots: [
    ['trays', 'Look at the trays', 'look', 'go:c_trays'], ['enlarger', 'Look at the enlarger', 'look', 'do:enlarger'], ['chart', 'Read the chart', 'look', 'doc:darkchart'],
  ] },
  chamber: { place: 'Inside the pier', music: 'dome', spots: [
    ['stone', 'Look at the shelf', 'look', 'go:c_shelf'], ['letter', 'Look at the shelf', 'look', 'go:c_shelf'], ['scale', 'Look at the great scale', 'look', 'look:scale'], ['ladder', 'Climb back up', 'go', 'do:climb'],
  ] },
  chamber0: { place: 'Inside the pier', music: 'danger', spots: [
    ['scale', 'Look at the great scale', 'look', 'go:c_scale'], ['ladder', 'Try the ladder', 'go', 'look:ladder'], [[40, 40, 18, 24], 'Look at the empty shelf', 'look', 'look:shelf0'],
  ] },
  c_portrait: { place: 'Great Hall', close: 'hall', spots: [['portrait', 'Look closer', 'look', 'look:portrait']] },
  c_chalk: { place: 'Great Hall', close: 'hall', enter: 'chalk', spots: [['chalkboard', 'Read the board', 'look', 'look:chalk']] },
  c_desk: { place: 'Great Hall', close: 'hall', spots: [['ledger', "Read the observers' log", 'look', 'doc:log'], ['phone', 'Use the phone', 'look', 'do:phone']] },
  c_orrery: { place: 'Great Hall', close: 'hall', spots: [['orrery', 'Turn the planets', 'use', 'puzzle:orrery']] },
  c_comparator: { place: 'Library', close: 'library', spots: [['comparator', 'Use the blink comparator', 'use', 'puzzle:blink']] },
  c_typewriter: { place: 'Library', close: 'library_w', spots: [['typewriter', 'Use the typewriter', 'use', 'puzzle:type']] },
  c_cabinet: { place: 'Library', close: 'library', spots: [['cabinet', 'Open a drawer', 'use', 'puzzle:cabinet']] },
  c_radio: { place: 'Lounge', close: 'lounge_e', spots: [['radio', 'Turn the dial', 'use', 'puzzle:radio']] },
  c_camera: { place: 'Lounge', close: 'lounge', spots: [['camera', 'Look at the camera', 'look', 'look:camera'], ['magazine', 'Read the magazine', 'look', 'doc:magazine']] },
  c_trunk: { place: 'Lounge', close: 'lounge_e', spots: [['trunk', 'Try the clasps', 'look', 'look:trunk']] },
  c_drive: { place: 'The Dome', close: 'dome', enter: 'drivelook', spots: [[[14, 6, 58, 88], 'Work on the clock drive', 'use', 'puzzle:gears']] },
  c_dials: { place: 'The Dome', close: 'dome', spots: [['dials', 'Aim the telescope', 'use', 'puzzle:dials']] },
  c_hatch: { place: 'The Dome', close: 'dome', spots: [['hatch', 'Try the iron door', 'use', 'do:hatch']] },
  c_hatch_open: { place: 'The Dome', close: 'dome', spots: [[[24, 4, 46, 94], 'Climb down', 'go', 'do:descend']] },
  c_laptop: { place: 'The Dome', close: 'dome', spots: [['laptop', 'Read the screen', 'look', 'look:laptop']] },
  c_bench: { place: 'Workshop', close: 'workshop', spots: [['gears', 'Look at the gears', 'look', 'do:bench']] },
  c_photo: { place: 'Workshop', close: 'workshop', enter: 'cotphoto', spots: [['photo', 'Look closer', 'look', 'look:photo']] },
  c_trays: { place: 'Darkroom', close: 'darkroom', spots: [['trays', 'Develop the picture', 'use', 'puzzle:develop']] },
  c_shelf: { place: 'Inside the pier', close: 'chamber', spots: [['stone', 'Look at the Vesper Stone', 'look', 'do:stone'], ['letter', "Read Cordelia's letter", 'look', 'do:letter']] },
  c_shelf0: { place: 'Inside the pier', close: 'chamber0', spots: [] },
  c_scale: { place: 'Inside the pier', close: 'chamber0', spots: [['scale', 'Load the scale', 'use', 'puzzle:scale']] },
};

/* What the detective thinks when looking at something. A function can depend on the story so far. */
const LOOKS = {
  sign: 'Vesper Observatory. Founded 1889. "The stars belong to everyone." Someone has scraped the snow off the word everyone.',
  domeout: s => 'The dome is dark. No, wait. Was that a blue light?',
  hallclock: 'A grandfather clock, stopped at ten past eleven. Nobody has wound it for a very long time.',
  cordelia: '"Miss C. Vane, computer, 1911." In those days, a computer was a person. She looks like she is about to correct somebody.',
  books: 'Star atlases, tide tables and one very well read copy of "Ghosts and How to Ignore Them".',
  fire: 'A good fire. It is the only warm place on this mountain.',
  telescope: s => s.has('drive') ? 'The great telescope hums as it turns, following the sky so slowly that I can only just see it move.' : 'Twenty feet of brass and glass, and it is not moving. The clock drive that turns it is broken.',
  lantern: s => s.has('anthonytrue') ? "Cordelia's lantern. Anthony has already trimmed the wick for tonight." : 'A lantern with blue glass. The metal is still slightly warm. Ghosts do not usually need oil.',
  clockwork: 'A clock with its insides out. Every screw is laid in order on a clean cloth. Whoever works here is careful.',
  cot: 'A bed, a blanket and a hot water bottle. Somebody has been living down here.',
  clocks: 'So many clocks. Some tick. Two of them are stopped at ten past eleven, just like the one in the hall.',
  scale: 'A balance taller than I am, with a row of brass weights. A chain runs from it, up the wall, to the iron door.',
  ladder: 'The iron door is shut tight, and there is no handle on this side. A chain runs down from it to the great scale.',
  shelf0: 'Only a ring in the dust, where the Vesper Stone stood for a hundred and fifteen years.',
  portrait: 'Dr Ambrose Thorne, Director, 1896 to 1931. "Discoverer of the comet." He has the smile of a man who has never been interrupted.',
  chalk: '"She saw it first." The chalk dust on the ledge is fresh. Somebody wrote this today.',
  camera: s => s.has('footage') ? 'Mariah\'s night camera. It saw more than she wanted it to.' : 'A camera that films in the dark. It is pointed at the door, and the red light is on. I would love to see last night\'s footage.',
  trunk: s => s.has('radio') ? 'Locked. A luggage tag says "AFTER DARK: MICROPHONES, SPEAKERS, FOG". One foam slot inside the lid is probably empty.' : 'A heavy equipment trunk. Locked. The luggage tag says "AFTER DARK WITH MARIAH".',
  laptop: s => s.has('platehint') ? 'Her orbit program. The comet was bright enough to photograph from the middle of October 1911.' : 'A comet\'s orbit, drawn in glowing lines. One date is circled in red: October 1911. Underneath, Kayla has typed "THIS CAN\'T BE RIGHT".',
  photo: 'Cordelia Vane, the same face as the photograph in the library. There is no dust on this frame. On the back, in faded ink: "The safest place is the one that never shakes."',
};
if (typeof module !== 'undefined') module.exports = { VIEWS, LOOKS };
