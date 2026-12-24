/* 無障礙（docs/ACCESSIBILITY.md）：鍵盤焦點還原、tab 方向鍵、aria 強化、
   色盲友善威脅標籤（圖示＋文字＋邊框圖樣）、減少動態開關。呈現層 only。 */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { normalizePrefs, resolveReducedMotion, tagPattern, patternsDistinct,
  nextTabIndex, tabIndexFor, focusKey, parseFocusKey, cardAriaLabel, A11Y_KEY, previewFontPx, zoomGesture }
  from '../src/a11y/accessibility.mjs';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

// 偏好正規化：白名單、壞資料回預設
ok(A11Y_KEY === 'omnicard.a11y.v1', 'prefs key');
assert.deepEqual(normalizePrefs(null), { motion: 'auto', cvd: true, focusStrong: false, textScale: 100, contrast: false, tapZoom: false }); n++;
assert.deepEqual(normalizePrefs({ motion: 'reduce', cvd: false, focusStrong: true, textScale: 130, contrast: true, tapZoom: true, evil: 1 }),
  { motion: 'reduce', cvd: false, focusStrong: true, textScale: 130, contrast: true, tapZoom: true }); n++;
ok(normalizePrefs({ motion: 'spin', cvd: 'yes' }).motion === 'auto', 'bad motion -> auto');
ok(normalizePrefs({ motion: 'spin', cvd: 'yes' }).cvd === true, 'bad cvd -> default true');
ok(normalizePrefs({ textScale: 200 }).textScale === 100, 'bad textScale -> 100');
ok(normalizePrefs({ contrast: 'yes', tapZoom: 1 }).contrast === false, 'bad contrast -> false');
ok(previewFontPx({ textScale: 100 }) === 14 && previewFontPx({ textScale: 130 }) === 18.2, 'preview font px');
ok(zoomGesture({}) === 'hold' && zoomGesture({ tapZoom: true }) === 'tap', 'zoom gesture');

// 減少動態：使用者明確選擇優先於系統
ok(resolveReducedMotion({ motion: 'reduce' }, false) === true, 'reduce overrides OS full');
ok(resolveReducedMotion({ motion: 'full' }, true) === false, 'full overrides OS reduce');
ok(resolveReducedMotion({ motion: 'auto' }, true) === true, 'auto follows OS reduce');
ok(resolveReducedMotion({ motion: 'auto' }, false) === false, 'auto follows OS full');

// 色盲友善：四種狀態圖樣互異、皆有圖示＋文字（不只靠顏色）
ok(patternsDistinct(), 'tag border patterns distinct');
for (const cls of ['threat', 'atkready', 'taunt', 'dim']) {
  const p = tagPattern(cls);
  ok(p.symbol && p.zh && p.en && p.border, `pattern ${cls} symbol+text+border`);
}
ok(tagPattern('threat').border === 'dashed' && tagPattern('taunt').border === 'double',
  'threat dashed vs taunt double');

// 底欄 tab 方向鍵＋roving tabindex
ok(nextTabIndex('ArrowRight', 6, 7) === 0, 'tab right wraps');
ok(nextTabIndex('ArrowLeft', 0, 7) === 6, 'tab left wraps');
ok(nextTabIndex('Home', 3, 7) === 0 && nextTabIndex('End', 3, 7) === 6, 'tab home/end');
ok(nextTabIndex('Enter', 3, 7) === -1 && nextTabIndex('a', 3, 7) === -1, 'other keys untouched');
ok(tabIndexFor(2, 2) === 0 && tabIndexFor(1, 2) === -1, 'roving tabindex');

// 焦點鍵：render 重建後以容器＋序號還原
ok(focusKey('hand', 2, '萬能元鑰核心') === 'hand:2:萬能元鑰核心', 'focus key');
assert.deepEqual(parseFocusKey('eunits:0:威脅單位'), { containerId: 'eunits', index: 0, label: '威脅單位' }); n++;
ok(parseFocusKey('bogus') === null, 'bad focus key null');

// 卡片 aria-label：卡名＋資訊＋狀態＋操作提示（中英）
const zh = cardAriaLabel({ name: '雷霆裁決', meta: '法術 費3', tags: ['⚠ 威脅'] });
ok(zh.includes('雷霆裁決') && zh.includes('⚠ 威脅') && zh.includes('Enter'), 'zh card label');
const en = cardAriaLabel({ name: 'Thunder Verdict', meta: 'Spell Cost3', tags: ['⚠ Threat'], lang: 'en' });
ok(en.includes('Thunder Verdict') && en.includes('Press Enter'), 'en card label');

// arena 接線
const arena = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
const js = readFileSync(new URL('../arena/a11y.js', import.meta.url), 'utf8');
for (const m of ['a11y.js', 'id="a11yMotion"', 'id="a11yCvd"', 'id="a11yFocus"',
  'id="a11yLive"', 'aria-live="polite"', 'body.a11y-reduce-motion', 'body.a11y-cvd .utag.threat{border:2px dashed',
  'body.a11y-cvd .utag.taunt{border:3px double', 'body.a11y-cvd #eunits .card.threat{outline:3px dashed',
  'body.a11y-focus-strong :focus-visible', 'aria-selected="true" tabindex="0"',
  'aria-selected="false" tabindex="-1"', 'aria-label="回放進度', 'OmniA11y.reducedMotion()',
  'omnicard.a11y.v1', 'id="a11yTextScale"', 'id="a11yContrast"', 'id="a11yTapZoom"', 'id="a11yPreview"',
  'body.a11y-contrast', 'body.a11y-text-130', 'a11yPreviewPulse'])
  ok(arena.includes(m), `arena ${m}`);
for (const m of ['OmniA11y', 'nextTabIndex', 'restoreFocus', 'data-a11y-key', 'aria-pressed',
  'aria-valuenow', 'avgOverlay', 'prefers-reduced-motion'])
  ok(js.includes(m), `a11y.js ${m}`);
ok(!arena.includes('犧牲'), 'canon 奉獻 not 犧牲');
ok(!arena.includes('Planeswalker'), 'canon JunAiKey');
console.log(`test-accessibility ok: ${n} assertions`);
