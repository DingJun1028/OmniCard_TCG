// 卡面／卡背設計常數（2026-12-14）
// 畫布與 ShuffleKit 規格一致：750×1050 @300DPI（63×88mm）、出血 36px、安全區 678×978。
// 圖片鐵律：只等比例縮放＋裁切（cover），永不拉伸變形。

export const CANVAS = { width: 750, height: 1050, dpi: 300, bleed: 36, safeWidth: 678, safeHeight: 978, cornerRadius: 42 };

// 正典版式（卡面 v2）：標題 12%／插畫 48%／類型+規則 28%／底部 12%。
// 註：ShuffleKit 規格為 9/51/6/26/8，插畫 51% vs 正典 48% 待 DingJun 裁決，本設計稿採正典 48%。
export const FACE_ZONES = [
  { id: "title", label: "標題（費用／卡名／稀有度）", y: 0, height: 126 },
  { id: "artwork", label: "插畫（cover 等比例裁切）", y: 126, height: 504 },
  { id: "rules", label: "類型／關鍵字／規則／風味", y: 630, height: 294 },
  { id: "footer", label: "攻擊／卡號／生命（空值隱藏）", y: 924, height: 126 },
];

// 雙卡背：主牌庫信使紋（深靛藍黑）／覺醒月白（珍珠月白＋光環）。
export const CARD_BACKS = {
  main: { id: "main", name: "信使紋・主牌庫", file: "assets/card-design/card-back-main.svg", background: "#0F172A", accent: "#D4AF37", secondary: "#0ABAB5" },
  awakening: { id: "awakening", name: "信使紋・覺醒月白", file: "assets/card-design/card-back-awakening.svg", background: "#F8FAFC", accent: "#B8860B", secondary: "#0E7490" },
};

const AWAKENING_TYPES = new Set(["覺醒隨從", "雙神合體", "覺醒首領", "awakening", "fusion", "awakening-leader"]);

// 卡背指派：覺醒類進覺醒額外區用月白卡背，其餘主牌庫信使紋（與 ShuffleKit spec 一致）。
export function cardBackFor(card) {
  const type = card?.Card_Type ?? card?.type ?? "";
  return AWAKENING_TYPES.has(type) ? CARD_BACKS.awakening : CARD_BACKS.main;
}

// 收藏獎勵框（外觀，不影響數值）：晨曦／稜鏡／宇宙＋真見／信約／終始。
export const REWARD_FRAMES = ["晨曦", "稜鏡", "宇宙", "真見", "信約", "終始"];

// 9 Theme_Style 條件邊框（ShuffleKit 規格，色票以 spec 指令為準）。
export const THEME_STYLES = [
  "Platinum_Teal", "Silver_Mono", "Auric_Gold", "Urban_Green", "Aegis_Indigo",
  "Solar_Amber", "Styx_Obsidian", "Ares_Crimson", "Ocean_Abyssal",
];

// cover 裁切：回傳等比例縮放後尺寸與置中裁切偏移；scale 單一值保證不變形。
export function fitArtwork(srcW, srcH, boxW = 638, boxH = 464) {
  if (!(srcW > 0 && srcH > 0 && boxW > 0 && boxH > 0)) throw new Error("fitArtwork: dimensions must be positive");
  const scale = Math.max(boxW / srcW, boxH / srcH);
  const width = srcW * scale;
  const height = srcH * scale;
  return { scale, width, height, offsetX: (boxW - width) / 2, offsetY: (boxH - height) / 2 };
}
