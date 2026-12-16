/* 每日挑戰深化（同步 src/daily/daily-challenge.mjs；docs/DAILY-CHALLENGE.md）：
   週目標／連勝里程碑／機制劇情融合，懶載不進首屏；只給稱號劇情，不改經濟數值。 */
(function(){'use strict';
const DATE_RE=/^\d{4}-\d{2}-\d{2}$/;
function shiftDate(k,days){const d=new Date(k+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10)}
// ── 每日挑戰深化：週目標／連勝里程碑／機制劇情融合 ──
// 週目標與里程碑只給稱號與劇情回饋，不發碎片/卡包，經濟數值不變
// （既有每日勝30/敗10、連續7天卡包+1 維持原樣）。
const WEEKLY_GOALS = [
  { id: 'week-complete-3', metric: 'completions', goal: 3, title: '三日郵路', titleEn: 'Three-Day Route',
    mechanic: '完成 3 天每日挑戰（勝敗皆計）', mechanicEn: 'Finish the daily challenge on 3 days (win or defeat)',
    story: '信使連跑三日，郵路的封緘逐漸鬆動。', storyEn: 'Three days on the route, and the Seal on the mail road loosens.' },
  { id: 'week-win-2', metric: 'wins', goal: 2, title: '雙捷信標', titleEn: 'Twin Beacons',
    mechanic: '本週每日挑戰勝 2 場', mechanicEn: 'Win 2 daily challenges this week',
    story: '兩座日珥信標亮起，標記後的追擊有了方向。', storyEn: 'Two solar beacons lit; the marked pursuit finds its bearing.' },
  { id: 'week-variety-3', metric: 'variety', goal: 3, title: '三域巡郵', titleEn: 'Three-Realm Courier',
    mechanic: '本週完成 3 種不同挑戰預組', mechanicEn: 'Finish 3 different daily decks this week',
    story: '奧林匹斯、冥河、高天原——信使跨域而不迷路。', storyEn: 'Olympus, the Styx, Takamagahara — the courier crosses realms unlost.' },
  { id: 'week-complete-5', metric: 'completions', goal: 5, title: '五日鐵壁', titleEn: 'Five-Day Aegis',
    mechanic: '完成 5 天每日挑戰（勝敗皆計）', mechanicEn: 'Finish the daily challenge on 5 days (win or defeat)',
    story: '鐵壁站場五日，屏障後的特快件準時送達。', storyEn: 'Five days behind the Aegis; the express parcel arrives on time.' },
  { id: 'week-win-4', metric: 'wins', goal: 4, title: '四神週冠', titleEn: 'Four-God Week',
    mechanic: '本週每日挑戰勝 4 場', mechanicEn: 'Win 4 daily challenges this week',
    story: '四神協同收尾，本週的郵路以勝利封緘。', storyEn: 'The four gods close the week, sealing the route in victory.' },
];

const STREAK_MILESTONES = [
  { days: 3, title: '三日連郵', titleEn: 'Three-Day Streak',
    mechanic: '連續完成 3 天', mechanicEn: 'Complete 3 days in a row',
    story: '偵察鋪場成形，郵路開始認得你的腳步。', storyEn: 'Scouts hold the field; the route learns your step.' },
  { days: 7, title: '七日封緘', titleEn: 'Seven-Day Seal',
    mechanic: '連續完成 7 天（既有卡包 +1 不變）', mechanicEn: 'Complete 7 days in a row (existing +1 pack unchanged)',
    story: '封緘控費一週，荷米斯親手在郵戳上落印。', storyEn: 'A week of Seal-bound tempo; Hermes stamps the postmark himself.' },
  { days: 14, title: '雙週冥河', titleEn: 'Two-Week Styx',
    mechanic: '連續完成 14 天', mechanicEn: 'Complete 14 days in a row',
    story: '奉獻與回收之間，冥河引渡從未誤點。', storyEn: 'Between Devotion and recovery, the Styx ferry never runs late.' },
  { days: 30, title: '月郵主堡', titleEn: 'Monthly Core Bastion',
    mechanic: '連續完成 30 天', mechanicEn: 'Complete 30 days in a row',
    story: '主堡護盾疊滿一個月，信使之名刻上郵路碑。', storyEn: 'A month of stacked Core Bastion shield; your name is carved on the route stone.' },
];

// 每套挑戰的機制—劇情融合（與預組打法/卡面功能相應，docs/LEGACY-DC01.md、COURIER124-DECKS.md）
const DAILY_STORY = {
  'olympus-triad': { mechanic: '封緘控費／鐵壁站場／日珥點殺／冥河回收', mechanicEn: 'Seal tempo / Aegis wall / solar sniping / Styx recovery',
    story: '三神協同送件：荷米斯落印、雅典娜守線、阿波羅追擊、黑帝斯回收。', storyEn: 'The triad delivers together: Hermes seals, Athena holds, Apollo pursues, Hades recovers.' },
  'aegis-express': { mechanic: '偵察鋪場／嘲諷屏障／協議覆寫收尾', mechanicEn: 'Scout swarm / taunt barrier / protocol-overwrite finish',
    story: '鐵壁特快不靠蠻力，靠屏障拖住回合，把收尾送到站。', storyEn: 'The Aegis Express wins by barrier tempo, delivering the finish on schedule.' },
  'solar-beacon': { mechanic: '信標標記／封緘連攜／覺醒追擊', mechanicEn: 'Beacon marking / Seal combo / awakening pursuit',
    story: '日珥信標先標記獵物，封緘落下，阿波羅的追擊免費而至。', storyEn: 'The beacon marks the prey, the Seal falls, and Apollo pursues for free.' },
  'styx-ferry': { mechanic: '奉獻換牌／墓地回收／暗網封鎖', mechanicEn: 'Devotion exchange / graveyard recovery / dark-net lockdown',
    story: '冥河引渡以奉獻換取神器，亡者亦是下一程的乘客。', storyEn: 'The Styx ferry trades Devotion for artifacts; the dead ride to the next leg.' },
  'olympus-124': { mechanic: '三神骨幹＋四神覺醒／雙神合體收尾', mechanicEn: 'Triad core + four-god awakenings / dual-god fusion finish',
    story: '全神協同壓軸，宙斯律法與雙神合體為郵路開道。', storyEn: 'The full pantheon closes: Zeus law and dual-god fusion clear the route.' },
  'valhalla-124': { mechanic: '昆古尼爾站場／女武神壓場／跨神域覺醒', mechanicEn: 'Gungnir board / Valkyrie pressure / cross-realm awakenings',
    story: '諸神黃昏將至，英靈殿的信件必須在黃昏前送達。', storyEn: 'Ragnarok approaches; Valhalla mail must land before dusk.' },
  'heliopolis-124': { mechanic: '護衛陷阱拖回合／太陽船覺醒／星輝兌換', mechanicEn: 'Guard-and-trap stall / solar barque awakening / starlight exchange',
    story: '赫利奧波利斯審判以星輝結晶計程，太陽船載著判決啟航。', storyEn: 'Heliopolis judges by starlight crystal; the solar barque sails with the verdict.' },
  'takamagahara-124': { mechanic: '居合反擊／式神鋪場／日輪神樂爆發', mechanicEn: 'Iaido counters / shikigami swarm / solar kagura burst',
    story: '霓虹幕府快攻連攜，千本鳥居下式神如櫻吹雪。', storyEn: 'The neon shogunate chains fast attacks; shikigami fall like sakura under the torii.' },
};

function dailyStoryOf(configId) {
  return DAILY_STORY[configId] || null;
}

// 週一為週始（台北日期鍵已是台北日曆日）
function weekStartOf(dateKey) {
  if (!DATE_RE.test(dateKey || '')) return null;
  const d = new Date(`${dateKey}T12:00:00Z`);
  const mondayOffset = (d.getUTCDay() + 6) % 7;
  return shiftDate(dateKey, -mondayOffset);
}

function weeklyProgress(state, dateKey) {
  const s = state && state.results ? state : {results:{}};
  const weekStart = weekStartOf(dateKey);
  if (!weekStart) return null;
  const weekEnd = shiftDate(weekStart, 6);
  let completions = 0, wins = 0, bestTurn = null;
  const configs = new Set();
  for (let i = 0; i < 7; i++) {
    const r = s.results[shiftDate(weekStart, i)];
    if (!r) continue;
    completions++;
    if (r.win) { wins++; if (bestTurn === null || r.turn < bestTurn) bestTurn = r.turn; }
    if (r.config) configs.add(r.config);
  }
  const metrics = { completions, wins, variety: configs.size };
  const goals = WEEKLY_GOALS.map((g) => ({
    ...g, progress: Math.min(metrics[g.metric], g.goal),
    done: metrics[g.metric] >= g.goal, reward: null, // 無經濟獎勵，不改數值
  }));
  return {
    weekStart, weekEnd, completions, wins, variety: configs.size, bestTurn,
    goals, doneCount: goals.filter((g) => g.done).length,
    nextGoal: goals.find((g) => !g.done) || null,
  };
}

function streakMilestone(streak) {
  const n = Math.max(0, streak | 0);
  const reached = [...STREAK_MILESTONES].reverse().find((m) => n >= m.days) || null;
  const next = STREAK_MILESTONES.find((m) => n < m.days) || null;
  return { streak: n, reached, next, toNext: next ? next.days - n : 0 };
}

function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function renderDailyDeep(box,opts){
 if(!box||!opts)return;
 var en=!!opts.en,wp=weeklyProgress(opts.state,opts.today),ms=streakMilestone(opts.streak||0),story=dailyStoryOf(opts.configId);
 if(!wp)return;
 var h='';
 if(story)h+='<p style="font-size:13px;line-height:1.6;margin:6px 0">'+esc(en?('Mechanic: '+story.mechanicEn+' · Story: '+story.storyEn):('機制：'+story.mechanic+'・劇情：'+story.story))+'</p>';
 h+='<p style="font-size:13px;line-height:1.6;margin:6px 0"><b>'+(en?'Weekly goals ':'週目標 ')+wp.weekStart+' ~ '+wp.weekEnd+'</b>（'+wp.doneCount+'/'+wp.goals.length+(en?' done, titles only — no economy change':' 已達成，僅稱號劇情・不改經濟')+'）<br>';
 h+=wp.goals.map(function(g){return (g.done?'✅ ':'⬜ ')+esc(en?g.titleEn:g.title)+' '+g.progress+'/'+g.goal}).join('・')+'</p>';
 if(wp.nextGoal)h+='<p style="font-size:12px;line-height:1.6;margin:6px 0">'+esc(en?('Next: '+wp.nextGoal.mechanicEn+' — '+wp.nextGoal.storyEn):('下一個：'+wp.nextGoal.mechanic+'——'+wp.nextGoal.story))+'</p>';
 h+='<p style="font-size:13px;line-height:1.6;margin:6px 0">🔥 '+(en?'Streak ':'連勝 ')+ms.streak+(en?' day(s)':' 天');
 if(ms.reached)h+='・'+esc(en?ms.reached.titleEn:ms.reached.title)+'：'+esc(en?ms.reached.storyEn:ms.reached.story);
 if(ms.next)h+='<br>'+esc(en?('Next milestone '+ms.next.titleEn+' in '+ms.toNext+' day(s): '+ms.next.mechanicEn):('下一里程碑「'+ms.next.title+'」還差 '+ms.toNext+' 天：'+ms.next.mechanic));
 h+='</p>';
 box.innerHTML=h;
}
window.OmniDailyDeep={weeklyProgress:weeklyProgress,streakMilestone:streakMilestone,dailyStoryOf:dailyStoryOf,weekStartOf:weekStartOf,render:renderDailyDeep,WEEKLY_GOALS:WEEKLY_GOALS,STREAK_MILESTONES:STREAK_MILESTONES};
})();
