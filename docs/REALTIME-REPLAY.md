# OmniCard Realtime Replay 整合（2026-12-21）

官方：Supabase Realtime Replay GA 2026-12-11，https://supabase.com/blog/realtime-replay-generally-available
文件：https://supabase.com/docs/guides/realtime/broadcast

## 評估
- 現況：OmniCard_TCG 為靜態競技場（#157），尚無 Supabase/supabase-js 依賴；本 PR 為可插拔模組，未接正式對局、未部署。
- 價值：重連/晚加入補回最多 100 則對局步驟，保留 72 小時，免費層可用、無額外費用（官方）。
- 限制：僅 private channel；persist 需 supabase-js ≥2.119.0；重複可能需 eventId 去重；>100 步對局需另存快照（replay 非完整存檔）。
- 安全：RLS 草案僅 authenticated + match: topic；上線前必須收斂為對局成員驗證。

## 建置
- `arena/realtime-replay.js`：persist 白名單（出牌/攻擊/結束回合/封緘/覺醒/投降）、ack 確認、replay limit 100、去重排序。
- `supabase/migrations/202612210002_realtime_replay_rls.sql`：broadcast+persistence insert / select policy（草案）。
- `tests/realtime-replay.test.mjs`：白名單、去重、persist 失敗明示。

## 下一門（逐項核准）
1. 合併本 PR
2. 競技場引入 supabase-js ≥2.119.0 + 登入（anonymous sign-in 或正式帳號裁決）
3. RLS 收斂對局成員後套 production
4. 真機斷線重連驗證（補回步驟、無重複套用）
