// 金币：一趟秘境、一个团本、五人本清完能进多少；各处一次性花销要攒多久
loadGame();SND_ON=false;MRND=Math.random;
const ch=outfit('T1','mage',0);ch.lv=40;ch.name='测';addChar(ch);CH=ch;socWorld();ksEnsure(ch);const DG=JSON.parse(ARG).dg;
const est=(lv,kind)=>(1+lv*.5)*(kind==='elite'?6:kind==='boss'?10:1);
for(const dg of [DG]){const g=newDungeon(charStats(ch),dg,77,{auto:true,ks:{lv:10,own:true}});G=g;let n=0,b=0,gold=0;const by={};
 // 进本后真打一趟
 let kills=0,gg=0,t=0,w=0;for(let i=0;i<200000&&!g.result;i++){tickG(g);for(const e of g.ev)if(e.k==='kill'){const o=ch.gold;onKill(ch,e,true);gg+=ch.gold-o;kills++}if(g.state==='wipe'){if(++w>4)break;retryStage(g)}g.ev.length=0;if(ksTime(g)>900)break}
 out('秘境',DUNGEON[dg].n,'10 层 用时',Math.round(ksTime(g)),'秒 击杀',kills,'金币',gg,g.result||'没打完','团灭',w);G=null}
