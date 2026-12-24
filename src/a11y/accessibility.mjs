// 無障礙（docs/ACCESSIBILITY.md）：鍵盤焦點／aria／色盲友善威脅標籤／減少動態。
// 純邏輯：偏好正規化、動態解析、tab 方向鍵、威脅圖樣、焦點鍵；呈現層 only，不改規則數值。
export const A11Y_KEY = 'omnicard.a11y.v1';
export const MOTION_PREFS = ['auto', 'reduce', 'full'];
export const TEXT_SCALES = [100, 115, 130];
export const DEFAULT_PREFS = Object.freeze({ motion: 'auto', cvd: true, focusStrong: false, textScale: 100, contrast: false, tapZoom: false });

// 只接受白名單欄位與值；壞資料回預設，不猜、不補。
export function normalizePrefs(raw) {
  const out = { ...DEFAULT_PREFS };
  if (!raw || typeof raw !== 'object') return out;
  if (MOTION_PREFS.includes(raw.motion)) out.motion = raw.motion;
  if (typeof raw.cvd === 'boolean') out.cvd = raw.cvd;
  if (typeof raw.focusStrong === 'boolean') out.focusStrong = raw.focusStrong;
  if (TEXT_SCALES.includes(raw.textScale)) out.textScale = raw.textScale;
  if (typeof raw.contrast === 'boolean') out.contrast = raw.contrast;
  if (typeof raw.tapZoom === 'boolean') out.tapZoom = raw.tapZoom;
  return out;
}

// 預覽字級（px）：基準 14px 依比例縮放，五項設定共用同一預覽卡即時反映。
export function previewFontPx(prefs) {
  return Math.round(14 * normalizePrefs(prefs).textScale) / 100;
}
// 長按改點按：開啟後點按即放大檢視，原動作經詳情內按鈕執行，不遺失出牌/攻擊。
export function zoomGesture(prefs) {
  return normalizePrefs(prefs).tapZoom ? 'tap' : 'hold';
}

// 使用者明確選擇優先於系統：reduce 一律減少、full 一律完整、auto 跟隨系統。
export function resolveReducedMotion(prefs, osReduced) {
  const p = normalizePrefs(prefs);
  if (p.motion === 'reduce') return true;
  if (p.motion === 'full') return false;
  return !!osReduced;
}

// 色盲友善：狀態不只靠顏色，圖示＋文字＋邊框圖樣三重編碼（紅綠色盲可分辨）。
export const TAG_PATTERNS = Object.freeze({
  threat:   { symbol: '⚠', border: 'dashed', zh: '威脅', en: 'Threat' },
  atkready: { symbol: '⚔', border: 'solid',  zh: '可攻擊', en: 'Ready' },
  taunt:    { symbol: '🛡', border: 'double', zh: '嘲諷', en: 'Taunt' },
  dim:      { symbol: '💤', border: 'dotted', zh: '疲勞／已攻擊', en: 'Exhausted / Attacked' },
});
export function tagPattern(cls) {
  return TAG_PATTERNS[String(cls || '')] || { symbol: '◆', border: 'solid', zh: '狀態', en: 'Status' };
}
// 任兩種關鍵狀態的邊框圖樣必須不同（不靠顏色也能分）。
export function patternsDistinct() {
  const borders = Object.values(TAG_PATTERNS).map((p) => p.border);
  return new Set(borders).size === borders.length;
}

// 底欄 tablist 方向鍵（WAI-ARIA tabs pattern）：左右循環、Home/End 跳首尾，其餘鍵不攔。
export function nextTabIndex(key, current, count) {
  if (!Number.isInteger(count) || count <= 0) return -1;
  const cur = Math.min(Math.max(Number(current) || 0, 0), count - 1);
  if (key === 'ArrowRight' || key === 'ArrowDown') return (cur + 1) % count;
  if (key === 'ArrowLeft' || key === 'ArrowUp') return (cur - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return -1;
}
// roving tabindex：只有選中 tab 在 Tab 序內，其餘 -1（方向鍵移動）。
export function tabIndexFor(index, selectedIndex) {
  return index === selectedIndex ? 0 : -1;
}

// render() 以 innerHTML 重建卡片會遺失焦點；以「容器＋序號＋卡名」為穩定焦點鍵還原。
export function focusKey(containerId, index, label) {
  const c = String(containerId || 'arena').replace(/[^a-z0-9_-]/gi, '');
  const i = Number.isInteger(index) && index >= 0 ? index : 0;
  const name = String(label || '').trim().slice(0, 40);
  return `${c}:${i}:${name}`;
}
export function parseFocusKey(key) {
  const m = /^([a-z0-9_-]+):(\d+):([\s\S]*)$/i.exec(String(key || ''));
  return m ? { containerId: m[1], index: Number(m[2]), label: m[3] } : null;
}

// 卡片 aria-label：卡名＋可見資訊＋狀態標籤＋操作提示，不只唸規則文字。
export function cardAriaLabel({ name, meta, tags, action, lang } = {}) {
  const en = lang === 'en';
  const parts = [String(name || '').trim(), String(meta || '').trim(),
    ...(Array.isArray(tags) ? tags.map((t) => String(t || '').trim()).filter(Boolean) : [])]
    .filter(Boolean);
  const act = String(action || '').trim() || (en ? 'Press Enter to select' : '按 Enter 選取');
  return [...parts, act].join(en ? ', ' : '，');
}
