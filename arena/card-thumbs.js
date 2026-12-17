/* 競技場卡面縮圖懶載入器（分片版）
   原 192+24 張縮圖一次載入約 4.8MB；現依卡號群組分片於 arena/thumbs/，
   cardImg 需要某卡時才載入該片（DC01 再依編號細分五片），首屏不再等全部縮圖。
   顯示鐵律不變：aspect-ratio 5/7 + object-fit:contain，等比例不變形。
   離線/itch 打包需一併包含 arena/thumbs/ 目錄。 */
var CARD_THUMBS={};
var CARD_THUMBS_CC01=CARD_THUMBS;
(function(){
  var loaded={},pending={},failed={},timer=null;
  window.__registerCardThumbs=function(entries){Object.assign(CARD_THUMBS,entries);};
  function shardOf(id){
    var parts=String(id).split('-'),pref=(parts[0]||'').toLowerCase();
    if(pref==='dc01'){var num=parseInt(parts[1],10)||0;return 'dc01-'+(num<=8?1:num<=16?2:num<=24?3:num<=48?4:5);}
    return pref;
  }
  function notify(){
    if(timer)return;
    timer=setTimeout(function(){timer=null;if(typeof window.__onThumbsLoaded==='function')window.__onThumbsLoaded();},30);
  }
  window.ensureCardThumb=function(id){
    var shard=shardOf(id);
    if(!shard||loaded[shard]||pending[shard])return;
    pending[shard]=true;
    var s=document.createElement('script');
    s.src='thumbs/'+shard+'.js';
    s.onload=function(){loaded[shard]=true;delete pending[shard];notify();};
    s.onerror=function(){delete pending[shard];loaded[shard]=true;failed[shard]=true;notify();/* 載入失敗通知重繪，cardImg 顯示具名 fallback 不留空白 */};
    document.head.appendChild(s);
  };
  window.__thumbShardOf=shardOf;
  window.__thumbFailed=function(id){return !!failed[shardOf(id)]};
})();
