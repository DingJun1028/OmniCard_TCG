// FSM 結算骨架（六步）：宣告→目標→回應窗口→結算→狀態檢查→清理
export type Phase = 'declare'|'target'|'response'|'resolve'|'state-check'|'cleanup';
export const PHASE_ORDER: Phase[] = ['declare','target','response','resolve','state-check','cleanup'];
export function nextPhase(p:Phase):Phase|null { const i=PHASE_ORDER.indexOf(p); return i<PHASE_ORDER.length-1?PHASE_ORDER[i+1]:null; }
// 封緘遞減防死鎖：每回合費用加成遞減至 0
export function sealCostBonus(seal:number, turnsElapsed:number):number { return Math.max(0, seal*2 - turnsElapsed); }
// PB 數值預算：power = atk+hp+關鍵字權重；估計費用 ceil(power/2)
export function powerBudget(atk:number,hp:number,keywordWeight=0):number { return atk+hp+keywordWeight; }
export function estimatedCost(power:number):number { return Math.ceil(power/2); }
