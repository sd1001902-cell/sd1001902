// 战场里被「一下」打死的比例、谁干的；还光、焚魄改小以后变多少。ARG={games:[种子…],rk:还光倍数,sb:焚魄倍数,min}
loadGame();const A=JSON.parse(ARG),POOL=CLS_LIST.flatMap(cls=>[0,1,2].map(tree=>({cls,tree}))),NM=(c,t)=>CLS[c].n+'·'+(TREE[c][t]?TREE[c][t].n:'?');let CUR=null;
if(A.sb){const f=releaseSkill;releaseSkill=function(G,u,id){const k=T2K.soulburn;T2K.soulburn=A.sb;try{return f.apply(this,arguments)}finally{T2K.soulburn=k}}}
{const f=releaseSkill;releaseSkill=function(G,u,id){const k=CUR;CUR=id;try{return f.apply(this,arguments)}finally{CUR=k}}}
const tr=u=>u.flags.khBranch?u.flags.khBranch-1:(u.tree??0);let R=null;
{const f=bgDmg;bgDmg=function(G,s,t,a,o){if(o&&o.khReturned&&A.rk!=null)a*=A.rk;const h0=t.hp+t.shield,al=t.alive,r=f.call(this,G,s,t,a,o);if(!R)return r;const real=r<0?-r-1:r,p=real/t.hpMax;if(s&&s!==t&&real>0){if(p>=.5){const k=NM(s.cls,tr(s))+' '+(o&&o.khReturned?'还光':CUR&&SK[CUR]?SK[CUR].n:o&&o.khFrom&&SK[o.khFrom]?SK[o.khFrom].n:'?');const e=R.big[k]||=[0,0,0];e[0]++;e[1]=Math.max(e[1],p);if(al&&!t.alive)e[2]++}if(al&&!t.alive&&h0>=t.hpMax*.5)R.half++}if(al&&!t.alive){R.dead++;if(t===G.player)R.me++}return r}}
const T={dead:0,half:0,me:0,big:{}};let win=0,tm=0,pal=0,paln=0;
for(const q of A.games){const p=POOL[(q*7+3)%18],c=outfit('T3',p.cls,p.tree);SAVE.chars.length=0;addChar(c);CH=c;R=T;const t=bgTeams(c,mkRng(900+q)),g=G=newBg(t.a,t.b,2700+q,{});g.auto=true;for(let x=0;x<30*500&&g.state!=='over';x++){tickG(g);g.ev.length=0}if(g.result==='win')win++;tm+=g.bg.t;for(const u of g.units)if(u!==g.player&&u.cls==='paladin'&&tr(u)===0){pal+=u.dmg/g.bg.t;paln++}G=null}
out(JSON.stringify({rk:A.rk??1,sb:A.sb||2.5,n:A.games.length,dead:T.dead,half:T.half,big:T.big,win,t:Math.round(tm/A.games.length),palDps:paln?Math.round(pal/paln):0,paln}))
