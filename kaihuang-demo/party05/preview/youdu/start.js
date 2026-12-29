// 启动隔离角色。离线版没有角色选择、后台更新或联网入口。
buildTitle=()=>{};
toTitle=enterCity=khPortalHome=()=>{if(G?.ridge)location.reload()};
khPortalOpen=khAskExit=()=>{if(G?.ridge)Ridge.QL.panel()};
async function mailStart(){
  try{
    $('#load').textContent=startOnCloud?'幽都山 · 冰镜湖':'幽都山 · 松雪驿';
    if(startOnCloud)await Letters.QLand.load();
    boot();
    localStorage.setItem('kh_party05_tut_field','1');
    SAVE.set.snd=0;SND_ON=false;SAVE.set.khBasic=0;
    khSampleSet('standard');
    const ch=newChar('seal','human','warrior','石砚');
    ch.lv=28;ch.khTrail={youshan:1};lvLearn(ch);
    for(const slot of SLOTS){
      const id=greenFor(ch.cls,slot,tierOf(ch.lv));
      if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[slot]=id;
    }
    khMountGrant(ch,'horse');
    if(!addChar(ch))throw Error('无法建立临时战士');
    if(startOnCloud)Letters.QL.enter();
    else if(!await Summit.QL.enter('youshan'))throw Error('未进入松雪驿');
    Expedition.bind();
    banner('幽都山  ·  '+Ridge.QPts[G.ridge.id].n,'#f5edc7',1.95);
  }catch(err){
    console.error(err);
    const msg=document.createElement('div');
    msg.style.cssText='position:fixed;inset:0;background:#112332;color:#fff4d3;padding:12vw;z-index:9999';
    msg.textContent='试玩启动失败 · '+err.message;
    document.body.appendChild(msg)
  }
}
window.addEventListener('load',mailStart,{once:true});
