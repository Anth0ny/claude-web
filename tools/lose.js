/* Checks the two ways to fail, that the player can always try again, and that a saved game continues.
   usage: node tools/lose.js */
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), err = []; p.setDefaultTimeout(9000); p.on('pageerror', e => err.push(e.stack.split('\n').slice(0, 3).join(' | ')));
  const skip = async q => { for (let i = 0; i < 160; i++) { if (await p.evaluate(s => !!document.querySelector(s)?.offsetParent, q)) return; await p.evaluate(() => { if (!document.getElementById('say').hidden) document.getElementById('sayNext').click(); }); await p.waitForTimeout(60); } assert(false, 'never reached ' + q); };
  const ask = async t => { await skip('#ask'); await p.locator('#ask button', { hasText: t }).click(); await p.waitForTimeout(200); };
  try {
    await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(700); await p.click('text=New case'); await p.click('text=Astronomer'); await p.click('.x'); await p.waitForTimeout(700); await p.click('[aria-label="Knock on the door"]'); await p.waitForTimeout(1300);
    // too little evidence: Julie is asked too early
    await p.evaluate(() => Vesper.set('met:julie drive +glove threat first escaped')); await p.click('[aria-label="Talk to Julie"]'); await ask('Gather everyone'); await p.waitForTimeout(400); assert((await p.textContent('#sayText')).includes('two solid pieces'), await p.textContent('#sayText'));
    await p.evaluate(() => Vesper.set('type +photo')); await ask('Gather everyone'); await skip('.suspects'); await p.locator('.suspects button', { hasText: 'Kayla' }).click(); await p.waitForTimeout(500); await skip('.suspects'); await p.locator('.suspects button', { hasText: 'Mariah' }).click(); await p.waitForTimeout(500); await skip('.again'); console.log('two wrong names: try again offered');
    await p.click('.again .main'); await p.waitForTimeout(600); await skip('.suspects'); await p.locator('.suspects button', { hasText: 'Emily' }).click(); await p.waitForTimeout(500); await skip('.proofs'); for (const t of ['A typed threat', 'Cordelia found the comet']) { await p.locator('.proofs button', { hasText: t }).click(); await p.waitForTimeout(500); if (t[0] === 'A') await skip('.proofs'); } await skip('.again'); console.log('weak proof twice: try again offered');
    // a saved game, then the clock running out
    await p.evaluate(() => { const s = Vesper.state; delete s.flags.escaped; s.flags.robbed = 1; s.flags.open = 1; s.view = 'chamber0'; localStorage.setItem('vesper-observatory-1', JSON.stringify(s)); }); await p.clock.install(); await p.reload(); await p.clock.runFor(1500); await p.click('text=Continue'); await p.clock.runFor(2500); assert(await p.isVisible('#timer')); await p.clock.runFor(155000); assert(await p.isVisible('.again')); console.log('clock ran out: try again offered');
    await p.click('.again .main'); await p.clock.runFor(2500); assert(await p.isVisible('#timer')); assert.equal(await p.isVisible('.again'), false); console.log('clock restarted at ' + await p.textContent('#timer'));
  } catch (e) { err.push(e.message.split('\n').slice(0, 3).join(' ')); await p.screenshot({ path: require('os').tmpdir() + '/lose.png' }).catch(() => {}); }
  console.log(err.length ? 'FAILED\n' + err.join('\n') : 'PASSED'); await b.close(); process.exitCode = err.length ? 1 : 0;
})();
