import assert from "node:assert";
import { readFileSync } from "node:fs";
import { CANVAS, FACE_ZONES, CARD_BACKS, REWARD_FRAMES, THEME_STYLES, cardBackFor, fitArtwork, INTEGRATED_FRAME, FACTION_TOKENS, FACTION_TOKEN_PLACEMENT, factionTokenFor, CHARACTER_ART, ESSENCE_RULES } from "../src/card-design/card-design.mjs";

// 畫布比例 750×1050 = 5:7，安全區 = 畫布扣出血
assert.equal(CANVAS.width / CANVAS.height, 5 / 7);
assert.equal(CANVAS.safeWidth, CANVAS.width - CANVAS.bleed * 2);
assert.equal(CANVAS.safeHeight, CANVAS.height - CANVAS.bleed * 2);

// 正典版式 12/48/28/12 合計滿版、連續不重疊
assert.equal(FACE_ZONES.reduce((s, z) => s + z.height, 0), CANVAS.height);
for (let i = 1; i < FACE_ZONES.length; i++) {
  assert.equal(FACE_ZONES[i].y, FACE_ZONES[i - 1].y + FACE_ZONES[i - 1].height);
}
assert.deepEqual(FACE_ZONES.map((z) => z.height / CANVAS.height), [0.12, 0.48, 0.28, 0.12]);

// 雙卡背指派
assert.equal(cardBackFor({ Card_Type: "覺醒隨從" }).id, "awakening");
assert.equal(cardBackFor({ Card_Type: "雙神合體" }).id, "awakening");
assert.equal(cardBackFor({ Card_Type: "隨從" }).id, "main");
assert.equal(cardBackFor({}).id, "main");
assert.equal(CARD_BACKS.main.background, "#0F172A");
assert.equal(CARD_BACKS.awakening.background, "#F8FAFC");
assert.equal(REWARD_FRAMES.length, 6);
assert.equal(THEME_STYLES.length, 9);

// cover 裁切不變形：縮放後寬高比與原圖一致、且填滿插畫框
for (const [w, h] of [[1000, 1000], [1600, 900], [600, 1200], [638, 464]]) {
  const f = fitArtwork(w, h);
  assert.ok(Math.abs(f.width / f.height - w / h) < 1e-9, "aspect preserved");
  assert.ok(f.width >= 638 - 1e-9 && f.height >= 464 - 1e-9, "covers box");
}
assert.throws(() => fitArtwork(0, 100));

// SVG 設計稿：viewBox 750×1050、preserveAspectRatio meet/slice（不拉伸）
for (const file of ["card-face-template.svg", "card-back-main.svg", "card-back-awakening.svg"]) {
  const svg = readFileSync(new URL(`../assets/card-design/${file}`, import.meta.url), "utf8");
  assert.ok(svg.includes('viewBox="0 0 750 1050"'), file);
  assert.ok(svg.includes('preserveAspectRatio="xMidYMid meet"'), file);
  assert.ok(!svg.includes("主將") && !svg.includes("犧牲") && !svg.includes("Planeswalker"), file);
}
const face = readFileSync(new URL("../assets/card-design/card-face-template.svg", import.meta.url), "utf8");
assert.ok(face.includes('preserveAspectRatio="xMidYMid slice"'), "artwork cover crop");

// ── 全域設計規範（2026-12-14）：一體成型框／陣營信物／角色比例／精髓風味 ──
// 一體成型框：插畫圓角 r18、金邊 3px，框體不入文字安全區（不遮字）
assert.equal(INTEGRATED_FRAME.artworkBox.cornerRadius, 18);
assert.equal(INTEGRATED_FRAME.artworkBox.borderWidth, 3);
assert.ok(INTEGRATED_FRAME.artworkBox.x + INTEGRATED_FRAME.artworkBox.width <= CANVAS.width - 36);
assert.ok(INTEGRATED_FRAME.textSafe.keywordMinY > INTEGRATED_FRAME.seam.y);
assert.ok(INTEGRATED_FRAME.descriptionBox.bottomY < INTEGRATED_FRAME.textSafe.statsMinY);

// 陣營信物：24 陣營、SVG 向量正典齊全、擺放 Ø48 中心 (660,668) 不遮字
assert.equal(Object.keys(FACTION_TOKENS).length, 24);
assert.deepEqual(
  [FACTION_TOKEN_PLACEMENT.diameter, FACTION_TOKEN_PLACEMENT.centerX, FACTION_TOKEN_PLACEMENT.centerY],
  [48, 660, 668],
);
assert.ok(FACTION_TOKEN_PLACEMENT.centerY - 24 >= INTEGRATED_FRAME.seam.y, "token below artwork");
assert.ok(FACTION_TOKEN_PLACEMENT.centerY + 24 < INTEGRATED_FRAME.textSafe.keywordMinY, "token above keywords");
assert.ok(FACTION_TOKEN_PLACEMENT.masterCenterY + 24 < FACTION_TOKEN_PLACEMENT.masterKeywordMinY, "master token above master keywords");
for (const [key, token] of Object.entries(FACTION_TOKENS)) {
  const svg = readFileSync(new URL(`../${token.file}`, import.meta.url), "utf8");
  assert.ok(svg.includes('viewBox="0 0 48 48"'), key);
  assert.ok(svg.includes('preserveAspectRatio="xMidYMid meet"'), key);
  assert.ok(!svg.includes("主將") && !svg.includes("犧牲") && !svg.includes("Planeswalker"), key);
}

// 192 張全覆蓋：68＋124 每張陣營皆可解析至信物，跨陣營主＋副徽
const pool68 = JSON.parse(readFileSync(new URL("../sets/omnicard-68/cards.json", import.meta.url), "utf8")).cards;
const pool124 = JSON.parse(readFileSync(new URL("../sets/dimension-courier-124/cards.json", import.meta.url), "utf8")).cards;
assert.equal(pool68.length + pool124.length, 192);
for (const card of [...pool68, ...pool124]) {
  const { primary, secondary } = factionTokenFor(card);
  assert.ok(FACTION_TOKENS[primary], JSON.stringify(card));
  if (secondary) assert.ok(FACTION_TOKENS[secondary], JSON.stringify(card));
}
assert.deepEqual(factionTokenFor({ Faction: "光輝陣營" }), { primary: "light", secondary: null });
assert.deepEqual(factionTokenFor({ Faction: "光輝·跨界" }), { primary: "light", secondary: "cross" });
assert.deepEqual(factionTokenFor({ faction: "JunAiKey 萬能代理" }), { primary: "omni", secondary: null });
assert.throws(() => factionTokenFor({ Faction: "未知陣營" }));
assert.throws(() => factionTokenFor({ Faction: "光輝·未知" }), /unmapped secondary/);
assert.deepEqual(factionTokenFor({ Faction: "光輝·光輝" }), { primary: "light", secondary: null });

// 角色比例與精髓風味規範存在且母牌為鑰匙
assert.deepEqual(CHARACTER_ART.headHeightRatio, [0.30, 0.35]);
assert.ok(CHARACTER_ART.masterCard.includes("萬能鑰匙"));
assert.ok(ESSENCE_RULES.length >= 4);

console.log("test-card-design: all passed");
