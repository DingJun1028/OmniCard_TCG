import assert from 'node:assert';
import fs from 'node:fs';
import { buildSharePayload, shareUrl, shareFileName, parseChallengeLink, funnelSummary, voluntaryExport } from '../src/share/share-card.mjs';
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
const c = buildSharePayload({ win: true, turn: 7, playerHp: 9, enemyHp: 0, deckCode: 'OMNI-DECK-1.abc', challengeSeed: 12345, url: 'https://example.com/arena/?ref=line&challenge=999&deck=bogus#x' });
t(() => assert.ok(c.url.includes('ref=share') && c.url.includes('challenge=12345') && c.url.includes('deck=OMNI-DECK-1.abc')));
t(() => assert.ok(c.text.includes('挑戰種子 Challenge seed：12345')));
t(() => assert.deepEqual(parseChallengeLink(c.url), { ref: 'share', challengeSeed: 12345, deckCode: 'OMNI-DECK-1.abc' }));
t(() => assert.deepEqual(parseChallengeLink('https://x/?challenge=-1&deck=nope'), { ref: '', challengeSeed: null, deckCode: '' }));
t(() => assert.equal(shareUrl('https://x/?challenge=1&deck=OMNI-DECK-1.a'), 'https://x/?ref=share'));
const f = funnelSummary({ page_view: 100, play_start: 80, match_start: 60, match_complete: 30, share_click: 6 });
t(() => assert.deepEqual(f.map(x => x.rateFromPrev), [null, 80, 75, 50, 20]));
t(() => assert.equal(voluntaryExport({ counts: { page_view: 2 } }, []).voluntary, true));
const html = fs.readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
for (const s of ['sharebox', 'shareResultCard', 'drawShareCard', 'navigator.canShare', "'ref','share'", "track('share_click'", 'acceptChallenge', 'previewChallengeDeck', 'challenge_accept', "searchParams.set('challenge'", "searchParams.set('deck'", 'funnel', 'voluntary:true']) {
  t(() => assert.ok(html.includes(s), `arena missing ${s}`));
}
console.log(`test-share-card ${n}/${n} PASS`);
