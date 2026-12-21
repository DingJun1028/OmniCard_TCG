-- Realtime Replay RLS（草案，套用 production 另行核准）
-- private channel match:<id>；僅 authenticated 可 join/send/persist。
-- TODO 上線前收斂：以 match 成員表驗證 realtime.topic() 對應對局成員，勿長期全 authenticated。
create policy "match replay select" on realtime.messages
  for select to authenticated
  using (realtime.topic() like 'match:%');
create policy "match replay insert" on realtime.messages
  for insert to authenticated
  with check (realtime.topic() like 'match:%'
              and realtime.messages.extension in ('broadcast','persistence'));
