// 雙軌規則參數：正典 OmniCard vs 維度信使，引擎以參數區分，不併池
export interface RulesParams { bastionHp:number; deckSize:number; handSize:number; trapLimit:number; environmentLimit:number; environmentShared:boolean; awakeningDeck:number; sideboard:number }
export const OMNICARD_RULES: RulesParams = { bastionHp:30, deckSize:30, handSize:5, trapLimit:2, environmentLimit:1, environmentShared:true, awakeningDeck:0, sideboard:0 };
export const COURIER_RULES: RulesParams = { bastionHp:25, deckSize:30, handSize:5, trapLimit:3, environmentLimit:1, environmentShared:true, awakeningDeck:4, sideboard:6 };
