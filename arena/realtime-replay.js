// OmniCard 對局 Realtime Replay（Supabase，2026-12-21）
// 前置：@supabase/supabase-js >= 2.119.0；private channel；RLS 見 migration。
// 原則：只 persist 對局步驟（出牌/攻擊/結束回合/封緘），typing/hover 不 persist。
// Replay 上限 100 則、保留 72 小時；重連可能重複，以 eventId 去重、seq 排序。
export const PERSIST_EVENTS = new Set(['play_card','attack','end_turn','seal','awaken','surrender']);
export function shouldPersist(event){ return PERSIST_EVENTS.has(event); }
export function dedupeSort(events){
  const seen=new Map();
  for(const e of events){ if(e?.eventId && !seen.has(e.eventId)) seen.set(e.eventId,e); }
  return [...seen.values()].sort((a,b)=>(a.seq??0)-(b.seq??0));
}
export function joinMatchChannel(supabase, matchId, {since=Date.now()-72*3600*1000, onEvent}={}){
  const channel = supabase.channel(`match:${matchId}`, {
    config:{ private:true, broadcast:{ ack:true, replay:{ since, limit:100 } } }
  });
  channel.on('broadcast',{event:'match_step'},({payload,meta})=>onEvent?.({...payload,replayed:!!meta?.replayed}));
  return channel;
}
export async function sendMatchStep(channel, step){
  const persist = shouldPersist(step.kind);
  const result = await channel.send({type:'broadcast',event:'match_step',payload:step,...(persist?{persist:true}:{})});
  if(persist && result!=='ok') throw new Error(`persist failed: ${result}`); // ack 確認已存，失敗明示不假裝
  return result;
}
