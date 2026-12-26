// 後手補償試行（docs/SECOND-PLAYER-TRIAL.md）
// 2026-12-25 DingJun 裁決試行：後手開局主堡護盾 +2、額外抽 1。
// 這是「額外」補償，疊加在正典補償（後手第一回合抽 1）之上；
// 依據 headless 1000 場 A/B（seed 20261225）：先手勝率 60.3% → 56.5%（代理模型）。
// 明標試行、非定版：真人回饋未滿 30 前不據此改卡牌數值，
// 試行期間以真人先後手勝率校準，達標/過補償再裁決保留、調整或回退。
// arena 內嵌同步實作（applySecondPlayerTrial）；競技場 PvE 玩家恆先手，
// 故套用於敵方（後手）；未來若有先後手分配，套用於後手一方即可。

export const SECOND_PLAYER_TRIAL = Object.freeze({
  id: 'second-shield2-draw1-20261225',
  status: 'trial',
  shield: 2,
  extraDraw: 1,
});

// 非正典進帶試驗（2026-12-26，待核准 PR）：兩組較強後手補償，預設關閉。
// 關閉（off／未指定／未知值）＝現行 #170 試行護盾+2＋額外抽1，玩法不變。
// 選用任一組時「取代」現行試行補償（不疊加），數值為正典後手第一回合抽1之外的總額外補償，
// 與 headless 模擬 variant 定義一致（shield6-draw2 先手勝率 51.2%、shield10-draw1 51.4%，各 1000 場代理模型）。
export const SECOND_PLAYER_TRIAL_VARIANTS = Object.freeze({
  off: SECOND_PLAYER_TRIAL,
  'shield6-draw2': Object.freeze({
    id: 'second-shield6-draw2-trial-20261226', status: 'trial-variant', shield: 6, extraDraw: 2,
  }),
  'shield10-draw1': Object.freeze({
    id: 'second-shield10-draw1-trial-20261226', status: 'trial-variant', shield: 10, extraDraw: 1,
  }),
});

export function resolveSecondPlayerTrial(value) {
  return Object.prototype.hasOwnProperty.call(SECOND_PLAYER_TRIAL_VARIANTS, value)
    ? SECOND_PLAYER_TRIAL_VARIANTS[value] : SECOND_PLAYER_TRIAL;
}

// 對後手玩家套用試行補償：護盾疊加（跨回合保留、不衰減，同主堡護盾系統），
// 額外抽 extraDraw 張進手牌（牌庫不足時抽到空為止，不觸發空抽敗北——開局牌庫恆足夠）。
// 就地修改 player（arena 狀態物件），回傳套用摘要供 log/測試。
export function applySecondPlayerTrial(player, trial = SECOND_PLAYER_TRIAL) {
  if (!player || !Array.isArray(player.hand) || !Array.isArray(player.deck)) {
    throw new TypeError('applySecondPlayerTrial: player needs hand/deck arrays');
  }
  player.shield = (player.shield || 0) + trial.shield;
  let drawn = 0;
  while (drawn < trial.extraDraw && player.deck.length) {
    player.hand.push(player.deck.pop());
    drawn++;
  }
  return { id: trial.id, status: trial.status, shield: trial.shield, drawn, handSize: player.hand.length };
}
