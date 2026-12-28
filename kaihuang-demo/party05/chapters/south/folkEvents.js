// 每处都是路边可玩的东西。没有对话框或任务栏，不会把主线指引顶掉。
// 暂时离开、打架或倒下只中止当前动作。首访纪念随角色存，重复玩不再发钱。
function FolkEvents(d){
  const p=d.p,entries={
    peach:[
      ['petals','桃花入笺',1159,408,'接花瓣','随风走到三朵亮起的桃花上。','接住了三朵花，细枝把它们压进信笺。','trail','#ff9aab'],
      ['skiff','竹叶小舟',760,677,'折一叶舟','指针转到青色弧线时，点一下放船。','小船顺利过了弯，船底的名字没有沾湿。','needle','#71ebda'],
      ['otter','溪边的伙伴',480,645,'摊开手','留在原地等一会儿，别把小家伙吓跑了。','小水獭把最亮的贝壳留给了你。','hold','#ffcd89']
    ],
    bell:[
      ['escapement','校准报时轮',884,502,'拨动齿轮','指针转到金色扇区时，按下止动杆。','齿轮咬合了。集市里传来准点的钟声。','needle','#ffca58'],
      ['mail','屋顶的信使',496,698,'放出信鸽','跟着地上的三封信，替小鸽子认路。','信鸽抖了抖翅膀，飞往松风村。','trail','#b0e3ff'],
      ['sail','西港升帆',986,799,'拉紧帆绳','等风旗朝右时升起船帆。','蓝帆展开了，船员向你挥了挥帽子。','wind','#5ec4ff']
    ],
    sun:[
      ['drum','鼓楼合拍',1060,657,'听鼓点','两圈重合时击鼓。连续合拍两次，唤醒金乌。','鼓点越过城墙，惊起一只金乌。','echo','#ff966c'],
      ['firefly','流萤归巢',1023,384,'引出流萤','踏过三处亮起的光点，领流萤回家。','流萤连成一串，缠在最细的树枝上。','trail','#c2fa78'],
      ['wish','灯下有信',513,811,'点燃天灯','守住灯芯，等它自己浮起来。','天灯飞向东海。愿这封信能送到。','hold','#ffaf56']
    ],
    waste:[
      ['stars','观星台',1218,327,'转动星盘','指针转到蓝色星轨时，扣住罗盘。','星盘停住了。暮色里，只有故乡的方向还留着一点光。','needle','#9cccd5'],
      ['cinder','余烬未熄',575,725,'拾起火石','按亮起的顺序经过三堆余烬。','风把最后一堆火吹得忽明忽暗。远处响起一声马铃，有人找到回营的路了。','trail','#dfa577'],
      ['stoneBeat','石壁回音',373,324,'叩击石壁','等两圈重合，再敲回第二声。','洞里传来第三声回响。石壁上留着半个手印，和你掌心一样大。','echo','#b2bacd']
    ]
  };
  let zone='',days,sites=[],play=null,finish=null,idle=0;
  const near=(a,r)=>a&&dDist(p,a)<=r&&DT.clear(zone,p,a);
  function enter(){
    zone=d.zone;days=d.state.pineDays||(d.state.pineDays={});
    play=finish=null;idle=0;
    const ground=SouthLayouts.get(zone,DT.maps[zone].points);
    // 活动点留在屋檐、树冠外。主角不在场时，远处的实物也不能被遮死。
    const open=q=>!ground.wet(q.x,q.y,3)&&!ground.objects.some(o=>
      Math.abs(o.x-q.x)<o.w*.47+9&&q.y<=o.y+11&&q.y>=o.y-o.h-4);
    const stand=(x,y)=>{
      const a=DT.snap(zone,x,y);
      if(open(a))return a;
      for(let r=4;r<=84;r+=4)for(let j=0;j<16;j++){
        const q={x:Math.round(x+r*Math.cos(j*.393)),y:Math.round(y+r*Math.sin(j*.393))};
        if(DT.free(zone,q.x,q.y)&&open(q)&&DT.clear(zone,a,q))return q
      }
      return a
    };
    sites=(entries[zone]||[]).map(([key,title,x,y,verb,desc,result,kind,col])=>{
      const scale=DT.maps[zone].scale||1;
      const at=stand(Math.round(x*scale),Math.round(y*scale));
      const nodes=[];
      if(kind==='trail'){
        // 以同一套导航找出确实能走到的三个点，之间不隔建筑。每个点入场后固定。
        for(let j=0;j<3;j++){
          const start=nodes[j-1]||at;
          let best=null,value=0;
          for(let a=0;a<60;a++){
            const theta=((j===1?-3:1)+a*.314159)+(key==='petals'?2.5:.8);
            const r=a<20?44:a<40?54:35;
            const q={x:start.x+Math.cos(theta)*r,y:start.y+Math.sin(theta)*r*.82};
            if(!DT.free(zone,q.x,q.y)||!DT.clear(zone,start,q)||!open(q))continue;
            const gap=Math.min(...[at,...nodes].map(n=>dDist(n,q)));
            if(gap>value){value=gap;best=q}
            if(value>42)break
          }
          if(best&&value>25)nodes.push(best)
        }
      }
      return {key,title,at,verb,desc,result,kind,col,nodes}
    })
  }
  function leave(){sites=[];play=finish=days=null;zone=''}
  function win(){
    const site=play.site,first=!days[site.key];
    days[site.key]=1;
    finish={site,start:d.t};play=null;
    if(first)d.ch.gold+=2;
    d.fx(site.at.x,site.at.y-12,first?'金币 +2':site.title,site.col);
    d.toast(site.result);
    d.fresh=0;d.save()
  }
  function prompt(s){return s.key==='stoneBeat'?'叩第二声':s.kind==='echo'?'合拍':s.kind==='wind'?'升起蓝帆':s.key==='skiff'?'放船':s.key==='stars'?'锁定星轨':'压下止动杆'}
  function phase(){return (d.t-play.at)/play.cycle%1}
  function press(s){
    if(!days||d.zone!==zone||d.fight.info().battle||d.fight.info().dead||!near(s.at,24))return;
    if(!play){
      if(finish?.site===s&&d.t-finish.start<4)return;
      d.stop();finish=null;
      play={site:s,origin:{x:p.x,y:p.y},at:d.t,step:0,cycle:s.kind==='echo'?2.4:3.6};
      d.friends?.visit(s.at,6,s.title);
      d.toast(s.desc);d.fresh=0;return
    }
    if(play.site!==s||s.kind==='hold'||s.kind==='trail'||d.t-play.at<.22)return;
    const k=phase(),good=s.kind==='wind'?Math.sin(k*Math.PI*2)<-.18:s.kind==='echo'?Math.abs(k-.65)<.125:Math.abs(k-.5)<.13;
    if(!good){
      if(s.kind==='echo')play.step=0;
      d.toast(s.kind==='wind'?'风向不对，等旗子朝右。':s.kind==='echo'?'两圈还没碰到，再听一遍。':'没对上，再等一圈。');
      return
    }
    if(s.key==='drum'&&!play.step){play.at=d.t;play.step=1;d.fx(s.at.x,s.at.y-20,'再来一拍',s.col);return}
    win()
  }
  function tick(dt){
    if(!days)return;
    if(finish&&d.t-finish.start>9)finish=null;
    if(!play){
      if((idle-=dt)>0)return;
      idle=.3;
      const s=sites.find(a=>!days[a.key]&&!a.seen&&near(a.at,58));
      if(s&&!d.trip&&!d.state.story.muted&&d.t>(d.noticeEnd||0)&&!d.fight.info().battle){
        s.seen=true;d.toast('路边见闻 · '+s.title);d.fresh=0
      }
      return
    }
    const s=play.site,t=d.t-play.at;
    const why=d.fight.info().battle||d.fight.info().dead||d.zone!==zone||t>65;
    if(why||s.kind!=='trail'&&!near(s.at,26)||s.kind==='hold'&&dDist(p,play.origin)>6||dDist(p,s.at)>215){
      if(!why&&s.kind==='hold')d.toast(s.key==='otter'?'小水獭躲起来了。':'风把灯芯吹灭了。');
      play=null;d.fresh=0;return
    }
    if(s.kind==='hold'&&t>2.55)return win();
    if(s.kind==='trail'){
      const dest=s.nodes[play.step];
      if(!dest||near(dest,12)){
        if(!dest||++play.step>=s.nodes.length)return win();
        d.fx(dest.x,dest.y-6,play.step+' / '+s.nodes.length,s.col);
      }
    }
  }
  function action(){
    if(!days||d.fight.info().battle||d.fight.info().dead)return;
    const s=play?.site||sites.find(a=>near(a.at,23));
    if(!s||finish?.site===s&&d.t-finish.start<4)return;
    if(play){
      if(s.kind==='hold')return;
      if(s.kind==='trail'){
        const dest=s.nodes[play.step];
        if(!dest)return;
        return {id:'walk-'+s.key,label:'追上亮光 '+(play.step+1)+'/'+s.nodes.length,act:()=>{if(play?.site===s&&s.nodes[play.step]===dest)d.walk(zone,dest)}}
      }
      if(!near(s.at,23))return
    }
    const pending=play;
    return {id:'folk-'+s.key,label:pending?prompt(s):s.verb,act:()=>{if(pending===play)press(s)}}
  }
  function tap(x,y){
    if(!days||d.fight.info().battle||d.fight.info().dead)return false;
    const point={x,y};
    if(play?.site.kind==='trail'){
      const dest=play.site.nodes[play.step];
      if(dest&&dDist(dest,point)<18){d.walk(zone,dest);return true}
    }
    const s=sites.find(a=>Math.abs(x-a.at.x)<14&&y>a.at.y-28&&y<a.at.y+7);
    if(!s||play&&s!==play.site)return false;
    if(near(s.at,24))press(s);else d.walk(zone,s.at);
    return true
  }
  function draw(c){
    if(!days||d.zone!==zone)return;
    const t=d.t,soft=d.weak,f=d.fight.info();
    if(f.battle)return;
    const ink='#4d3027',gold='#fada87',milk='#fff9d8',tau=Math.PI*2;
    const oval=(x,y,w,h,fill,line='',l=1)=>{
      c.beginPath();c.ellipse(x,y,w,h,0,0,tau);
      if(fill){c.fillStyle=fill;c.fill()}
      if(line){c.strokeStyle=line;c.lineWidth=l;c.stroke()}
    };
    function shape(data,fill,line='',l=1){
      c.beginPath();c.moveTo(data[0],data[1]);
      for(let i=2;i<data.length;i+=2)c.lineTo(data[i],data[i+1]);
      if(fill){c.closePath();c.fillStyle=fill;c.fill()}
      if(line){c.strokeStyle=line;c.lineWidth=l;c.stroke()}
    }
    const line=(x,y,b,v,color,l)=>shape([x,y,b,v],null,color,l);
    function label(str,x,y,col=milk){
      if(d.label)d.label(c,str,x,y,7.6,col)
    }
    function star(x,y,r,col){
      c.save();c.translate(x,y);c.scale(r,r);
      shape([0,-1,.25,-.29,.84,0,.25,.22,0,1,-.25,.22,-.84,0,-.25,-.29],col,'#4f3e52',.1);
      c.restore()
    }
    function lantern(x,y,w,col){
      oval(x,y,w+4,w+5,col+'30');
      oval(x,y,w,w*1.22,col,ink,.7);
      oval(x,y,w*.5,w*1.05,'#ffdf97');
      line(x-w*.67,y-w,x+w*.67,y-w,ink,1);line(x-w*.67,y+w,x+w*.67,y+w,ink,1);
      line(x,y+w,x,y+w+3,gold,.95)
    }
    function flower(x,y,w){
      for(let j=0;j<5;j++)oval(x+w*.56*Math.cos(j*1.257),y+w*.56*Math.sin(j*1.257),w*.48,w*.5,'#ffb1c4','#ab4d6a',.48);
      oval(x,y,w*.42,w*.42,gold,'#99572b',.5)
    }
    function mail(x,y,w){
      shape([x-w,y-w*.6,x+w,y-w*.6,x+w,y+w*.6,x-w,y+w*.6],milk,ink,.8);
      shape([x-w,y-w*.6,x,y+w*.17,x+w,y-w*.6],null,ink,.6);oval(x,y,1.5,1.5,'#b64d39')
    }
    function mote(s,x,y){
      if(s.key==='mail')mail(x,y,6);
      else if(s.key==='petals')flower(x,y,5.2);
      else if(s.key==='cinder'){
        // 风吹向东，灰堆里仅留一小缕余火。弱设备省掉飞灰。
        const drift=soft?1:1+Math.sin(t*8+x)*1.6;
        oval(x,y,9.5,3.9,'#41393c','#90817b',.75);
        line(x-5,y-2,x+6,y+1,'#231f23',2.55);
        line(x-4,y+2,x+4,y-3,'#572c22',2.2);
        line(x-4,y+2,x+2,y-1,'#d9834f',.8);
        shape([x-3,y-1,x-2,y-7,x,y-5,x+3+drift,y-10,x+3,y-4,x+2,y-1],'#de8651',ink,.5);
        oval(x+.54,y-3,1.51,2.56,'#f8c680');
        if(!soft)for(let i=0;i<3;i++){
          const f=(t*.65+i/3)%1;
          oval(x+1+f*9+drift,y-6-10*f,.77-.55*f,.64-.52*f,'#efb581')
        }
      }else{oval(x,y,8,6,'#fff98a35');star(x,y,4.7,s.col)}
    }
    function dial(x,y,s){
      const k=phase(),ang=k*tau+Math.PI*.5,inside=Math.abs(k-.5)<.13;
      oval(x,y,15,15,'#1b2535e8',ink,2);oval(x,y,14.4,14.4,'',gold,.85);
      c.beginPath();c.arc(x,y,11.5,-.38*tau,-.12*tau);c.strokeStyle=s.col;c.lineWidth=3.7;c.stroke();
      for(let j=0;j<12;j++)line(x+8*Math.sin(j*tau/12),y+8*Math.cos(j*tau/12),x+10*Math.sin(j*tau/12),y+10*Math.cos(j*tau/12),'#fae7a1',.71);
      line(x,y,x+13*Math.cos(ang),y+13*Math.sin(ang),inside?'#ffff9b':milk,1.75);
      oval(x,y,2,2,gold,ink,.83);if(inside)label(prompt(s),x,y-21,gold)
    }
    function bird(x,y,col,v){
      const h=Math.sin(v)*5;
      shape([x-10,y-4+h,x-4,y-3+h*.45,x,y,x+4,y-4+h*.45,x+10,y-5+h],null,ink,2.4);
      shape([x-10,y-4+h,x-4,y-3+h*.45,x,y,x+4,y-4+h*.45,x+10,y-5+h],null,col,1.4)
    }
    for(const s of sites){
      if(Math.abs(p.x-s.at.x)>410||Math.abs(p.y-s.at.y)>255)continue;
      const {x,y}=s.at,active=play?.site===s,born=finish?.site===s?t-finish.start:-1;
      const col=s.col,bob=soft?0:Math.sin(t*3+x)*1.3;
      c.save();c.lineCap='round';c.lineJoin='round';
      oval(x,y,9,3.3,'#211b195a');oval(x,y,12,5.5,col+'22',active?milk:col,.8);
      if(s.kind==='trail'){
        mote(s,x,s.key==='cinder'?y:y-5+bob);
        if(active)for(const [j,node] of s.nodes.entries()){
          if(j<play.step)continue;
          const hot=j===play.step;
          oval(node.x,node.y,hot?13:7,hot?6:3,col+'32',hot?milk:col,.9);
          if(hot){mote(s,node.x,node.y-8+bob);star(node.x,node.y-18+bob,3.5,milk)}
        }
      }else if(s.kind==='echo'){
        if(s.key==='stoneBeat'){
          // 风蚀的石磬上留着一道缺口，与扶桑营的皮鼓分别绘制。
          shape([x-10,y,x-8,y-12,x-2,y-17,x+5,y-16,x+8,y-5,x+10,y-1,x+3,y+1],'#65646b','#32323b',1);
          shape([x-8,y-12,x-2,y-17,x+5,y-16,x+2,y-14,x-5,y-11],'#ada799');
          shape([x+2,y-14,x+5,y-16,x+8,y-5,x+10,y-1,x+3,y+1],'#414455');
          shape([x-2,y-16,x-1,y-12,x-3,y-10,x-2,y-5],null,'#292e38',.9);
          oval(x-.5,y-8,4.3,3.9,'',col,.65);oval(x-.5,y-8,1,1,milk);
          line(x+3,y-1,x+10,y-8,'#967556',1.7);
          oval(x+10,y-8,2,2,'#b5ad9e','#34363d',.6)
        }else{
          for(const a of [-5,5])line(x+a,y,x+a*1.35,y-8,ink,2);
          oval(x,y-6,8,5,'#da4526',ink,.95);
          oval(x,y-9,8,4.7,'#f7d391',ink,.85);
          for(const a of [-3,0,3])oval(x+a,y-5,1,1,ink)
        }
        if(active){
          const k=phase(),u=20*(1-k)+8;
          oval(x,y,15,7,'',gold,1.9);
          oval(x,y,u,u*.48,'',col,1.3);
          if(Math.abs(k-.65)<.125)label(prompt(s)+'！',x,y-43,gold)
        }
      }else if(s.kind==='wind'){
        const dir=active?Math.sin(phase()*tau)<-.18?1:-1:1;
        line(x,y,x,y-28,ink,2.2);line(x-.5,y,x-.5,y-28,gold,.75);
        shape([x,y-27,x+dir*16,y-24+bob,x+dir*10,y-22+bob,x+dir*15,y-18+bob,x,y-20],col,ink,.65);
        if(active&&dir>0)label('升帆！',x,y-40,gold)
      }else if(s.key==='otter'){
        const q=active?Math.min(1,(t-play.at)/2.55):0,X=x+13-6*q;
        oval(X,y-5,7,5,'#9e673d',ink,.9);oval(X,y-2,3,3,'#f8d6a2');
        for(const a of [-1,1]){
          oval(X+a*5,y-13,2.7,2.7,'#8c5633',ink,.8);
        }
        oval(X,y-10,7,6,'#bd834c',ink,.85);oval(X,y-8,5,3,'#ffe4b9');
        for(const a of [-1,1])oval(X+a*3,y-11,.8,1,ink);
        oval(X,y-9,1.2,.85,ink);
        if(q>.5||days[s.key])star(X-6,y-4,3,milk)
      }else if(s.key==='wish')lantern(x,y-9,6,col);
      else if(s.key==='skiff'){
        shape([x-10,y-5,x+10,y-5,x+5,y,x-5,y],'#80ca87',ink,.75);
        shape([x-4,y-5,x+2,y-13,x+5,y-5],'#e6ffb4',ink,.78)
      }else if(s.key==='stars'){
        // 碎星盘以青铜架固定在碎石盘座上，星环只有玩家转动时才旋转。
        const r=active?phase()*tau:0;
        oval(x,y-1,9,3,'#514c4d','#292830',.72);oval(x,y-2,7.7,2.1,'#ab9770');
        line(x,y-2,x,y-12,'#473834',2.4);
        oval(x,y-12,9,9,'#2e414ec7','#b39a6d',1.35);
        c.save();c.translate(x,y-12);c.rotate(-.64+r);
        oval(0,0,12,4.4,'','#c2b28d',1.16);
        oval(6,-3.8,1.17,1.17,milk);c.restore();
        star(x,y-12,4.9,col)
      }else{
        oval(x,y-7,8.8,8.8,'#43506a',ink,1.4);oval(x,y-7,7,7,'',gold,1.2);
        star(x,y-7,5.5,col)
      }
      if(active){
        if(s.kind==='needle')dial(x,y-48,s);
        if(s.kind==='hold'){
          const r=Math.min(1,(t-play.at)/2.55);
          oval(x,y,14,6.5,'','#292418',2.3);
          c.beginPath();c.ellipse(x,y,14,6.5,0,-Math.PI*.5,-Math.PI*.5+tau*r);c.strokeStyle=col;c.lineWidth=1.6;c.stroke()
        }
      }else if(born<0&&dDist(p,s.at)>17&&dDist(p,s.at)<92){
        if(dDist(p,s.at)<62)label(s.title,x,y-31+bob,col);
        else star(x,y-28+bob,3.3,milk)
      }
      if(born>=0){
        const v=born;
        if(s.key==='skiff'){
          const X=684+v*2,Y=684+v*12;
          oval(X,Y,10,3,'#fff7');shape([X-8,Y-4,X+8,Y-4,X+4,Y,X-4,Y],'#a4ed92',ink,.6);
          shape([X-3,Y-4,X+1,Y-10,X+5,Y-4],milk,ink,.6)
        }else if(s.key==='mail'||s.key==='drum'){
          bird(x-v*25,y-24-v*19,s.key==='mail'?milk:gold,t*12)
        }else if(s.key==='sail'){
          const X=913-v*14,Y=924+Math.sin(t*2);
          oval(X,Y,24,3,'#edfbff75');
          shape([X-22,Y-6,X+20,Y-6,X+14,Y+1,X-14,Y+1],'#7e452e',ink,.85);
          line(X,Y-4,X,Y-38,ink,1.3);
          shape([X-2,Y-36,X-2,Y-8,X-19,Y-8,X-13,Y-24],'#3888c3',gold,.85)
        }else if(s.key==='wish'){
          lantern(x+Math.sin(v)*13,y-12-v*15,5.4,col)
        }else if(!soft){
          c.globalAlpha*=Math.max(0,1-v*.24);
          for(let j=0;j<8;j++)star(x+Math.sin(.786*j)*v*17,y-12+Math.cos(.786*j)*v*9-11*v,2.2,col)
        }
      }
      c.restore()
    }
  }
  return {enter,leave,tick,draw,tap,action,kill(){},places:()=>sites.map(({key,title,at,desc,result})=>({key,title,at,desc:days[key]?result:desc}))}
}
