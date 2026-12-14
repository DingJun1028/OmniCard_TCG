// OmniCard_TCG 卡面 v2 參數（骨架，完整驗證遷移自 OmniCard src/cards/omni-card-face.ts）
export type FaceType = "resource"|"unit"|"spell"|"artifact"|"enchantment"|"junaikey"|"land"|"token"|"event"|"problem-situation"|"problem-resolution"|"trap"|"environment";
export type Rarity = "common"|"uncommon"|"rare"|"epic"|"legendary"|"mythic"|"cosmic"; // C/U/R/SR/L/SSR/SEC
export type Element = "fire"|"water"|"earth"|"wind"|"thunder"|"light"|"dark"|"gold"|"wood"|"time"|"space"|"spirit";
export interface FaceCard {
  cardId: string; // ^[A-Z0-9]+-[A-Z0-9-]+$
  name: string; subtitle?: string;
  type: FaceType; rarity: Rarity; element: Element;
  costCpu: number; // 0-10
  costDataThreads?: number; // 0-3
  atk?: number; hp?: number; // unit 0-7
  loyalty?: number; // junaikey 0-10
  keywords?: string[]; // max 3
  rulesText: string; flavorText?: string; faction: string;
  status: "draft"|"review"|"approved"|"published"|"archived";
  version: string;
}
export const MASTER_CARD: FaceCard = {
  cardId: "OMNI-CORE-01", name: "萬能元鑰核心", type: "junaikey",
  rarity: "legendary", element: "spirit", costCpu: 4, costDataThreads: 1,
  loyalty: 3, keywords: ["shroud"],
  rulesText: "[+1] 檢索一張奧義卡；[-X] 奉獻換取神器；[-10] 萬能終結。",
  flavorText: "以神聖代碼契約鑄造永恆架構，在熵增的混沌中開闢秩序之路。",
  faction: "JunAiKey", status: "published", version: "2.2.0",
};
