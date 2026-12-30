// 装备阶梯：每一档换上以后，单体木桩和三目标伤害、生命、治疗各是多少
const A1=JSON.parse(ARG),SP=A1.specs,ST=A1.stages||['绿40','T0','镇石5','镇石10','镇石15','T1','H1','T2','H2','T3','H3','H3橙1','H3橙2','H3橙3','T1橙1','T2散H1套'];
function gearUp(ch,cls,ti,st){
 const base=outfit('T0',cls,ti);const ks=L=>{const eq={...base.eq};for(const s of SLOTS){const b=khSlotBase(s),pool=KS_DG.flatMap(d=>KS_BASE[d]).filter(id=>canUse(cls,ITEM[id])&&khSlotBase(ITEM[id].slot)===b).map(id=>ITEM[ksItemId(id,L)]).sort((x,y)=>itemScore(y,ch)-itemScore(x,ch));let k=0;const other=s.endsWith('2')?eq[b]:null;while(pool[k]&&other&&khSameGear(other,pool[k]))k++;if(pool[k])eq[s]=pool[k].id}return eq};
 const hero=(key)=>{const e={...outfit(key,cls,ti).eq};for(const s of SLOTS)e[s]=khHeroItemId(e[s]);return e};
 if(st==='绿40'){const e={};for(const s of SLOTS)e[s]=greenFor(cls,s,19);return e}
 if(st==='T0')return base.eq;if(st.startsWith('镇石'))return ks(+st.slice(2));
 if(/^T[123]$/.test(st))return outfit(st,cls,ti).eq;if(/^H[123]$/.test(st))return hero('T'+st[1]);
 if(st==='T2散H1套'){const a=outfit('T2',cls,ti).eq,b=hero('T1');for(const s of KH_WEAVE_PARTS)if(s)a[s]=b[s];return a}
 const m=/^([TH])(\d)橙(\d)$/.exec(st);const e=m[1]==='H'?hero('T'+m[2]):outfit('T'+m[2],cls,ti).eq;const a=khOrangeId(cls,ti),b=khOrangeComId(cls);e[ITEM[a].slot]=a;e[ITEM[b].slot]=b;ch.khOrT={[a]:+m[3],[b]:+m[3]};return e}
for(const [cls,ti] of SP){const row={spec:cls+ti,n:TREE[cls][ti].n,role:TREE[cls][ti].role||'dps',st:{}};
 for(const st of ST){const ch=makeChar(cls,{tree:ti,gear:'T0'});delete ch.khOrT;ch.eq=gearUp(ch,cls,ti,st);const ps=charStats(ch);
  let d1=0,d3=0,h1=0;const N=A1.s||4;for(let i=0;i<N;i++){const a=sim(ch,{secs:150,n:1,seed:88001+i*3571,mode:'manual'});if(a.err)throw a.err;d1+=a.M.dps;h1+=a.M.heal/a.M.secs}
  for(let i=0;i<2;i++){const a=sim(ch,{secs:90,n:3,seed:4401+i*3571,mode:'manual'});if(a.err)throw a.err;d3+=a.M.dps}
  row.st[st]=[Math.round(d1/N),Math.round(d3/2),ps.hpMax,ps.il,ps.power,Math.round(h1/N),+ps.healP.toFixed(3),+ps.armor.toFixed(3),+(ps.sec.vers).toFixed(3),+(ps.sec.dodge+ps.sec.parry).toFixed(3),+ps.sec.block.toFixed(3),+ps.crit.toFixed(3),+ps.sec.haste.toFixed(3),+ps.sec.mastery.toFixed(3)]}
 out(JSON.stringify(row))}
