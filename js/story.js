/* Who everyone is, what they say and how the clues fit together. */
const CAST = {
  julie:   { name: 'Julie',   role: 'Head chocolatier',  room: 'kitchen',      door: 'Kitchen',      hand: 'left',  candy: 2, tread: 'heart' },
  anthony: { name: 'Anthony', role: 'Inventor',          room: 'machine',      door: 'Machine Room', hand: 'left',  candy: 5, tread: 'star' },
  olivia:  { name: 'Olivia',  role: 'Mint gardener',     room: 'conservatory', door: 'Conservatory', hand: 'left',  candy: 0, tread: 'wave' },
  kayla:   { name: 'Kayla',   role: 'Sugar sculptor',    room: 'studio',       door: 'Studio',       hand: 'right', candy: 5, tread: 'heart' },
  emily:   { name: 'Emily',   role: 'Recipe librarian',  room: 'library',      door: 'Library',      hand: 'right', candy: 2, tread: 'wave' },
  mariah:  { name: 'Mariah',  role: 'Pianist',           room: 'hall',         door: 'Stage Door',   hand: 'right', candy: 0, tread: 'star' },
};
const IDS = Object.keys(CAST);
const SWEET = { 0: 'peppermint', 2: 'butterscotch', 5: 'orange slices' }, WRAP = { 0: 'a peppermint', 2: 'a butterscotch', 5: 'an orange slice' };
const TREAD = { heart: 'hearts', star: 'stars', wave: 'waves' };

const TOPICS = {
  alibi: 'Where were you at nine?', gumdrop: 'Tell me about the Gumdrop', theory: 'Who do you suspect?', room: 'What should I look at here?',
  sign: 'Would you sign my notebook?', candy: 'What’s your favourite sweet?', shoes: 'May I see your shoes?', door: 'The recorder logged your door',
};

const TALK = {
  julie: {
    greet: ['Candy Drew! Thank goodness. Mind the caramel, it bites. Ask me anything, but I have two hundred truffles to finish by dawn.', 'happy'],
    again: ['Back already? Good. Taste this and tell me it isn’t bitter.', 'calm'],
    alibi: ['At nine I was right here, tempering chocolate. You can’t walk away from it. A degree too warm and it sulks.', 'stern'],
    gumdrop: ['It was poured the winter this manor opened. One batch, one gumdrop, real gold leaf. Nobody ever wrote the recipe down.', 'calm'],
    theory: ['I’m fond of everyone in this house. But Anthony has been asking how much the Gumdrop weighs. Why would anyone need to know that?', 'sly'],
    room: ['The sorting machine choked a few minutes after nine. Something went in that isn’t candy. If you can clear the tray, be my guest.', 'worried'],
    sign: ['My autograph? Of course. (Julie writes with the left hand and smudges the J.) The curse of every left-hander.', 'happy'],
    candy: ['Butterscotch. I can make anything in this kitchen, and I still keep butterscotch in my pocket.', 'happy'],
    shoes: ['Kitchen clogs, with little hearts on the soles. They were a present, and they grip like mad.', 'calm'],
    decoy: ['All right, I did step out. I went to the pantry for candles when the lights died. I didn’t want to admit I’d left the chocolate.', 'worried'],
    guilty: ['My door? That recorder is about as reliable as a chocolate teapot. I told you, I never left the stove.', 'stern'],
    wrong: ['Me? I wrote to you for help, and this is what I get? Look at your clues again, detective.', 'shock'],
    confess: [['…Yes. It was me. I even wrote you the letter, because part of me wanted to be caught.', 'worried'], ['There’s a crack in the Gumdrop. I found it on Monday. I thought I could mend it with fresh gold leaf before the fair, and nobody would ever have to know.', 'worried'], ['Then the storm took the lights, and I took my chance. I’m sorry, everyone. I should have just asked for help.', 'calm']],
    ending: 'By dawn six people had mended it together. The gold seam shows, and everyone agrees it looks better that way.',
  },
  anthony: {
    greet: ['You’re the detective! Welcome. Don’t touch the green lever. Or do, but tell me first.', 'happy'],
    again: ['Hello again! I’ve fixed two things since you left, and broken one. That’s progress.', 'happy'],
    alibi: ['Nine o’clock? Flat on my back under the taffy engine with a wrench. The lights went out and I said a word I won’t repeat.', 'calm'],
    gumdrop: ['Solid sugar, a hundred years old, and it has never melted. Not once. That keeps an engineer awake at night.', 'sly'],
    theory: ['Emily knows every hidden door in this place. It’s all in those old books. I only know the pipes.', 'sly'],
    room: ['The recorder on the wall logs every private door in the manor. No steam, no printout. Reroute the syrup line to the boiler and it’ll print tonight’s tape.', 'calm'],
    sign: ['(Anthony grabs the pen left-handed and draws a small robot beside the signature.) There. That’ll be worth something one day.', 'happy'],
    candy: ['Orange slices, the sugary kind. I get through a box a week. Help yourself, they’re on the console.', 'happy'],
    shoes: ['Work boots, star tread. Stars grip better than you’d think. I ran tests.', 'happy'],
    decoy: ['Okay, yes, that’s my door. I ran out to check the fuse box. It was fine. The fuse box is always fine.', 'worried'],
    guilty: ['Huh. Must be a loose contact. I’ll, er, look into it. Tomorrow. After the fair.', 'worried'],
    wrong: ['What? No! I take machines apart, not traditions. Run the numbers again.', 'shock'],
    confess: [['I was going to have it back by breakfast!', 'shock'], ['I wanted to measure it. If I could work out why it never melts, we’d never lose another batch in summer. Think of it!', 'worried'], ['Then the vault swung shut behind it, and I couldn’t remember the order of the dials. I’ve been too embarrassed to say so.', 'calm']],
    ending: 'Anthony got ten minutes, one ruler and five witnesses. The secret turned out to be honey, and the summer batches are saved.',
  },
  olivia: {
    greet: ['Shut the door, please, the orchids hate a draught. Now. What do you need?', 'calm'],
    again: ['You again. Good. You’re quieter than the others.', 'calm'],
    alibi: ['Nine is misting time. I was up the ladder with a spray bottle until the lights came back.', 'calm'],
    gumdrop: ['Do you know what’s inside it? A sugarplum seed. The last one. And they keep it under glass, like a hat.', 'stern'],
    theory: ['Julie has been on edge all week. Ask why the kitchen ordered new gold leaf.', 'sly'],
    room: ['The fountain. There’s a scale inside, and the founder was fussy: four cups exactly and the basin opens. I never had the patience.', 'calm'],
    sign: ['(Olivia wipes the soil off the left hand and signs with it.) Sorry about the smudge.', 'calm'],
    candy: ['Peppermint. I grow the stuff. It would be rude to prefer anything else.', 'happy'],
    shoes: ['Garden boots with wavy soles. They shed the mud. Mostly.', 'calm'],
    decoy: ['I went to check the outside vents. Storms crack the glass. I came straight back, and I didn’t mention it because you looked busy.', 'worried'],
    guilty: ['Doors open in a storm. It’s called wind.', 'stern'],
    wrong: ['No. And while we’re all standing here, my seedlings are getting cold. Think again.', 'stern'],
    confess: [['Yes. I took it, and I’d like you to hear why.', 'stern'], ['There is one sugarplum seed left in the world, and it’s in the middle of that sweet. The old tree is dying. You’ve all seen the leaves.', 'worried'], ['I wasn’t stealing it. I was trying to plant it. I should have trusted you to understand.', 'worried']],
    ending: 'They warmed the Gumdrop very gently and the seed slipped free. There’s a green shoot in the conservatory now, and the whole manor waters it.',
  },
  kayla: {
    greet: ['Hi! Don’t lean on anything, it’s all sugar. Including the chair. Especially the chair.', 'happy'],
    again: ['You’re back! The swan lost a feather, but we don’t talk about it in front of the swan.', 'happy'],
    alibi: ['At nine? Right here, pulling sugar for the swan. It sets in forty seconds, so I couldn’t have gone anywhere.', 'calm'],
    gumdrop: ['It’s the most perfect shape I’ve ever seen. I’ve tried to copy it eleven times. Eleven!', 'shock'],
    theory: ['Mariah’s been odd about this year’s show. The song got cut so the Gumdrop could have a longer entrance.', 'sly'],
    room: ['That old window got knocked off its frame when the lights went. The panes are all there, just muddled. Want to put it back together?', 'worried'],
    sign: ['(Kayla signs with the right hand and adds a tiny swan.) The swan is free.', 'happy'],
    candy: ['Orange slices! I melt them down for the orange glass, and then I eat the rest.', 'happy'],
    shoes: ['Sneakers with heart soles. I carved the stamp myself!', 'happy'],
    decoy: ['Fine, I ran out for ice! The swan was drooping! I was gone for two minutes.', 'shock'],
    guilty: ['My door? Weird. So weird. Anyway, have you seen the castle? It has a tiny drawbridge.', 'shock'],
    wrong: ['Me?! I can’t even keep a birthday surprise quiet. Check your clues!', 'shock'],
    confess: [['Okay! Okay. It was me. This has been the longest night of my life.', 'shock'], ['I just wanted to copy it properly, up close, in good light. I was going to put mine beside it as a surprise for everyone.', 'worried'], ['Then the lights came back and people were shouting, and I panicked and hid it. I’m so sorry.', 'worried']],
    ending: 'Number twelve came out perfect. Two gumdrops opened the fair side by side, and nobody could tell which was which. Kayla could.',
  },
  emily: {
    greet: ['Welcome to the library. Whisper if you can. The books are fine, it’s me who startles.', 'calm'],
    again: ['You left a bookmark on the floor. I’ve filed it.', 'calm'],
    alibi: ['At nine I was cataloguing recipes, alone, by lantern. Nobody checks up on a librarian, so you’ll have to take my word.', 'calm'],
    gumdrop: ['A hundred years of records, and the page about the Gumdrop is missing. I find that more interesting than the gold.', 'sly'],
    theory: ['Olivia said the Gumdrop was “wasted under glass”. I wrote it down. I write everything down.', 'sly'],
    room: ['The green book is in cipher. The founder used a cipher wheel, and I’ve been looking for it for six years. If you ever find one, do come back.', 'calm'],
    sign: ['(Emily signs neatly with the right hand, then adds the date.) I’ve put the time as well.', 'happy'],
    candy: ['Butterscotch. It’s a quiet sweet. Nobody ever heard a butterscotch.', 'happy'],
    shoes: ['Library slippers with a wavy sole. They don’t squeak.', 'calm'],
    decoy: ['I did step out. I heard the piano lid close in the Hall and went to look. Nobody was there. I should have told you.', 'worried'],
    guilty: ['Is that so? I’d want to see a second source before I put it in the record.', 'stern'],
    wrong: ['I’m afraid your references don’t support that conclusion. Please check them.', 'stern'],
    confess: [['Yes. You’ve read the evidence correctly. I’d expect nothing less.', 'calm'], ['I found the missing page. The founder never owned the Gumdrop. The whole town made it together, every family brought a spoon of sugar.', 'worried'], ['I hid it until I could prove it, because I was afraid nobody would listen to a footnote.', 'worried']],
    ending: 'The page was read aloud at sunrise. There’s a new brass plate on the pedestal, and it has every family’s name on it.',
  },
  mariah: {
    greet: ['Candy Drew, in person! Forgive the gloomy chord. It felt like that kind of evening.', 'sly'],
    again: ['Ah, the detective returns. Shall I play something suspenseful?', 'happy'],
    alibi: ['I’d gone behind the stage door to change for rehearsal. The lights went out, and I stood very still, like any sensible performer.', 'calm'],
    gumdrop: ['Every winter I play and they lift the dome. In a hundred years the Gumdrop has never missed its cue. Until tonight.', 'worried'],
    theory: ['Kayla stood staring at that dome for an hour yesterday. Sketchbook and everything.', 'sly'],
    room: ['They say the founder’s tune opens something inside this piano. The music is on the stand. You try it, my hands are still shaking.', 'worried'],
    sign: ['(Mariah signs with the right hand, a huge looping M.) I’ve practised.', 'happy'],
    candy: ['Peppermint. It’s good for the voice, and the wrapper makes a lovely crackle in the quiet bits.', 'happy'],
    shoes: ['Stage boots. There are stars on the soles. Nobody sees them but me.', 'sly'],
    decoy: ['Caught. I slipped out for a glass of water. A performer has needs.', 'sly'],
    guilty: ['Darling, a stage door is always opening. That’s what it’s for.', 'sly'],
    wrong: ['A false accusation! In front of an audience! You’ll want to rewrite that scene.', 'shock'],
    confess: [['Bravo. Truly. I wondered if anyone would notice.', 'sly'], ['They cut the song. A hundred years of that tune, gone, to make room for a longer drum roll.', 'worried'], ['I thought if the Gumdrop were late, just once, somebody would hear how quiet it was without the music. I never meant to frighten anyone.', 'worried']],
    ending: 'The fair opened with the whole song, all four verses. Nobody missed the drum roll.',
  },
};

/* What each clue says once it has been found */
const CLUES = {
  smudge:  { title: 'Thumbprint on the dome', body: g => `The thumb pressed the latch from the ${CAST[g.culprit].hand}. Whoever lifted the dome is ${CAST[g.culprit].hand}-handed.`, short: g => `The thief is ${CAST[g.culprit].hand}-handed.`, ask: 'Ask each suspect to sign your notebook.', trait: 'hand' },
  wrapper: { title: 'Wrapper from the sorter', body: g => `It’s ${WRAP[CAST[g.culprit].candy]} wrapper, dropped into the machine during the blackout. It still smells fresh.`, short: g => `The thief dropped ${WRAP[CAST[g.culprit].candy]} wrapper.`, ask: 'Ask each suspect about their favourite sweet.', trait: 'candy' },
  print:   { title: 'Shoe print in the sugar', body: g => `A fresh print in spilled sugar, pointing at the vault. The sole is covered in ${TREAD[CAST[g.culprit].tread]}.`, short: g => `The thief’s soles have ${TREAD[CAST[g.culprit].tread]}.`, ask: 'Ask to see everyone’s shoes.', trait: 'tread' },
  tape:    { title: 'Door recorder tape', body: g => `Only two private doors opened during the blackout: ${CAST[g.doors[0]].door} and ${CAST[g.doors[1]].door}. One of them belongs to the thief.`, short: g => `Doors opened: ${CAST[g.doors[0]].door} and ${CAST[g.doors[1]].door}.`, ask: g => `Ask ${CAST[g.doors[0]].name} and ${CAST[g.doors[1]].name} about it.`, trait: 'door' },
};
const ITEMS = {
  wheel: { title: 'Cipher wheel', body: () => 'It was in the hidden drawer of the piano. Two brass rings of letters, made to turn against each other.' },
  key:   { title: 'Winding key', body: () => 'It was at the bottom of the fountain. The handle is shaped like a clock face.' },
  time:  { title: 'Decoded page', body: g => `The green book says: “${cipherText(g)}.”` },
  glass: { title: 'Window sketch', body: g => `Along the bottom of the stained glass, marked with one to four dots: ${g.order.map(k => CANDY[k].toLowerCase()).join(', ')}.` },
  gumdrop: { title: 'The Golden Gumdrop', body: () => 'Safe and whole, and warmer than you’d expect. Now to find out who hid it.' },
};
const HOURS = ['Twelve', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven'];
const MINS = { 5: 'five', 10: 'ten', 20: 'twenty', 25: 'twenty five' };
const cipherText = g => `Set the hands to ${MINS[g.time[1]]} past ${HOURS[g.time[0] % 12].toLowerCase()}`;
const TUNES = [[4, 2, 4, 5, 4, 2, 0], [0, 2, 4, 7, 5, 4, 2], [7, 4, 5, 2, 4, 0, 2], [2, 4, 5, 4, 7, 5, 0]];

const LETTER = ['Dear Candy Drew,', 'For a hundred winters the Sugarplum Fair has opened with the Golden Gumdrop. At nine tonight the storm put out the lights at Peppermint Manor. When they came back, the Gumdrop was gone.', 'The snow has closed the road, so nobody has left. It was one of the six of us.', 'The fair opens at dawn. Please hurry.', 'Julie'];

const pick = (a, r = Math.random) => a[r() * a.length | 0];
const shuffled = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
function newCase(level, last) {
  const culprit = pick(IDS.filter(i => i !== last)), decoy = pick(IDS.filter(i => i !== culprit));
  return {
    v: 1, level, culprit, decoy, doors: shuffled([culprit, decoy]), order: shuffled([0, 1, 2, 3, 4, 5]).slice(0, 4),
    time: [1 + (Math.random() * 12 | 0), pick([5, 10, 20, 25])], hands: [9, 0], shift: 3 + (Math.random() * 20 | 0), tune: Math.random() * TUNES.length | 0,
    room: 'hall', f: {}, clues: [], items: [], asked: {}, marks: {}, met: {}, hints: 0, secs: 0, wrong: [],
  };
}
/* Does this suspect fit this clue? */
const fits = (g, id, clue) => clue === 'tape' ? g.doors.includes(id) : CAST[id][CLUES[clue].trait] === CAST[g.culprit][CLUES[clue].trait];
/* Has the player learned the matching fact yet? */
const FACT = { smudge: 'sign', wrapper: 'candy', print: 'shoes', tape: 'door' };
const knows = (g, id, clue) => clue === 'tape' ? g.clues.includes('tape') : !!(g.asked[id] || {})[FACT[clue]];

/* The hint line, from nudge to answer */
function hintFor(g) {
  const f = g.f, c = g.clues;
  if (!c.includes('smudge')) return ['Start where the crime happened.', 'Look closely at the glass dome in the Grand Hall.'];
  if (!f.piano) return ['There’s a tune waiting to be played.', 'Play the notes on the music stand, on the piano in the Grand Hall.'];
  if (!f.cipher) return ['You’re carrying something Emily has wanted for years.', 'Use the cipher wheel on the green book in the Library. Turn it until the words make sense.'];
  if (!f.sorter) return ['Something is stuck in the Kitchen.', 'Clear the sorting machine in the Chocolate Kitchen by matching three or more sweets.'];
  if (!f.fountain) return ['The fountain is fussy about amounts.', g.level === 'junior' ? 'In the Conservatory: fill the 3, pour it into the 5, fill the 3 again and top up the 5. One cup is left in the 3. Empty the 5, pour that cup in, then add a full 3.' : 'In the Conservatory, from the full 8: 8 to 5, 5 to 3, 3 to 8, 5 to 3, 8 to 5, then 5 to 3. Four cups are left in the 5.'];
  if (!f.pipes) return ['The door recorder needs steam.', 'Turn the pipes on the Machine Room panel until syrup runs from left to right.'];
  if (!f.glass) return ['A picture in the Sugar Studio is in pieces.', 'Swap the panes of the stained glass until the picture is whole.'];
  if (!f.clock) return ['You know a time, and you have a key.', `In the Grand Hall, set the grandfather clock to ${MINS[g.time[1]]} past ${HOURS[g.time[0] % 12].toLowerCase()} and turn the key.`];
  if (!c.includes('print')) return ['Mind where you step in the vault.', 'Look at the spilled sugar on the vault floor.'];
  if (!f.vault) return ['The window in the Studio is a set of instructions.', `Set the vault dials to ${g.order.map(k => CANDY[k].toLowerCase()).join(', ')}.`];
  const todo = IDS.filter(i => ['smudge', 'wrapper', 'print'].some(k => !knows(g, i, k)));
  if (todo.length) return ['Match each clue to a person.', `You still have questions for ${todo.map(i => CAST[i].name).join(', ')}.`];
  return ['Only one person fits every clue.', 'Open the notebook, compare the suspects with the clues, then gather everyone.'];
}
function goalFor(g) {
  const f = g.f;
  if (f.won) return 'Case closed.';
  if (!g.clues.includes('smudge')) return 'Look for clues at the scene of the crime.';
  if (f.vault) return 'Work out who fits every clue, then gather everyone.';
  if (f.clock) return 'Open the hidden vault.';
  if (f.cipher && f.fountain) return 'Try the grandfather clock in the Hall.';
  return 'Search the rooms and question everyone.';
}
