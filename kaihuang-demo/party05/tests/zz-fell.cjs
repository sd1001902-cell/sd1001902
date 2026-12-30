'use strict';
// 临时：在共用测速上记下谁把人打倒的。只放云端。
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'level-posts.cjs');let s=fs.readFileSync(file,'utf8');
const a="if(e.k==='die'&&e.u===g.player.id)deaths++}";
if(s.split(a).length!==2)throw Error('锚点变了');
s=s.replace(a,"if(e.k==='dmg'&&e.t===g.player.id)(window.__hit||=[]).push([g.t,g.byId[e.s]?.name||e.n||'?',e.v|0]);if(e.k==='die'&&e.u===g.player.id){deaths++;if(!inDg){const h={};for(const [t,n,v]of window.__hit||[])if(g.t-t<12)h[n]=(h[n]||0)+v;const w=KhPosts.view(chap,CH);console.log('FELL '+JSON.stringify([w.post?.id,w.phase,w.at?.id,g.ql?.id,CH.lv,g.player.hpMax,'pot'+CH.pot,h,g.units.filter(u=>u.team===1&&u.alive&&u.combat).map(u=>u.name)]))}}}");
const b="    if(!(g.tick%6))slowTick();";if(s.split(b).length!==2)throw Error('锚点变了 2');
s=s.replace(b,b+"\n    if(g.ql&&g.player.alive){const w=KhPosts.view(chap,CH).post?.id;if(w){const L=(window.__low||={});L[w]=Math.min(L[w]??1,g.player.hp/g.player.hpMax)}}");
const c='  shut();\n  assert(CH.lv===B.to';if(s.split(c).length!==2)throw Error('锚点变了 3');
s=s.replace(c,"  console.log('LOW '+JSON.stringify(window.__low));\n"+c);
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s.replace('require.main===module','false'),file);
const [html,chap,cls,seed,fac]=process.argv.slice(2);
m.exports.chapter(html,chap,{cls,seed:+seed,fac},{solo:true}).catch(m.exports.fail);
