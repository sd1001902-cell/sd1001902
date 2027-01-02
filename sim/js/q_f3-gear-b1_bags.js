// 随机背包：身上穿什么、包里有什么都随机，比改前按钮、改后按钮、不按。ARG={spec,n:[a,b],seeds}
const PT=['hands','feet','shoulder','legs','head','chest'];
{const [c,t]=pick(A.spec),o={seeds:A.seeds||6};
 for(let i=A.n[0];i<A.n[1];i++){const r=mkRng(77000+i*131+t*7+c.length*13);
  const phase=i%4,lo=['T0','T1','T1','T2'][phase],ch0=gearUp(c,t,lo,phase>1?1:0,0);ch0.lv=40;
  // 身上有几格先换成别的：低一阶的套装、散件
  const loose=Object.values(ITEM).filter(x=>!x.setTier&&!x.khOrange&&!x.legend&&!khSealed(x)&&x.q>=2&&x.il>=[38,42,44,48][phase]&&x.il<=[50,54,58,60][phase]&&mayEquip(ch0,x));
  const R=a=>a[Math.floor(r()*a.length)];
  for(const s of PT)if(r()<[.6,.15,.25,.25][phase]){const L=loose.filter(x=>x.slot===s);if(phase===3&&r()<.5)ch0.eq[s]='set1_'+c+'_'+s;else if(L.length)ch0.eq[s]=R(L).id}
  const bag=[];const tier=[[1,1,2],[2,2,3],[2,3,3],[3,3,3]][phase],want=Math.floor(r()*9);
  for(let j=0;j<want;j++){let id='set'+R(tier)+'_'+c+'_'+R(PT);if(r()<.2)id=khHeroItemId(id)||id;bag.push(id)}
  for(let j=0;j<12;j++)bag.push(R(loose).id);
  const mk=()=>{reseed(5000+i);const x=makeChar(c,{tree:t,gear:'T1'});x.eq={...ch0.eq};x.khOrT=ch0.khOrT;x.bag=bag.slice();delete x.khGear;khGearEnsure(x);const q=mkRng(900+i);for(const p of [...x.khGear.bag,...Object.values(x.khGear.eq)])p.roll=[60+Math.floor(q()*41),60+Math.floor(q()*41)];CH=x;return x};
  const d=x=>{CH=x;return dpsOf(c,t,charStats(x),o)},cs=x=>khSuitCounts(x).slice(1).join('/');
  const a=mk(),v0=d(a),c0=cs(a);const b=mk();OLD(b);const v1=d(b);const e=mk();const n=equipBest(e),v2=d(e);
  const again=equipBest(e),lit=e.bag.filter((id,j)=>isUp(e,id,j)).length;
  out(JSON.stringify({k:A.spec,i,phase,c0,c1:cs(b),c2:cs(e),old:cmp(v0,v1),neu:cmp(v0,v2),diff:cmp(v1,v2),again,lit}))}
}
