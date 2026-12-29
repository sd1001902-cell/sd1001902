# 团本地图测试共用底座：进本、换区、逐帧推进、拍图。本机和云端同一份。
import sys,os,asyncio,json,re,time
sys.path.insert(0,os.environ.get('KH_LIB','.'))
from kh import *
LIB=r"""window.__T={clk:0,
 frames(n){if(!__T.clk||__T.clk<performance.now()-1e9)__T.clk=performance.now();for(let i=0;i<n;i++){__T.clk+=33.4;khSuspended=false;LAST=__T.clk-33.4;khPaintAt=-1e9;khPaintNext=0;try{khFrame(__T.clk)}finally{khSuspended=true}}return G&&G.t},
 tick(n,stop){let i=0;for(;i<n&&G&&G.state==='play';i++){NOW+=TICK;tickG(G);try{metaEvents()}catch(e){khFault('meta',e)}if(!G)break;try{drainEvents(G)}catch(e){khFault('fx',e)}G.ev.length=0;if(stop&&stop(G))break}return i},
 put(u,x,y){u.x=u.px=x;u.y=u.py=y;u.mx=u.my=0;u.dash=null;u.chase=null;if(u.pet){u.pet.x=u.pet.px=x;u.pet.y=u.pet.py=y}},
 B(m){return G.bossU.find(b=>b.mob===m)},
 far(x,y){const r=regionAt(G.map,x,y)||G.map.regions[0],D=G.dgId==='tianqing'?1050:1650;let X=x,Y=y;if(r.x1-r.x0>=r.y1-r.y0)X=x-r.x0>D+80?x-D:x+D;else Y=y-r.y0>D+80?y-D:y+D;return [X,Y]},
 party(x,y,solo){const F=solo?__T.far(x,y):0;[G.player,...G.party.filter(u=>u!==G.player)].forEach((u,i)=>__T.put(u,solo&&i?F[0]-20*(i%3):(i?x-60-52*(i%5):x),solo&&i?F[1]+15*(i%4):i?y+(Math.floor(i/5)-.5)*70:y));const r=regionAt(G.map,x,y);if(r&&G.region!==r){G.region=r;G.stage.n=r.n}G.ntRoute=null;try{ntDistrictTick(G,0,true)}catch(e){}},
 cam(){CAM.x=G.player.x;CAM.y=G.player.y-80;try{KH_FAULT.open=false}catch(e){}},
 heal(){for(const u of G.party){u.alive=true;u.hp=u.hpMax;u.cds={};u.stun=0}},
 quiet(){FX.banner=null;PEND=null;PAUSED=false;uiShow('')},
 clear(){for(const e of G.units.slice())if(e.team===1&&e.kind!=='boss'&&e.alive)kill(G,e,G.player);G.ev.length=0;G.calm=9;__T.quiet()},
 upto(reg){for(const b of G.bossU.slice())if(b.alive&&b.arena.reg<reg)kill(G,b,G.player);for(let k=1;k<reg;k++)G.gates[k]=true;G.ev.length=0;__T.quiet()}
};1"""
CN=dict(t_fei='蜚',t_taowu='梼杌',t_tuo='鼍',t_qiongqi='穷奇',t_lei='鸓',t_hundun='浑沌',t_yong='颙',t_taotie='饕餮',tq_xiqu='犀渠',tq_kunpeng='鲲鹏',tq_xiangliu='相柳',tq_chen='三祝',tq_zhurong='祝融',tq_ge='叔戈',tq_chiyou='蚩尤',tq_gonggong='共工',nt_gargoyle='石像鬼',nt_wolf='狼王',nt_count='伯爵',nt_witch='女巫',nt_rider='骑士',nt_siren='女妖',nt_king='伪王',nt_dragon='黑龙')
GEAR={'youdu':'T1','tianqing':'T2','night':'T3'}
async def go(dg,heroic=False,cls='mage',tree=0,gear=None,w=844,h=390,**kw):
    g=await boot(cls,tree,gear or GEAR[dg],w=w,h=h,**kw)
    r=await raid(g,dg,heroic)
    if not r:print('进本没成功',dg,await g.ev("[SCREEN,!!G,G&&G.dgId]"))
    x=await g.ev(LIB)
    if x!=1:print('LIB',x)
    return g
async def fr(g,n=6,ms=30):
    """放开真实时钟推几帧，中间留时间解码图片"""
    r=await g.ev("__T.frames(%d)"%n);await asyncio.sleep(ms/1000);return r
async def at(g,x,y,solo=True,settle=.55,n=20,clear=True):
    if clear:await g.ev(E("__T.clear();return 1"))
    await g.ev(E("__T.party(%f,%f,%s);__T.cam();__T.quiet();__T.frames(4);return 1"%(x,y,'true' if solo else 'false')))
    await asyncio.sleep(settle)
    await g.ev(E("__T.party(%f,%f,%s);__T.cam();__T.quiet();__T.frames(%d);__T.quiet();return 1"%(x,y,'true' if solo else 'false',n)))
    return await g.ev("[G.stage&&G.stage.n,Math.round(G.player.x),Math.round(G.player.y),+VIEW.z.toFixed(3),G.region&&G.region.id]")
