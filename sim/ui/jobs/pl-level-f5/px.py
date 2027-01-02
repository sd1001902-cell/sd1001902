# 把建议的改法打到一份拷贝上（不动原版），用来验证改法管不管用
import os,sys,re
def patch(src,dst,which):
    s=open(src,encoding='utf8').read()
    def rep(a,b,n=1):
        nonlocal s
        r=re.compile(r'\n\s*'.join(re.escape(x.strip()) for x in a.strip('\n').split('\n')));k=len(r.findall(s));assert k==n,(k,a[:90]);s=r.sub(lambda m:b.strip('\n'),s)
    if 'S' in which:   # 第一章：一轮做完自己回去交；有活干时不守营
        rep("v.phase==='turnin'&&npcNear():!same||v.at.k==='dungeon'||g.autoOpt?.hold)","v.phase==='turnin'&&npcNear():v.phase==='turnin'?npcNear():!same||v.at.k==='dungeon'||g.autoOpt?.hold)")
        rep("o.hold=atCamp&&o.stay;","o.hold=atCamp&&o.stay&&KhPosts.view('south',d.ch).phase!=='work';")
    if 'Q' in which:   # 第二章：岸上的做完也回去交
        rep("if(r.all)g.ql.chase=g.ql.next=!!(g.ql.sub&&g.auto);","if(r.all)g.ql.chase=g.ql.next=!!g.auto;")
        rep("if(v.phase!=='work'||q.ask){if(q.next)lead(v);else q.chase=false;return}","if(v.phase!=='work'||q.ask){if(q.next||g.auto&&v.phase==='turnin')lead(v);else q.chase=false;return}")
    if 'R' in which:   # 第三四章：点开全自动就接着办任务；推完摇杆三秒后接着走。换图、自己上云逛着不拽人
        rep("    let run=false,wait=0,falls=0,mine=0;","    let run=false,wait=0,falls=0,mine=0,held=false,hand=0,autoOn=false,lastG=null;")
        rep("    if(Math.hypot(g.input.mx,g.input.my)>.05)run=false;\n    for(const j of todo(view()))","    if(lastG!==g){lastG=g;autoOn=g.auto;held=false}\n    if(!g.auto)autoOn=held=false;\n    if(Math.hypot(g.input.mx,g.input.my)>.05){held=held||run;run=false;hand=g.t+3}\n    else if(g.auto&&!run&&(!autoOn||held&&g.t>=hand)&&!aloft()&&!Ridge.Flight.active&&!Ridge.QL.locked()){autoOn=true;held=false;const v=view();if(v.phase==='offer'||v.phase==='turnin'||v.phase==='work'&&v.at.k!=='dungeon')go()}\n    for(const j of todo(view()))")
    if 'B' in which:   # 背包：满了先卖一件杂物再收；「换上更好的」连待领取一起看
        rep("  if(best<0||!equip(ch,best))break;\n  count++\n }\n return count\n}","  if(best<0||!equip(ch,best))break;\n  count++\n }\n for(const row of [...(ch.khStash||[])])if(khSingleUp(ch,row.id)){\n  if(ch.bag.length>=khBagCap(ch))sellOneJunk(ch);\n  if(!khStashTake(ch,row))continue;\n  const at=ch.bag.lastIndexOf(row.id);if(khSingleUp(ch,row.id,at)&&equip(ch,at))count++\n }\n return count\n}")
        rep("    if(r.item)khQuestStore(ch,r.item,r.source);\n","    if(r.item){if(ch.bag.length>=khBagCap(ch))sellOneJunk(ch);const put=khQuestStore(ch,r.item,r.source),at=ch.bag.lastIndexOf(r.item);if(put==='bag'&&khSingleUp(ch,r.item,at)&&!khFitProtected(ch,ch.eq[khEquipSlot(ch,ITEM[r.item])])&&equip(ch,at))r.worn=1}\n")
    if 'Z' in which:
        rep("const z = G.zones[i]; z.t -= dt; if (z.t > 0) continue;\n    if (z.kind === 'soak')","const z = G.zones[i]; if (!z) continue; z.t -= dt; if (z.t > 0) continue;\n    if (z.kind === 'soak')")
    if 'L' in which:   # 指路：写了带你过去就真带过去，满级直接回主城
        rep("if(v.phase==='end'&&CH.lv>=book.to)return WorldAtlas.open();","if(v.phase==='end'&&CH.lv>=book.to)return KhPosts.leap(CH);")
        rep("if(v.phase==='end')return WorldAtlas.open();","if(v.phase==='end')return KhPosts.leap(CH);")
        rep("if(view(k,ch).phase==='end')return WorldAtlas.open();","if(view(k,ch).phase==='end')return ch.lv>=LV_CAP?enterCity():WorldAtlas.open();")
        rep("const onward=(chap,ch)=>{const k=chapOf(ch);return ","const onward=(chap,ch)=>{const k=chapOf(ch);if(ch.lv>=LV_CAP)return {...BOOK[k].end,far:1};return ")
    if 'X' in which:   # 章末副本：打两趟交差就够级
        rep("t:'打通星陨遗迹',at:'ruins',lv:9}","t:'打通星陨遗迹',at:'ruins',lv:9,x:9}")
        rep("at:['s09',432,230],lv:28,x:16}","at:['s09',432,230],lv:28,x:90}")
    open(dst,'w',encoding='utf8').write(s)
if __name__=='__main__':patch(*sys.argv[1:4])
