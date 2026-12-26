/* The mystery: people, dialogue, clues, documents and hints.
   A line is [mood, text]. Moods: n neutral, h happy, w worried, s stern.
   Every spoken line has a recording in voice/. Run tools/voice.py after changing one. */
'use strict';
const PEOPLE = {
  julie:   { name: 'Julie',   job: 'Director of the observatory', room: 'hall' },
  kayla:   { name: 'Kayla',   job: 'Astronomer', room: 'dome' },
  emily:   { name: 'Emily',   job: 'Archivist', room: 'library' },
  anthony: { name: 'Anthony', job: 'Caretaker and clockmaker', room: 'workshop' },
  olivia:  { name: 'Olivia',  job: 'Auction house valuer', room: 'lounge' },
  mariah:  { name: 'Mariah',  job: 'Host of After Dark with Mariah', room: 'lounge' },
};

/* s.has(flag) is true once something has happened. do: 'a b' sets flags, '+item' gives an item, '-item' takes it. */
const TALK = {
  julie: {
    first: [['h', 'Detective! Thank goodness. You got up the mountain an hour before the snow closed the road.'], ['w', "I'm Julie. I run Vesper Observatory, for as long as there's still an observatory to run."]],
    again: [['n', 'Any news, Detective?']],
    bye: [['n', 'Be careful up there. Some of these stairs are older than the comet.']],
    topics: [
      { id: 'what', q: "What's been happening here?", do: '+threat', lines: [
        ['n', 'Comet Thorne comes back tonight, for the first time since nineteen eleven. Tomorrow, three hundred guests arrive to celebrate our reopening.'],
        ['w', "But someone wants us shut. The telescope's clock drive was wrecked. There are voices in the walls. And last night, this was under my door."]] },
      { id: 'who', q: "Who's in the building tonight?", lines: [
        ['n', 'Kayla is our astronomer, up in the dome. Emily keeps the archive, in the library.'],
        ['n', 'Anthony looks after the machinery downstairs. Olivia and Mariah are in the lounge. One sells antiques, and one hunts ghosts.'],
        ['w', 'With the road closed, nobody can leave. Whoever did this is still under our roof.']] },
      { id: 'stone', q: 'What is the Vesper Stone?', lines: [
        ['n', 'A meteorite, cut like a slice of cake and full of green gold crystals. It was the pride of the observatory.'],
        ['n', 'It disappeared on the fourteenth of November, nineteen eleven. So did an assistant named Cordelia Vane.'],
        ['s', 'The director, Ambrose Thorne, called her a thief. Nobody here ever saw her, or the Stone, again.']] },
      { id: 'ghost', q: 'Do you believe in the ghost?', lines: [
        ['n', "People say Cordelia's blue lantern still burns in the dome, every night at ten past eleven."],
        ['w', "A week ago I'd have laughed. Then I saw it."]] },
      { id: 'log', q: 'Do you have any records from 1911?', if: s => s.has('drive'), do: 'logok', lines: [
        ['n', "The observers' log is right here on my desk. Help yourself. Mind the spine, it's older than both of us put together."]] },
      { id: 'money', q: 'Is the observatory in trouble?', if: s => s.has('offer'), do: 'money', lines: [
        ['w', "You've been talking to Olivia. Yes. If tomorrow fails, the bank takes the building, and she sells what's left."],
        ['n', "That's exactly why I'd never wreck my own telescope. I need it working more than anyone."]] },
      { id: 'accuse', q: 'Gather everyone. I know who did it.', if: s => s.has('escaped'), act: 'finale', repeat: true, lines: [
        ['w', "Then let's not waste a second. Everyone, into the hall, please!"]] },
    ],
  },
  kayla: {
    first: [['h', "Mind the cables! Oh, you're the detective. I'm Kayla. I'd shake hands, but I'm holding a comet together with arithmetic."]],
    again: [['n', 'Still clouds. Still snow. Still hopeful.']],
    bye: [['h', 'Keep looking up. Well, keep looking. Up is my job.']],
    topics: [
      { id: 'drive', q: 'What happened to the telescope?', lines: [
        ['s', "Somebody pulled three gears out of the clock drive. Without it, the telescope can't follow the sky."],
        ['n', "The cabinet's on the brick pier, there. Anthony has spare gears downstairs, if you're good with puzzles."]] },
      { id: 'pier', q: "What's the brick tower for?", lines: [
        ['n', "That's the pier. It holds the telescope up, and it doesn't touch the rest of the building anywhere."],
        ['n', "That way, footsteps can't shake the view. Every big observatory has one."]] },
      { id: 'night', q: 'Where were you last night?', lines: [
        ['n', 'Right here until two. The heating is off in the dome, because warm air blurs the stars. My toes went off at about midnight.']] },
      { id: 'chalk', q: 'Did you write on the blackboard downstairs?', if: s => s.has('chalk') && !s.has('first'), lines: [
        ['s', "It's a blackboard. Lots of people use it."],
        ['w', "Look, if you want to know who saw the comet first, don't ask me. Ask the plates in the archive."]] },
      { id: 'glove', q: 'Do you wear white gloves up here?', if: s => s.has('glove'), lines: [
        ['n', "For this? No. Cotton slips on brass. I'd drop a gear on my foot."]] },
      { id: 'fixed', q: 'The clock drive is running again.', if: s => s.has('drive'), do: 'platehint', lines: [
        ['h', "Listen to that! She's purring. You are officially my favourite person on this mountain."],
        ['n', "Now I can tell you what's bothering me. I ran the comet's orbit backwards. It was bright enough to photograph in October, nineteen eleven."],
        ['s', 'But Doctor Thorne says he discovered it on the fourteenth of November. So what was everyone looking at for a month?'],
        ['n', 'The glass plates are filed by date, in the library. Find two clear October nights when Cordelia was observing, and compare them.']] },
      { id: 'first', q: 'Cordelia photographed the comet first.', if: s => s.has('first'), do: 'chalkdone', lines: [
        ['h', 'I knew it! Twenty six days before him. He put his name on her comet.'],
        ['w', 'All right. The blackboard was me. I was afraid nobody would listen to a new hire calling the founder a liar.']] },
      { id: 'stars', q: 'How do I aim the telescope at a star?', if: s => s.has('diary'), do: 'starhint', lines: [
        ['n', 'Easy. Set two dials. Right ascension is how far round the sky, in hours. Declination is how far up, in degrees.'],
        ['n', "There's a star chart over the fireplace in the lounge, with all the bright ones on it."]] },
    ],
  },
  emily: {
    first: [['h', "Oh, hello! You must be the detective. I'm Emily, the archivist. Please, ask me anything. It's so quiet in here."]],
    again: [['h', "Back again? Good. Tell me everything you've found."]],
    bye: [['h', 'Do come and tell me if you find anything. Before the others, I mean.']],
    topics: [
      { id: 'work', q: 'What do you do here?', lines: [
        ['n', 'I look after eleven thousand glass photographs of the sky. One drop, one sneeze, and a night of history is gone.'],
        ['n', 'So, gloves on, voices down, and no hot chocolate near the cabinet.']] },
      { id: 'cordelia', q: 'What do you know about Cordelia Vane?', do: 'diarylie', lines: [
        ['n', 'She measured plates for Doctor Thorne. Clever, they say. Bitter, too. Then she stole the Stone and ran.'],
        ['n', "She did keep a diary, but the archive's copy was lost long before my time."]] },
      { id: 'dark', q: "What's behind the red lamp?", do: 'darkasked', lines: [
        ['n', "The old darkroom. It's been locked for years. The key vanished ages ago."],
        ['w', "There's nothing in there but dust and bad smells. Honestly, I wouldn't bother."]] },
      { id: 'type', q: 'Whose typewriter is that?', lines: [
        ['n', "It belongs to the archive. Anyone can use it. People wander in and out of here all day."]] },
      { id: 'night', q: 'Where were you last night?', lines: [
        ['n', "In bed by ten, with a book. I didn't hear a thing until breakfast."]] },
      { id: 'plates', q: 'May I look at the plates from 1911?', if: s => s.has('platehint'), do: 'platesok', lines: [
        ['n', "Of course. Every drawer has a date on it. You'll want the observers' log, to know which nights are worth looking at. It's on Julie's desk."]] },
      { id: 'first', q: 'The plates show Cordelia found the comet.', if: s => s.has('first'), do: 'lawyers', lines: [
        ['n', 'Really? How marvellous.'],
        ['s', "I do hope you won't shout about it tonight. The Thorne family still has very good lawyers. Believe me."]] },
      { id: 'hide', q: 'Where would Cordelia have hidden something?', if: s => s.has('diary'), do: 'slip', lines: [
        ['n', "Oh, somewhere nobody would think of. I can picture her down there at her little desk, writing by that blue lantern."],
        ['w', 'I mean, I imagine so. Everyone had lanterns.']] },
      { id: 'brooch', q: "That's a beautiful brooch.", if: s => s.has('photo'), do: 'broochtalk', lines: [
        ['h', "Thank you! It was my great grandmother's. I'm never without it."],
        ['n', 'Why do you ask?']] },
    ],
  },
  anthony: {
    first: [['n', "Careful, that bench bites. I'm Anthony. If it ticks, turns or leaks in this building, it's mine."]],
    again: [['n', 'Still ticking. What do you need?']],
    bye: [['n', 'Shut the door on your way out. It keeps the heat in, and the ghosts honest.']],
    topics: [
      { id: 'work', q: 'What do you do here?', lines: [
        ['n', 'I keep the boiler lit, the clocks wound and the telescope turning. Or I did, until somebody took a wrench to it.']] },
      { id: 'gears', q: 'I need spare gears for the clock drive.', if: s => s.has('drivelook') && !s.has('gears'), do: 'gears +gears', lines: [
        ['h', "You're going to fix her yourself? Good. Take the box on the bench."],
        ['n', "Each gear has to touch the next one. If there's a gap, it's too small. If it jams, it's too big."]] },
      { id: 'clocks', q: 'Why have some of these clocks stopped at 11:10?', do: 'clocks', lines: [
        ['n', "That's when Cordelia Vane was last seen. The clocks were stopped that night, and never wound again."],
        ['w', 'I could fix them. I just never felt I had the right.']] },
      { id: 'night', q: 'Where were you last night?', lines: [
        ['s', 'Down here. Working.'],
        ['w', "Yes, I know there's a bed in the corner. It's a long drive home, all right?"]] },
      { id: 'glove', q: 'Is this scrap from one of your gloves?', if: s => s.has('glove'), lines: [
        ['n', "White cotton? Down here? It'd be black in a minute."]] },
      { id: 'photo', q: "Why do you keep Cordelia's picture by your bed?", if: s => s.has('cotphoto') && !s.has('footage'), lines: [
        ['s', 'It came with the room.']] },
      { id: 'lantern', q: 'The camera shows you carrying a blue lantern.', if: s => s.has('footage'), do: 'anthonytrue', lines: [
        ['w', "So that's that, then. It's me. Every night at ten past eleven, I light it for her."],
        ['w', "Cordelia Vane was my great grandmother. She didn't run off rich. She raised four children and mended clocks, and nobody ever believed her."],
        ['s', "I took this job to find the proof. But I never touched that clock drive. I'd sooner break my own arm."],
        ['n', 'She used to tell her children one thing. The safest place is the one that never shakes.']] },
    ],
  },
  olivia: {
    first: [['n', "You're the detective. I'm Olivia. I value old things for an auction house, so forgive me if I stare at the furniture."]],
    again: [['n', "Yes, Detective? I have a fire and no signal, so I'm all yours."]],
    bye: [['n', "Good luck. I'd rather sell an honest teapot than a stolen star."]],
    topics: [
      { id: 'why', q: 'Why is an auction house here?', lines: [
        ['n', 'Julie invited me to value the collection. Brass, glass, books. All very proper.'],
        ['s', 'Anything beyond that is confidential.']] },
      { id: 'worth', q: 'What would the Vesper Stone be worth?', lines: [
        ['n', 'A piece that size, with that history? Two million. Perhaps three, on a good night.']] },
      { id: 'night', q: 'Where were you last night?', do: 'voice', lines: [
        ['n', "Here by the fire, until the talking started. A woman's voice, over by that radio."],
        ['w', "I went to bed with the lamp on, and I'm not ashamed of it."]] },
      { id: 'glove', q: 'Do you recognise this cotton?', if: s => s.has('glove'), do: 'glovehint', lines: [
        ['n', "It's from a handling glove. People wear them so they don't leave fingerprints on glass or silver."],
        ['n', 'I own a pair for porcelain. They are in my suitcase, and both of them are whole.']] },
      { id: 'offer', q: 'I can prove Cordelia was telling the truth.', if: s => s.has('first') && !s.has('offer'), do: 'offer +offer', lines: [
        ['n', "Can you? Then I'd better be honest as well. This is why I really came."],
        ['n', 'It arrived a month ago, with no signature. Somebody is offering to sell me the Vesper Stone.'],
        ['s', 'They promise to deliver it this weekend. So they expect to find it here. Tonight.']] },
      { id: 'typed', q: 'Do you know who typed this letter?', if: s => s.has('offer'), do: 'typehint', lines: [
        ['n', "No. But look at the typing. One of the letters drops below the line, every single time. Find that typewriter, and you've found your seller's desk."]] },
    ],
  },
  mariah: {
    first: [['h', "Don't move! Oh, that's beautiful. The firelight, the worried little frown. I'm Mariah, from After Dark with Mariah. Eight hundred thousand viewers."]],
    again: [['h', 'Detective! Say something mysterious.']],
    bye: [['h', 'If you see her, get her good side.']],
    topics: [
      { id: 'ghost', q: 'Are you here for the ghost?', do: 'voice', lines: [
        ['h', "Cordelia Vane, the lady with the blue lantern. She's been whispering through these walls for three nights."],
        ['n', 'Listen to that old radio after dark. I dare you.']] },
      { id: 'night', q: 'Where were you last night?', lines: [
        ['n', "Filming. My cameras run all night. But you can't see the footage. It's exclusive."]] },
      { id: 'kit', q: "That's a lot of equipment.", lines: [
        ['n', "Two cameras, six microphones and a smoke machine. The smoke machine is for atmosphere. Don't write that down."]] },
      { id: 'glove', q: 'Are you missing a glove?', if: s => s.has('glove'), lines: [
        ['h', 'Mine are black lace, darling. White shows the dust.']] },
      { id: 'voice', q: 'I found your speaker inside the radio.', if: s => s.has('radio') && !s.has('footage'), do: 'footage darkkey +footage +darkkey', lines: [
        ['w', "Ah. You heard take three, didn't you?"],
        ['w', "All right, the voice was me. The show needed a ghost, and the ghost wasn't trying. But I never broke anything. I swear."],
        ['n', "Let me make it up to you. Here's the real footage. The part I couldn't explain."],
        ['n', 'At ten past eleven, a tall man carries a blue lantern up to the dome. Then at twenty to three, somebody small, in a hood, comes out of that locked darkroom.'],
        ['w', 'And I found this key under the sofa cushions. I think Hood dropped it.']] },
    ],
  },
};

/* Lines spoken in the finale */
const FINALE = {
  open: [['julie', 'w', "Everyone's here, Detective. The Stone is gone, and nobody can leave. Who did this?"]],
  wrong: {
    julie: [['julie', 's', 'Me? I hired you!']], kayla: [['kayla', 's', 'I was up a ladder with a frozen nose. Try again.']],
    anthony: [['anthony', 'w', 'After everything I told you?']], olivia: [['olivia', 's', "If I'd stolen it, I'd have brought a bigger suitcase."]],
    mariah: [['mariah', 'w', 'I fake ghosts, not burglaries!']],
  },
  lost: [['julie', 'w', "Detective, while we argued, the real thief slipped out through the snow. The Stone is gone for good."]],
  deny: [['emily', 'h', "Me? Detective, I've done nothing but help you."], ['emily', 'n', 'What proof could you possibly have?']],
  weak: [['emily', 'h', "That doesn't prove anything about me, does it?"]],
  proof: {
    photo: [['emily', 'w', 'The reflection in the glass. I was so careful with the light.']],
    type: [['emily', 's', 'Plenty of people could have used that typewriter.']],
    glove: [['emily', 's', 'Cotton is cotton. You can find it anywhere.']],
    slip: [['emily', 'w', "I said that? Down there? No. I couldn't have."]],
  },
  confess: [
    ['emily', 's', 'Fine. Ambrose Thorne was my great grandfather. Everything my family has, we have because that comet carries our name.'],
    ['emily', 's', "I found Cordelia's diary in my first week. It said she had hidden the Stone, and the proof. I needed both. One to sell, and one to burn."],
    ['emily', 'w', 'I only wanted everyone to go home, so I could search in peace. Then you turned up, and found it in one night.'],
    ['emily', 's', "The Stone is in the plate cabinet. The fourteenth of November. I thought he'd enjoy the company."],
    ['anthony', 'h', 'She saw it first. Would somebody please say it for the record?'],
    ['kayla', 'h', "I'm filing the paperwork tonight. From now on, it's Comet Vane."],
    ['mariah', 'h', "And I got the whole thing on camera. Nobody needs a ghost after this."],
    ['olivia', 'h', "The Stone isn't for sale, I take it? Good. I'd only have cried at the auction."],
    ['julie', 'h', 'Three hundred guests tomorrow, a lost meteorite, and a brand new comet. Detective, please tell me you can stay for breakfast.'],
  ],
};
const RADIO_LINES = [['mariah', 'w', 'She saw it first. She saw it first.'], ['mariah', 'n', 'All right, that was take three. Sadder this time.']];

/* Phone calls */
const CALLS = {
  kayla: [['kayla', 'n', "Dome, Kayla speaking. If it's about the noise, that was me and the ladder."]],
  emily: [['emily', 'h', "Library! Oh, it's you. Have you found something? Shall I come and look?"]],
  anthony: [['anthony', 'n', "Workshop. If it's the hot water, give it a minute."]],
  olivia: [['olivia', 'n', 'Lounge. Yes, the phone in here works. No, the coffee does not.']],
  mariah: [['mariah', 'h', 'You have reached After Dark. Please leave your scream after the tone.']],
};
/* The first hint whose test is true is the one Julie gives. */
const HINTS = [
  [s => !s.has('threat'), 'Come and see me at the front desk. I need to tell you what has been going on.'],
  [s => !s.has('drivelook'), "Start with the telescope. Go up the stairs to the dome, and open the clock drive cabinet on the brick pier."],
  [s => !s.has('gears'), 'Anthony keeps spare gears in the workshop. Ask him for some.'],
  [s => !s.has('drive'), 'Take those gears back up to the clock drive. Each one must just touch its neighbours.'],
  [s => !s.has('platehint'), 'Tell Kayla the drive is running. I think she has something on her mind.'],
  [s => !s.has('plates'), "Read the observers' log on my desk. You want two clear October nights when Cordelia was observing. Then open those drawers in the library."],
  [s => !s.has('first'), 'Put both plates in the blink comparator on the library table. Stars stay still. Comets move.'],
  [s => !s.has('radio') && !s.has('footage'), 'People keep hearing a voice near the old radio in the lounge. Try tuning it.'],
  [s => !s.has('footage'), 'Ask Mariah about that speaker in the radio.'],
  [s => !s.has('photo'), "If you have a darkroom key, use it. The door is in the library, under the red lamp. There's a chart on the wall that tells you what to do."],
  [s => !s.has('diary'), "Cordelia scratched a message on her plate. The almanac on the library table says where the planets were that night. Set the orrery in the hall to match."],
  [s => !s.has('offer'), 'Olivia is hiding something. Tell her what the plates proved.'],
  [s => !s.has('type'), "You have two typed letters now. Try the typewriter in the library, and compare."],
  [s => !s.has('anthonytrue'), "Ask Anthony about that lantern. He's a good man, but he's keeping something from me."],
  [s => !s.has('slip'), 'Ask Emily where Cordelia might have hidden something. She knows that story better than anyone.'],
  [s => !s.has('hatch'), "Read Cordelia's diary again. It names three stars. The chart over the lounge fireplace tells you where they are. Then use the dials beside the telescope."],
  [s => !s.has('open'), 'I heard something move in the pier! Try that star shaped key in the iron door.'],
  [s => !s.has('escaped'), "You're so close. Read what she left on that shelf."],
  [() => true, "When you're ready to name the thief, come and talk to me at the desk. I'll gather everyone in the hall."],
];

const ITEMS = {
  invite: { name: "Julie's letter", icon: 'letter', doc: 'invite' }, threat: { name: 'Typed threat', icon: 'typed', doc: 'threat' },
  glove: { name: 'Scrap of white cotton', icon: 'glove', look: 'Clean white cotton, torn from a glove. It was caught on a peg inside the clock drive.' },
  gears: { name: 'Box of gears', icon: 'gear', look: 'Brass gears in several sizes, from Anthony. They belong in the clock drive.' },
  plates: { name: 'Two glass plates', icon: 'plate', look: 'Photographs of the sky on glass. 19 October and 22 October 1911, both marked C.V.' },
  key: { name: 'Star key', icon: 'key', look: 'A heavy brass key that ends in an eight pointed star.' },
  diary: { name: "Cordelia's diary", icon: 'diary', doc: 'diary' },
  footage: { name: "Mariah's footage", icon: 'phone', look: '11:10 pm: a tall man climbs to the dome with a blue lantern. 2:40 am: somebody small, in a hood, leaves the darkroom.' },
  darkkey: { name: 'Darkroom key', icon: 'key', look: 'A small old key. Mariah found it under the sofa cushions.' },
  photo: { name: 'Developed photograph', icon: 'photo', doc: 'photo' },
  offer: { name: 'Anonymous letter', icon: 'typed', doc: 'offer' },
  proof: { name: "Cordelia's last letter", icon: 'letter', doc: 'proof' },
};

/* Clues: what goes in the journal, and which can be used as proof */
const CLUES = {
  threat: { t: 'A typed threat', d: 'Slipped under Julie\'s door: close the observatory. One letter in the typing keeps dropping below the line.', proof: 1 },
  chalk: { t: '"She saw it first"', d: 'Chalked on the hall blackboard. Who is "she"?', proof: 1 },
  glove: { t: 'Torn white cotton', d: 'From a handling glove, caught inside the wrecked clock drive.', proof: 1 },
  first: { t: 'Cordelia found the comet', d: 'Her plates of 19 and 22 October 1911 show it moving, 26 days before Dr Thorne "discovered" it.', proof: 1 },
  radio: { t: 'The voice in the radio', d: 'A small speaker, playing a recording. The ghost asks for another take.', proof: 1 },
  footage: { t: 'Two people on camera', d: 'A tall man with a blue lantern at 11:10, and a small hooded figure leaving the locked darkroom at 2:40.', proof: 1 },
  photo: { t: 'A brooch in the glass', d: 'Someone secretly photographed Cordelia\'s "lost" diary. The glass reflects an oval cameo brooch.', proof: 1 },
  offer: { t: 'The Stone is for sale', d: 'A letter offers Olivia the Vesper Stone. It has the same faulty typing as the threat.', proof: 1 },
  type: { t: 'The faulty typewriter', d: 'The archive typewriter in the library drops its letter E, exactly like the typed letters I was shown.', proof: 1 },
  anthonytrue: { t: 'The lantern in the dome', d: 'Anthony lights it for Cordelia, his great grandmother.', proof: 1 },
  slip: { t: 'A slip of the tongue', d: 'Emily pictured Cordelia "down there at her little desk" with a blue lantern. Down where?', proof: 1 },
};
const GOOD_PROOF = ['photo', 'type', 'glove', 'slip'];

/* Shown as a checklist in Stargazer mode */
const TASKS = [
  ['Ask Julie what has been happening', s => s.has('threat')],
  ['Look inside the telescope\'s clock drive', s => s.has('drivelook')],
  ['Repair the clock drive', s => s.has('drive'), s => s.has('drivelook')],
  ['Find two of Cordelia\'s October plates', s => s.has('plates'), s => s.has('platehint')],
  ['Compare the plates', s => s.has('first'), s => s.has('plates')],
  ['Find out where the voice comes from', s => s.has('radio'), s => s.has('voice')],
  ['Search the locked darkroom', s => s.has('photo'), s => s.has('darkkey')],
  ['Set the orrery to 19 October 1911', s => s.has('diary'), s => s.has('first')],
  ['Find the typewriter with the faulty letter', s => s.has('type'), s => s.has('threat')],
  ['Aim the telescope at Cordelia\'s three stars', s => s.has('hatch'), s => s.has('diary')],
  ['Open the iron door in the pier', s => s.has('open'), s => s.has('hatch')],
  ['Name the thief', s => s.has('solved'), s => s.has('escaped')],
];

/* Facts about people, revealed in the journal as you learn them */
const FACTS = {
  julie: [['met:julie', 'Hired me. Runs the observatory.'], ['money', 'The bank takes the building if tomorrow fails. She needs the telescope working.']],
  kayla: [['met:kayla', 'Astronomer. Was in the dome until two.'], ['chalkdone', 'Wrote "She saw it first" on the blackboard.']],
  emily: [['met:emily', 'Archivist. Says she was in bed by ten.'], ['diarylie', "Says Cordelia's diary was lost before her time."], ['darkasked', 'Says the darkroom has been locked for years.'], ['lawyers', 'Knows a lot about the Thorne family\'s lawyers.'], ['broochtalk', 'Wears her great grandmother\'s cameo brooch every day.']],
  anthony: [['met:anthony', 'Caretaker. Seems to be living in the workshop.'], ['cotphoto', "Keeps Cordelia's photograph by his bed."], ['anthonytrue', "Cordelia's great grandson. Lights the blue lantern."]],
  olivia: [['met:olivia', 'Values antiques for an auction house.'], ['offer', 'Came because somebody offered to sell her the Vesper Stone.']],
  mariah: [['met:mariah', 'Films a ghost show in the lounge.'], ['footage', 'Faked the ghostly voice. Gave me her real footage.']],
};

const STARS = [['Betelgeuse', "shoulder of Orion, the Hunter", 6, 7], ['Rigel', "foot of Orion, the Hunter", 5, -8], ['Vega', "in Lyra, the Harp", 19, 39], ['Altair', "in Aquila, the Eagle", 20, 9], ['Sirius', "in Canis Major, the Great Dog", 7, -17], ['Capella', "in Auriga, the Charioteer", 5, 46], ['Arcturus', "in Bo\u00f6tes, the Herdsman", 14, 19], ['Deneb', "tail of Cygnus, the Swan", 21, 45], ['Polaris', "the North Star, which never moves", 3, 89]];
const STAR_ORDER = ['Betelgeuse', 'Vega', 'Polaris'];
const PLANETS = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ALMANAC = { '19 September': [3, 11, 8, 4, 6], '19 October': [7, 0, 9, 4, 6], '19 November': [11, 2, 10, 5, 7] };
const LOG = [['3 October', 'Clear', 'A. Thorne', 'Saturn, very fine'], ['8 October', 'Cloud', 'C. Vane', 'No plate taken'], ['12 October', 'Clear', 'A. Thorne', 'Lamp left on. Plate fogged'], ['19 October', 'Clear', 'C. Vane', 'One plate, two hours'], ['20 October', 'Snow', 'C. Vane', 'Dome shut'], ['22 October', 'Clear', 'C. Vane', 'One plate. Told Dr T. at once'], ['27 October', 'Clear', 'A. Thorne', '"Nothing of interest"'], ['2 November', 'Cloud', 'C. Vane', 'No plate taken'], ['14 November', 'Clear', 'A. Thorne', 'A COMET! My discovery']];
const e = t => t.replace(/e/g, '<i class="lo">e</i>');
const DOCS = {
  invite: n => ({ cls: 'hand', html: `<p>Dear ${n},</p><p>I am told you find things out. I need someone who does.</p><p>Vesper Observatory reopens this weekend, on the night its famous comet returns. But somebody is trying to frighten us away. Machines are wrecked in the night. A light moves in the empty dome. Staff hear a voice.</p><p>They say it is the ghost of Cordelia Vane, who vanished from here in 1911, the same night as the priceless Vesper Stone.</p><p>I do not believe in ghosts. I would be very glad if you could prove me right.</p><p>Come quickly. Snow is on the way.</p><p class="sig">Julie</p>` }),
  threat: () => ({ cls: 'typed', html: `<p>${e('Close the observatory. Send everyone home.')}</p><p>${e('The comet took her, and it will take what it is owed.')}</p><p>${e('You have been warned.')}</p>` }),
  offer: () => ({ cls: 'typed', html: `<p>${e('To the head of sales,')}</p><p>${e('I am able to offer you the Vesper Stone, complete and in perfect condition.')}</p><p>${e('Come to the reopening weekend. Say you are there to value the brass. I will deliver the Stone before you leave.')}</p><p>${e('Tell nobody.')}</p>` }),
  diary: () => ({ cls: 'hand', html: `<p class="date">13 November 1911</p><p>He has the plates, he has the ear of the newspapers, and tomorrow he will have my comet. If I speak, he says he will call me a thief.</p><p>Very well. I have put the Stone and my proof where the building does not shake, and I have set her to guard the door.</p><p>Aim her at three lights, in the order I loved them:</p><p class="verse">first, the red shoulder of the Hunter;<br>next, the bright string of the Harp;<br>last, the one who never moves at all.</p><p>Then the star key will turn.</p><p class="sig">C. V.</p>` }),
  proof: () => ({ cls: 'hand', html: `<p class="date">14 November 1911</p><p>To whoever finds this,</p><p>My name is Cordelia Vane. I photographed the comet on 19 October and again on 22 October. Dr Thorne wrote to the newspapers on 14 November and said it was his.</p><p>I have not stolen the Vesper Stone. I have hidden it, so that one day somebody would have to come looking, and find this letter beside it.</p><p>I leave tonight at ten past eleven. I shall mend clocks, I think. I have always liked things that tell the truth.</p><p>Please say that I saw it first.</p><p class="sig">Cordelia Vane</p>` }),
  log: () => ({ cls: 'ledger', html: `<h3>Observers' log, autumn 1911</h3><table><tr><th>Night</th><th>Sky</th><th>Observer</th><th>Notes</th></tr>${LOG.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>` }),
  almanac: () => ({ cls: 'ledger', html: `<h3>Almanac of the planets, 1911</h3><p>Turn each arm of the orrery to the month shown.</p><table><tr><th></th>${Object.keys(ALMANAC).map(k => `<th>${k}</th>`).join('')}</tr>${PLANETS.map((p, i) => `<tr><th>${p}</th>${Object.values(ALMANAC).map(a => `<td>${MONTHS[a[i]]}</td>`).join('')}</tr>`).join('')}</table>` }),
  chart: () => ({ cls: 'ledger night', html: `<h3>The northern sky</h3><table><tr><th>Star</th><th>Where</th><th>Right ascension</th><th>Declination</th></tr>${STARS.map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td><td>${r[2]} h</td><td>${r[3] > 0 ? '+' : '\u2212'}${Math.abs(r[3])}\u00b0</td></tr>`).join('')}</table>` }),
  magazine: () => ({ cls: 'ledger', html: `<h3>Why a stone from space can be full of gems</h3><p>A pallasite is a rare meteorite: a sponge of iron and nickel with green gold olivine crystals in every gap. It formed deep inside a small world that broke apart billions of years ago.</p><p>Slice one thinly, hold it to a lamp, and it glows like stained glass.</p><p>Fewer than one meteorite in every hundred is a pallasite.</p>` }),
  darkchart: () => ({ cls: 'ledger', html: `<h3>Developing a photograph</h3><p>Four baths, always in this order.</p><table><tr><th>1</th><th>Developer</th><td>The picture appears. Lift it before it goes black.</td></tr><tr><th>2</th><th>Stop bath</th><td>Smells of vinegar. Halts the developer.</td></tr><tr><th>3</th><th>Fixer</th><td>Makes the picture permanent.</td></tr><tr><th>4</th><th>Wash</th><td>Plain running water.</td></tr></table><p>Lift the paper when the needle is in the bright part of the dial.</p>` }),
  ending: n => ({ cls: 'hand', html: `<p>Dear Julie,</p><p>I hope the party is still going. The road was clear all the way down, and I could see the comet the whole time.</p><p>So the ghost was a kind man with a lantern, the voice was a television host, and the only real haunting was a family that couldn't stop telling a lie. Emily has returned the diary. Anthony is reading it aloud to anyone who stands still.</p><p>He tells me the workshop clocks are running again.</p><p>I looked up Comet Vane this morning. It has her name on it, in print, for the first time in a hundred and fifteen years. She'll be back in another hundred and fifteen. I hope someone is up there to wave.</p><p class="sig">${n}</p>` }),
};
if (typeof module !== 'undefined') module.exports = { PEOPLE, TALK, FINALE, RADIO_LINES, CALLS, HINTS, ITEMS, CLUES, TASKS, STARS, ALMANAC, LOG, DOCS };
