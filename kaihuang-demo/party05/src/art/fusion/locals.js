// 两阵营各四个营地。相同职业用同一套骨架，辖区配色与职务标记跟随 NPC 身份。
// 索引按陨星荒原、青岚泽、幽都山、涿鹿之野排列。任务页、对话、地图均传入原来的 NPC 编号。
const camps={
  seal:{
    cap:  ['#577596','#7a534c','#48795c','#674776'],
    shop: ['#8d5767','#569887','#915f4a','#8583aa'],
    scout:['#597341','#41716a','#677390','#896036']
  },
  star:{
    cap:  ['#99433a','#277981','#52638a','#744044'],
    shop: ['#4b8581','#5383a8','#965979','#619374'],
    scout:['#99613b','#4c734e','#4e6387','#a24e32']
  }
};
function local(look,fac,id){
  const job=id.replace(/\d+$/,''),zone=Number(id.slice(job.length))||1;
  const cloth=camps[fac]?.[job]?.[zone-1];
  if(!cloth)return look;
  const edge=['#e3b665','#9be3ba','#cee8ff','#ffbf73'][zone-1];
  // 只替换刚构造的外观副本，绝不改职业共用的调色板。
  look.O={...look.O,c1:cloth,c2:['#302d40','#18363b','#252841','#42252c'][zone-1],c3:edge};
  look.local={job,zone,cloth,edge};
  return look
}
function insignia(A,gem){
  const {job,zone,edge,cloth}=A.look.local;
  const {P,L,E,X,G}=A,ink='#29202f';
  // 老乔、奥尔文和霍骁在去掉衣甲的头像里也能认出。
  if(job==='cap'&&zone===3&&!A.east){
    P('M-22 23L-9 30L-8 26L6 35L18 33L30 26L29 32L42 22L37 37L18 50L6 48L-14 37Z',
      G(-6,24,11,49,'#d38853','#8b4932','#4d2530'),ink,1.6);
    L('M-7 33L-1 40M4 37L7 43M22 40L26 36','#f9bd79',1.5);
  }
  if(job==='cap'&&zone===4&&A.east||job==='scout'&&zone===1&&!A.east){
    P('M16 23Q9 20 3 24L-8 30L0 31L15 26L27 29L38 26Q31 27 23 23Z',
      A.east?'#382234':'#783c2b',ink,1.1);
    L('M-19 14L-12 18M-18 18L-13 21M36 15L41 12','#a75a49',1.4);
  }
  if(job==='shop'&&zone===4){
    X(-13,-43,.09,()=>{
      E(0,0,11,11,'#f7e7c8',ink,1.8);
      L('M0 -6V6M-6 0H6','#a64b40',3.6)
    })
  }
  X(-34,-23,-.12,()=>{
    if(job==='cap'){
      // 领队的短翎，避开中原发髻。
      P('M-2 8Q-22 -8 -18 -38L-7 -27L-8 -36Q11 -20 5 2Z',G(0,-34,0,1,edge,cloth,'#34283d'),ink,2);
      L('M-15 -31L1 4M-9 -14L-5 -13L-5 -20',edge,1.6);
      if(zone>=3)L('M-16 39L-10 49M-17 45L-9 42','#9a4537',1.5);
    }else if(job==='shop'){
      // 商贩的绒花、药师的穗结。
      for(let i=0;i<5;i++)X(0,0,i*2*Math.PI/5,()=>E(0,-9,5,8,edge,ink,1.3));
      L('M-6 5L-11 25L-14 21L-18 29M-2 6L0 22',edge,2.1)
    }else{
      // 向导用两道钉扣固定头带。
      P('M-11 -3L10 -9L19 -3L11 5L-6 12Z',cloth,ink,2.4);
      E(9,-2,3.4,3.4,edge,ink,1.5)
    }
    gem(0,1,zone===4?10:8,cloth)
  })
}
