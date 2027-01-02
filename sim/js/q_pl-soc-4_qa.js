(async()=>{born();await pump(3000);
// 玩家可能问的话，各问 12 次（世界 / 公会），记下谁答、答什么
const d0=clock.now;guildNew(CH,'青岚会',1,1);for(const p of SAVE.soc.P.filter(p=>p.f==='seal'&&p.L>=40&&p.u<0).slice(0,18))guildDo(CH.guild,{k:'join',i:p.i,t:socNow()});
const Q=['石像鬼怎么打','石像鬼两只要拉开吗','石像鬼坦克怎么站','蚩尤怎么打','女妖怎么打','女巫怎么打','无头骑士怎么打','队友不修装备怎么办','队友装备坏了','修理机器人怎么用','修理机器人哪里买','怎么修装备','耐久没了怎么办','拍卖行怎么买东西','哪里赚钱快','狂暴时间多久','狂暴怎么办','我输出低怎么办','英雄本怎么开','怎么加好友','怎么让队友变强','队友熟练怎么涨','固定队怎么弄','橙装怎么拿','公会有什么用','怎么出团','来个坦克','缺治疗 幽都狱来人','有人一起打秘境吗','带我打 +10','采矿在哪学','药水怎么做','附魔怎么弄','卡在饕餮了','鲲鹏老是掉下去','共工怎么打','黑龙怎么打','怎么升阶橙装','坐骑哪里来','周宝箱怎么开'];
for(const chn of ['w','g']){for(const q of Q){const ans={};let hit=0;const N=12;
  for(let k=0;k<N;k++){clock.now+=70e3;SOC.q=[];SOC.lfg=null;const at=CH.guild.log.length,log=chn==='g'?CH.guild.log:SAVE.soc.log[CH.fac];SOC.nextW=clock.now+1e9;SOC.nextG=clock.now+1e9;
    const mark=clock.now;if(chn==='g')socGSay(CH.guild,-1,q);else socSay(SAVE.soc,CH.fac,-1,q);const st=log.slice(-1)[0];socHear(chn,q);for(let s=0;s<60;s++){clock.now+=1000;try{socUiTick()}catch(e){}SOC.nextW=clock.now+1e9;SOC.nextG=clock.now+1e9}
    const rows=(chn==='g'?CH.guild.log:SAVE.soc.log[CH.fac]).filter(m=>m.t>=mark&&m!==st&&m.s!==-1&&!/加入了|首次击败|升到/.test(m.x));if(rows.length)hit++;for(const r of rows)ans[(r.s===-2?'〔系统〕':'')+r.x]=(ans[(r.s===-2?'〔系统〕':'')+r.x]||0)+1}
  out(chn+' | '+q+' | 有回应 '+hit+'/'+N+' | '+Object.entries(ans).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([x,n])=>x.slice(0,70)+'×'+n).join(' / '))}
 if(chn==='w')clock.now=d0+60e3}
})().catch(e=>out('ERR '+e.stack));
