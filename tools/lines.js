/* Lists every spoken line in js/story.js as JSON, for tools/voice.py.
   usage: node tools/lines.js > lines.json */
const s = require('../js/story.js'), crypto = require('crypto'), out = [];
const add = (who, mood, text, radio) => {
  if (out.some(l => l.who === who && l.text === text)) return;
  out.push({ id: who + '_' + crypto.createHash('md5').update(text).digest('hex').slice(0, 6), who, mood, text, ...(radio ? { radio: 1 } : {}) });
};
for (const [who, d] of Object.entries(s.TALK)) {
  for (const k of ['first', 'again', 'bye']) d[k].forEach(l => add(who, ...l));
  d.topics.forEach(t => t.lines.forEach(l => add(who, ...l)));
}
const F = s.FINALE;
[F.open, F.lost, F.deny, F.weak, F.confess, ...Object.values(F.wrong), ...Object.values(F.proof), ...Object.values(s.CALLS)].forEach(a => a.forEach(l => add(...l)));
s.HINTS.forEach(h => add('julie', 'n', h[1]));
s.RADIO_LINES.forEach(l => add(l[0], l[1], l[2], true));
process.stdout.write(JSON.stringify(out, null, 1));
