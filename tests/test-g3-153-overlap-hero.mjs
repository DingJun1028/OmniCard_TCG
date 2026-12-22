// G3-153 真機：戰場遮擋/提示壓選項/英雄輯參照圖鑑卡風重製
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const h = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
const hero = readFileSync(new URL('../arena/hero-ui.js', import.meta.url), 'utf8');
const spirit = readFileSync(new URL('../arena/spirit.js', import.meta.url), 'utf8');
const css = h.slice(h.indexOf('G3-153'));
assert.ok(css.includes('#battlefield{height:auto!important;overflow:visible;padding-bottom:170px}'), 'battlefield natural flow, dock reserve');
assert.ok(css.includes('#battlefield>.zone{flex:none!important'), 'zones do not shrink-overlap');
assert.ok(css.includes('#enemyfx{position:relative;z-index:1;margin:8px 76px 8px 64px;max-height:none}'), 'enemy summary clear of dock buttons');
assert.ok(css.includes('#playhint{white-space:normal;overflow:visible'), 'hint wraps, not overlapped');
assert.ok(css.includes('#bottomnav button{white-space:nowrap;font-size:11px'), 'bottom nav single row');
assert.ok(spirit.includes('max-height:52svh') && spirit.includes('+ 154px'), 'spirit bubble above dock, scrollable');
// 英雄輯參照圖鑑深藍卡面（同場景卡 omnicard），不再象牙底
assert.ok(hero.includes('class="hero-card scene-card omnicard"'), 'hero uses gallery card face');
assert.ok(hero.includes('scene-cost epic') && hero.includes('scene-rarity">SSR'), 'cost circle + rarity');
assert.ok(hero.includes('plate(h.faction,"陣營")'), 'faction nameplate');
assert.ok(!hero.includes('color:#1a1405'), 'no ivory hero text');
assert.ok(hero.includes('hero-art{object-fit:contain!important;object-position:center!important;background:#f7f0dc!important}'), 'full-body hero art uncropped on ivory');
assert.ok(!h.includes('犧牲') && !hero.includes('犧牲'), 'canon 奉獻');
console.log('test-g3-153-overlap-hero: 12 assertions PASS');
