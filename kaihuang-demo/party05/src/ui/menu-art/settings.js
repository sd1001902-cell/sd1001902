// 只负责排版。声音、画质、视角、换角、存档等仍由 buildMenu 绑定原事件。
function khSettingsPage(){
  const glyph=khMenuArt.icon;
  const toggle=(id,name,on)=>'<button class="btn kaSwitch" id="'+id+'" aria-pressed="'+!!on+'">'+name+
    '<i aria-hidden="true"></i><b>'+(on?'开':'关')+'</b></button>';
  const play=G?'<button class="btn kaExit" id="sback">'+(G.kind==='dungeon'?'离开副本，回主城':'回主城')+'</button>':
    '<button class="btn" id="khSaveMenu">存档与换机</button><button class="btn kaExit" id="sswitch">换角色</button>';
  const extra=(G?.landProgress?'<button class="btn" id="marchPace">推进策略 · '+KH_MARCH_ORDER[G.landPace][0]+'</button>':'')+
    (G?.courtProgress?'<button class="btn" id="courtPace">王庭策略 · '+NT_COURT_PACES[G.courtPace][0]+'</button>':'');
  return '<div class="set kaSettings scroll">'+
    '<section><h3>'+glyph('set')+'常用设置</h3><div class="kaPairs">'+
      toggle('ssnd','声音',SND_ON)+'<button class="btn" id="khmix">配乐与音效</button>'+
      toggle('khAimSet','拖技能键选怪',khAimOn())+toggle('khRateSet','显示帧数',khRateOn())+
      '<button class="btn" id="slow">画质 · '+['自动','正常','省电'][khQuality()]+'</button>'+
    '</div><div class="kaCamera">'+khSampleSelect()+'</div></section>'+
    '<section><h3>'+glyph('quest')+'冒险与帮助</h3><div class="kaPairs">'+
      '<button class="btn" id="stut">操作说明</button><button class="btn" id="khGiftMenu">'+glyph('stash')+'兑换码</button>'+
      (G?extra:'<button class="btn" id="meet2">集合石</button><button class="btn" id="khrec">开荒册</button>')+
      '<button class="btn" id="khFaultCopy">复制错误记录（'+khFaults().length+' 条）</button>'+
    '</div><div class="kaPairs kaAccount">'+play+'</div><div class="dim" id="kcMenu"></div></section>'+
    '<div class="kaRest">'+glyph('book')+'<div>怎么走路、放招、切换自动，看上面的「操作说明」。休息每小时攒本级经验的 6.25%，上限 150%。野怪和五人本首领击杀经验翻倍，任务不翻倍。</div></div></div>'
}
