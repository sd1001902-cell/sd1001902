(async()=>{born();const W=SAVE.soc;let r={};
for(let d=0;d<12;d++){for(const h of [12.5,18,19.5,20.5,21.5,22.5,23.5]){const t=new Date(D00);t.setDate(t.getDate()+d);t.setHours(Math.floor(h),h%1*60,0,0);clock.now=t.getTime();if(W.d<socDayN(clock.now))socDays(W,socDayN(clock.now));
 const on=W.P.filter(p=>p.f==='seal'&&p.L>=40&&socOnline(W,p,clock.now));const a=r[h]||(r[h]={n:0,g30:0,g60:0,t:0,he:0,k:0});a.k++;a.n+=on.length;a.g30+=on.filter(p=>!socOnline(W,p,clock.now+25*6e4)).length;a.g60+=on.filter(p=>!socOnline(W,p,clock.now+60*6e4)).length;a.t+=on.filter(p=>socRole5(p)==='tank').length;a.he+=on.filter(p=>socRole5(p)==='heal').length}}
for(const h in r){const a=r[h];out(h+'点 满级在线'+(a.n/a.k).toFixed(1)+' 坦'+(a.t/a.k).toFixed(1)+' 奶'+(a.he/a.k).toFixed(1)+' 25分钟后下线'+(a.g30/a.n*100).toFixed(0)+'% 一小时后'+(a.g60/a.n*100).toFixed(0)+'%')}
})().catch(e=>out(e.stack));
