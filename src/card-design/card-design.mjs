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

// ── 全域卡面設計規範（2026-12-14 定版，見 docs/CARD-DESIGN-SYSTEM.md）──

// 一體成型框：插畫框＋敘述框單一外框體，側軌連續貫穿；座標皆 750×1050 畫布 px。
// 不遮字：框體全在邊距與欄位間隙（文字 x≥52、關鍵字 y≥703、風味文 y≤901、攻血 y≥940）。
export const INTEGRATED_FRAME = {
  artworkBox: { x: 36, y: 143, width: 678, height: 501, cornerRadius: 18, borderWidth: 3, borderColor: "#D4AF37" },
  masterArtworkY: 138,
  sideRails: { outerHairlineX: [27.5, 722.5], innerInsetX: [40.5, 709.5], color: "#D4AF37" },
  seam: { y: 644, masterSeamY: 649, fitting: "深青琺瑯菱形接合件，中心點用各卡稀有度色" },
  descriptionBox: { bottomY: 928, cornerRadius: 20, insetBottomY: 920, typeDividerY: 689 },
  textSafe: { minTextX: 52, keywordMinY: 703, flavorMaxY: 901, statsMinY: 940 },
};

// 陣營信物：同陣營完全相同、統一尺寸位置；類型列右端 Ø48，中心 (660,668)（上緣 y644 貼齊插畫下緣、不入插畫，下緣 y692 距關鍵字 y703 有 11px），母牌 y691 且母牌關鍵字列下移至 y≥725（下緣 y715 距關鍵字 10px）。
// 跨陣營＝主信物＋右下副徽 Ø18。向量正典 assets/card-design/faction-tokens/<key>.svg。
export const FACTION_TOKEN_PLACEMENT = { diameter: 48, centerX: 660, centerY: 668, masterCenterY: 691, masterKeywordMinY: 725, secondaryDiameter: 18 };

export const FACTION_TOKENS = {
  omni: { faction: "萬能", motif: "羽翼萬能鑰匙", file: "assets/card-design/faction-tokens/omni.svg" },
  light: { faction: "光輝", motif: "羽翼封蠟信封", file: "assets/card-design/faction-tokens/light.svg" },
  order: { faction: "秩序", motif: "貓頭鷹盾徽", file: "assets/card-design/faction-tokens/order.svg" },
  sun: { faction: "日光", motif: "日輪", file: "assets/card-design/faction-tokens/sun.svg" },
  under: { faction: "冥界", motif: "魂火渡幣", file: "assets/card-design/faction-tokens/under.svg" },
  olympus: { faction: "奧林帕斯", motif: "神殿柱廊", file: "assets/card-design/faction-tokens/olympus.svg" },
  archivist: { faction: "檔案主義者", motif: "檔案卷宗", file: "assets/card-design/faction-tokens/archivist.svg" },
  neutral: { faction: "中立／無", motif: "空心圓點", file: "assets/card-design/faction-tokens/neutral.svg" },
  corrupt: { faction: "腐化者", motif: "裂環", file: "assets/card-design/faction-tokens/corrupt.svg" },
  darkweb: { faction: "暗網", motif: "節點網", file: "assets/card-design/faction-tokens/darkweb.svg" },
  shaper: { faction: "塑造者", motif: "鐵砧", file: "assets/card-design/faction-tokens/shaper.svg" },
  valhalla: { faction: "瓦爾哈拉", motif: "Valknut 三角結", file: "assets/card-design/faction-tokens/valhalla.svg" },
  takamagahara: { faction: "高天原幕府", motif: "鳥居", file: "assets/card-design/faction-tokens/takamagahara.svg" },
  star: { faction: "星辰古國", motif: "星徽", file: "assets/card-design/faction-tokens/star.svg" },
  sea: { faction: "海域", motif: "波浪", file: "assets/card-design/faction-tokens/sea.svg" },
  war: { faction: "戰火", motif: "火焰", file: "assets/card-design/faction-tokens/war.svg" },
  sky: { faction: "天穹", motif: "穹頂星", file: "assets/card-design/faction-tokens/sky.svg" },
  sanctuary: { faction: "聖域", motif: "聖拱門", file: "assets/card-design/faction-tokens/sanctuary.svg" },
  abyssvirus: { faction: "深淵病毒", motif: "病毒棘冠", file: "assets/card-design/faction-tokens/abyssvirus.svg" },
  judgment: { faction: "冥界審判", motif: "天秤", file: "assets/card-design/faction-tokens/judgment.svg" },
  cross: { faction: "跨界聯合", motif: "雙環交疊", file: "assets/card-design/faction-tokens/cross.svg" },
  yomi: { faction: "黃泉暗影眾", motif: "弦月", file: "assets/card-design/faction-tokens/yomi.svg" },
  genesisvirus: { faction: "創世病毒", motif: "雙螺旋", file: "assets/card-design/faction-tokens/genesisvirus.svg" },
  genesis: { faction: "創世中樞", motif: "同心核＋軌道點", file: "assets/card-design/faction-tokens/genesis.svg" },
};

const FACTION_ALIASES = {
  "JunAiKey 萬能代理": "omni", "萬能代理": "omni", "萬能": "omni", "全同調": "omni",
  "光輝": "light", "秩序": "order", "日光": "sun", "冥界": "under", "奧林帕斯": "olympus",
  "檔案主義者": "archivist", "無": "neutral", "中立": "neutral", "腐化者": "corrupt",
  "暗網": "darkweb", "塑造者": "shaper", "瓦爾哈拉": "valhalla",
  "高天原幕府": "takamagahara", "高天原": "takamagahara",
  "星辰古國": "star", "星辰": "star", "海域": "sea", "戰火": "war", "天穹": "sky",
  "聖域": "sanctuary", "深淵病毒": "abyssvirus", "冥界審判": "judgment",
  "跨界聯合": "cross", "跨界": "cross", "黃泉暗影眾": "yomi",
  "創世病毒": "genesisvirus", "創世中樞": "genesis",
};

// 陣營→信物：去「陣營」後綴、跨陣營取主段為主信物、次段為副徽；未知陣營明確拋錯（不靜默 fallback）。
export function factionTokenFor(card) {
  const raw = String(card?.Faction ?? card?.faction ?? "").trim();
  if (FACTION_ALIASES[raw]) return { primary: FACTION_ALIASES[raw], secondary: null };
  const parts = raw.split("·").map((p) => p.replace(/陣營$/, "").trim());
  const primary = FACTION_ALIASES[parts[0]];
  if (!primary) throw new Error(`factionTokenFor: unmapped faction ${JSON.stringify(raw)}`);
  let secondary = null;
  if (parts.length > 1) {
    secondary = FACTION_ALIASES[parts[1]];
    if (!secondary) throw new Error(`factionTokenFor: unmapped secondary faction ${JSON.stringify(raw)}`);
  }
  return { primary, secondary: secondary === primary ? null : secondary };
}

// 角色插畫一致性（動作輯 STYLE LOCK）：腰上半身、頭高 30–35%、眼線一致。
export const CHARACTER_ART = {
  framing: "腰上半身、雙肩完整",
  headHeightRatio: [0.30, 0.35],
  eyeLine: "跨卡一致",
  styleLock: "萬能代理・荷米斯動作輯：銀白金挑染髮、青綠眼、圓框金眼鏡、金羽翼耳飾、白制服深青高領、金月桂",
  masterCard: "萬能元鑰核心是一把萬能鑰匙，非人物",
};

// 精髓風味：標誌道具＋敘事場景入畫，視線與動作一致（雅典娜為基準範例）。
export const ESSENCE_RULES = [
  "完全展現卡牌精髓與風味：標誌道具＋敘事場景，禁止素色背景大頭特寫充數",
  "視線與動作一致（如拉弓朝向信標／箭靶，不看鏡頭）",
  "同角色多形態比例與臉孔一致，以服裝姿態區分",
  "插畫只等比例縮放＋cover 裁切，永不拉伸變形",
];
