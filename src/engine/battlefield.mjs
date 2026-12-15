// 萬能卡牌 TCG 戰場引擎（雙軌規則，FSM 六步結算）
// 正典 OmniCard：主堡30/陷阱2/環境全場共用1/六式奧義獨立牌組；維度信使：主堡25/陷阱3/覺醒4/備牌6。不併池。
// 環境定版（2026-12-15）：全場共用 1 張，新環境取代舊環境，舊卡進其持有者墓地。
export const RULES = {
  omnicard: { id:'omnicard', label:'OmniCard 正典', bastionHp:30, deckSize:30, handSize:5, trapLimit:2, environmentLimit:1, environmentShared:true, awakeningDeck:0, secretArtDeck:1, sideboard:0, unitSlots:6 },
  courier:  { id:'courier',  label:'維度信使',     bastionHp:25, deckSize:30, handSize:5, trapLimit:3, environmentLimit:1, environmentShared:true, awakeningDeck:4, secretArtDeck:0, sideboard:6, unitSlots:6 },
};
export const ZONES = ['bastion','deck','hand','units','traps','environment','awakening','graveyard'];
export const PHASE_ORDER = ['declare','target','response','resolve','state-check','cleanup'];
export const PHASE_LABEL = {declare:'宣告',target:'目標',response:'回應窗口',resolve:'結算','state-check':'狀態檢查',cleanup:'清理'};
// 封緘遞減防死鎖：加成每回合 -1 至 0
export const sealCostBonus = (seal, turnsElapsed) => Math.max(0, seal*2 - turnsElapsed);
export const powerBudget = (atk,hp,kw=0) => atk+hp+kw;
export const estimatedCost = power => Math.ceil(power/2);

export function createPlayer(rules, deck) {
  return { bastionHp: rules.bastionHp, deck:[...deck], hand:[], units:[], traps:[],
           awakening:[], graveyard:[], cpu:0, cpuMax:0 };
}
export function createGame(mode='omnicard', deckA=[], deckB=[]) {
  const rules = RULES[mode]; if (!rules) throw new Error(`unknown mode: ${mode}`);
  const g = { mode, rules, turn:1, active:0, winner:null, log:[],
              environment:null, environmentOwner:null,
              players:[createPlayer(rules,deckA), createPlayer(rules,deckB)] };
  for (const p of g.players) for (let i=0;i<rules.handSize;i++) draw(g,p,true);
  return g;
}
// 空抽即敗（規則 v2.2.0）
export function draw(game, player, setup=false) {
  if (!player.deck.length) { if (!setup) game.winner = game.players.indexOf(player)===0?1:0; return null; }
  const c = player.deck.pop(); player.hand.push(c); return c;
}
export function canPlay(game, player, card) {
  if (game.winner!==null) return '對局結束';
  if (card.cost > player.cpu) return 'CPU 不足';
  if (card.kind==='unit' && player.units.length>=game.rules.unitSlots) return '單位區已滿（2×3）';
  if (card.kind==='trap' && player.traps.length>=game.rules.trapLimit) return `陷阱區上限 ${game.rules.trapLimit}`;
  // 環境全場共用 1 張：打出新環境取代舊環境，不因已有環境而禁止打出
  return null;
}
// FSM 六步結算：每步寫入 log，回傳結算結果
export function resolveFsm(game, action, apply) {
  const steps = [];
  for (const phase of PHASE_ORDER) {
    steps.push(phase);
    game.log.push(`[FSM ${PHASE_LABEL[phase]}] ${action}`);
    if (phase==='resolve' && apply) apply();
    if (phase==='state-check') checkWinner(game);
  }
  return steps;
}
export function checkWinner(game) {
  game.players.forEach((p,i)=>{ if (p.bastionHp<=0) game.winner = i===0?1:0; });
  return game.winner;
}
// 環境全場共用 1 張：新卡取代舊卡，舊卡進其持有者墓地
export function playEnvironment(game, pi, card) {
  if (game.environment) {
    const owner = game.players[game.environmentOwner] || game.players[pi];
    owner.graveyard.push(game.environment);
    game.log.push(`環境取代：${game.environment.name} 進持有者墓地`);
  }
  game.environment = card; game.environmentOwner = pi;
  return card;
}
export function playCard(game, pi, handIndex) {
  const p = game.players[pi], card = p.hand[handIndex];
  if (!card) return {ok:false,error:'手牌不存在'};
  const err = canPlay(game,p,card); if (err) return {ok:false,error:err};
  resolveFsm(game, `打出 ${card.name}`, ()=>{
    p.cpu -= card.cost; p.hand.splice(handIndex,1);
    if (card.kind==='unit') p.units.push({...card, curHp:card.hp, sick:!String(card.kw||'').includes('速攻')});
    else if (card.kind==='trap') p.traps.push(card);
    else if (card.kind==='environment') playEnvironment(game, pi, card);
    else p.graveyard.push(card);
  });
  return {ok:true};
}
// 攻擊：JunAiKey 不可被攻擊指定（以 kind==='junaikey' 標記，不在 units 攻擊目標內）
export function attack(game, pi, unitIndex, targetIndex=-1) {
  const p = game.players[pi], foe = game.players[1-pi], u = p.units[unitIndex];
  if (!u || u.sick || u.attacked) return {ok:false,error:'單位不可攻擊'};
  resolveFsm(game, `${u.name} 攻擊${targetIndex<0?'主堡':foe.units[targetIndex]?.name}`, ()=>{
    u.attacked = true;
    // 陷阱觸發（簡化：第一張陷阱造成 2 傷後進墓地）
    if (foe.traps.length) { const t=foe.traps.shift(); foe.graveyard.push(t); u.curHp-=2; game.log.push(`陷阱觸發：${t.name}`); }
    if (u.curHp>0) {
      if (targetIndex<0) foe.bastionHp -= u.atk;
      else { const t=foe.units[targetIndex]; if(t){ t.curHp-=u.atk; u.curHp-=t.atk; } }
    }
    for (const pl of game.players) pl.units = pl.units.filter(x=>{ if(x.curHp<=0){pl.graveyard.push(x);return false;} return true; });
  });
  return {ok:true};
}
export function startTurn(game, pi, firstTurn=false) {
  const p = game.players[pi];
  p.cpuMax = Math.min(10, p.cpuMax+1); p.cpu = p.cpuMax;
  p.units.forEach(u=>{u.sick=false;u.attacked=false;});
  if (!firstTurn) draw(game,p); // 先手第1回合不抽（正典）
}
