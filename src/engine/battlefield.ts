// 型別層：實作見 battlefield.mjs（零相依、Node 可測），此檔供 TS 引用
export type Mode = 'omnicard' | 'courier';
export type Zone = 'bastion'|'deck'|'hand'|'units'|'traps'|'environment'|'awakening'|'graveyard';
export type CardKind = 'unit'|'trap'|'environment'|'spell'|'junaikey';
export interface BattleCard { id:string; name:string; kind:CardKind; cost:number; atk?:number; hp?:number; kw?:string; text?:string }
export interface BattlefieldRules { id:Mode; label:string; bastionHp:number; deckSize:number; handSize:number;
  trapLimit:number; environmentLimit:number; environmentShared:boolean; // 全場共用 1 張，新卡取代舊卡進持有者墓地 awakeningDeck:number; secretArtDeck:number; sideboard:number; unitSlots:number }
