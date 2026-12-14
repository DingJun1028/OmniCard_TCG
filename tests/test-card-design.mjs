import assert from "node:assert";
import { readFileSync } from "node:fs";
import { CANVAS, FACE_ZONES, CARD_BACKS, REWARD_FRAMES, THEME_STYLES, cardBackFor, fitArtwork } from "../src/card-design/card-design.mjs";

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

console.log("test-card-design: all passed");
