// 關卡專屬框＋過場呈現：34 關依 7 條章節弧線分框，信物與戰前／戰後過場
// 與史詩劇情、卡牌功能敘述融合。呈現層 only：不改規則、數值、存檔。
// 圖片一律等比例 object-fit:contain，永不拉伸變形。arena/stage-frame.js 為同步副本。
const ARC_FRAMES = {
  main:      { name: '晨曦信使框', nameEn: 'Dawn Courier Frame', motif: '羽翼與信封', accent: '#d4af37', deep: '#16204a', trim: 'double' },
  design:    { name: '稜鏡設計框', nameEn: 'Prism Design Frame', motif: '稜鏡與圖紙', accent: '#7dd3fc', deep: '#0c2340', trim: 'dashed' },
  gods:      { name: '四神入列框', nameEn: 'Four Gods Frame', motif: '戰火・海域・天穹・聖火', accent: '#f97316', deep: '#2a1408', trim: 'ridge' },
  valhalla:  { name: '世界樹機械框', nameEn: 'Yggdrasil Machine Frame', motif: '世界樹與齒輪', accent: '#38bdf8', deep: '#081c2c', trim: 'groove' },
  heliopolis:{ name: '太陽船星辰框', nameEn: 'Solar Barque Frame', motif: '太陽船與星圖', accent: '#fbbf24', deep: '#2c1e05', trim: 'double' },
  takamagahara:{ name: '千本鳥居框', nameEn: 'Thousand Torii Frame', motif: '鳥居與霓虹', accent: '#f472b6', deep: '#2c0a1e', trim: 'ridge' },
  genesis:   { name: '創世中樞框', nameEn: 'Genesis Core Frame', motif: '創世鐘與萬能元鑰', accent: '#c084fc', deep: '#1e0a33', trim: 'double' },
};
function arcKeyForStage(id) {
  if (id.startsWith('main-')) return 'main';
  const n = Number(id.replace('continue-', ''));
  if (n <= 2) return 'design';
  if (n <= 13) return 'gods';
  if (n <= 17) return 'valhalla';
  if (n <= 20) return 'heliopolis';
  if (n <= 23) return 'takamagahara';
  return 'genesis';
}
// story: STAGE_STORY 條目；phase: 'pre' | 'post'；win 僅 post 用
function stageFrame(id, story, phase = 'pre', win = true) {
  const key = arcKeyForStage(id), f = ARC_FRAMES[key];
  const mech = story ? story.mechanic : { keyword: '', card: '', fn: '' };
  const token = story ? story.token : '';
  const caption = phase === 'pre'
    ? `戰前過場・${f.motif}亮起，信物「${token}」指向本章機制【${mech.keyword}】——${mech.card}：${mech.fn}。`
    : win
      ? `戰後結語・${f.motif}收束，信物「${token}」回收【${mech.keyword}】的意象：送達完成，封緘解除。`
      : `戰後結語・${f.motif}未熄，信物「${token}」記下【${mech.keyword}】的座標：退回不是終點，是下一次送達。`;
  return { key, ...f, token, mechanic: mech, phase, caption,
    cssVars: { '--frame-accent': f.accent, '--frame-deep': f.deep } };
}

window.OmniStageFrame={ARC_FRAMES,arcKeyForStage,stageFrame};
