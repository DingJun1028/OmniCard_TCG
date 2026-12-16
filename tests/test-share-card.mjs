import assert from 'node:assert';
import fs from 'node:fs';
import { buildSharePayload, shareUrl, shareFileName } from '../src/share/share-card.mjs';
let n = 0; const t = (f) => { f(); n++; };
t(() => assert.equal(shareUrl('https://dingjun1028.github.io/OmniCard_TCG/arena/?ref=line#x'), 'https://dingjun1028.github.io/OmniCard_TCG/arena/?ref=share'));
const p = buildSharePayload({ win: true, turn: 9, playerHp: 17, enemyHp: -3, playerShield: 2, deckCode: 'OMNI-DECK-1.abc', url: 'https://example.com/arena/' });
t(() => assert.equal(p.title, '🏆 勝利 Victory'));
t(() => assert.equal(p.enemyHp, 0)); // 血量不為負
t(() => assert.ok(p.text.includes('回合 Turn 9') && p.text.includes('護盾 Shield +2')));
t(() => assert.ok(p.text.includes('OMNI-DECK-1.abc') && p.url.includes('ref=share')));
const q = buildSharePayload({ win: false, turn: 0, playerHp: 0, enemyHp: 12, deckCode: 'bogus' });
t(() => assert.equal(q.turn, 1) && assert.equal(q.deckCode, '')); // 非法牌組碼不入卡
t(() => assert.equal(shareFileName(p), 'omnicard-victory-turn9.png'));
t(() => assert.equal(shareFileName(q), 'omnicard-defeat-turn1.png'));
const html = fs.readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
for (const s of ['sharebox', 'shareResultCard', 'drawShareCard', 'navigator.canShare', "'ref','share'", "track('share_click'"]) {
  t(() => assert.ok(html.includes(s), `arena missing ${s}`));
}
console.log(`test-share-card ${n}/${n} PASS`);
