// 普通五人本新旧版逐项比对：同种子应当完全一样
for(const o of A.runs)for(let i=0;i<(o.n||2);i++){try{clean();reseed(2000+i*41);const ch=makeChar(o.cls,{tree:o.ti,gear:o.gear});SAVE.chars.length=0;addChar(ch);CH=ch;socWorld();
  const g=G=newDungeon(charStats(CH),o.dg,777+i*31,{auto:true});reseed(5);let w=0;for(let k=0;k<30*1500&&!g.result;k++){tickG(g);g.ev.length=0;if(g.state==='wipe'){if(++w>5)break;retryStage(g)}}
  out(JSON.stringify({tag:o.dg+'/'+o.cls+o.ti+'/'+i,t:+g.t.toFixed(2),w,d:g.party.map(u=>Math.round(u.dmg)),h:g.party.map(u=>Math.round(u.heal))}))}catch(e){out(JSON.stringify({tag:o.dg+'/'+o.cls+o.ti+'/'+i,fail:1,e:String(e.stack||e).slice(0,300)}))}}
