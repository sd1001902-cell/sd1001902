# 兑换码：全部用现场随机造的假码（把内存里的摘要换掉），走真的输入框和按钮。真码不碰、不打印
from fk import *
S=[]
KEYS=r"""(()=>{globalThis.__G={金币:KH_GOLD_GIFT,团本重置:KH_RAID_GIFT,团本重置五次:KH_RAID_GIFT2,鲲鹏:KH_STABLE_GIFTS.kunpeng,巨鲲:KH_STABLE_GIFTS.jukun,法师橙武:KH_LEGEND_GIFT,王庭套装:KH_SUIT_GIFT,火法橙装:KH_FIRE_GIFT,冰法橙装:KH_ICE_GIFT,雷法橙装:KH_THUNDER_GIFT,中配战士:KH_MID_WARRIOR_GIFT,中配猎人:KH_HUNTER_GIFT,低配猎人:KH_LOW_HUNTER_GIFT,中配骑士:KH_PALADIN_GIFT,低配骑士:KH_LOW_PALADIN_GIFT,低配刺客:KH_ROGUE_GIFT,双橙战士:KH_RAID_WARRIOR_GIFT,双橙刺客:KH_RAID_ROGUE_GIFT,双橙牧师:KH_RAID_PRIEST_GIFT};return Object.keys(__G)})()"""
MK=r"""(async()=>{globalThis.__C={};const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';for(const k in __G){const code=__G[k].prefix+Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>A[b&31]).join('');__G[k].digest=kh64(new Uint8Array(await crypto.subtle.digest('SHA-256',khBytes(code))));__C[k]=code}
 const kp=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);const j=await crypto.subtle.exportKey('jwk',kp.publicKey);Object.assign(KH_WARRIOR_VOUCHER.publicKey,{kty:j.kty,crv:j.crv,x:j.x,y:j.y});
 globalThis.__sign=async(p,s)=>p+kh64(new Uint8Array(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},kp.privateKey,khBytes(s))));return 1})()"""
async def dlg(g):      # 走玩家的路：主城 → 设置 → 兑换码
    if not await g.ev("SCREEN==='play'&&!!G&&khTownField(G)"):
        await g.ev(E("G=null;enterCity();return 1"));await wait(g,"SCREEN==='play'&&!!G&&khTownField(G)?1:0",25);await asyncio.sleep(.6)
    await g.ev(E("openMenu('set');return 1"));await asyncio.sleep(.35);r=await g.click('#khGiftMenu',.7);return r or ('' if await g.ev("!!$('#khGiftCode')?.isConnected") else '没打开输入框')
async def use(g,code_js,shot=None,confirm=None):
    r=await dlg(g)
    if r:return '★'+r
    await g.pg.evaluate("v=>{document.querySelector('#khGiftCode').value=v}",await g.eva(code_js));await g.pg.evaluate("document.querySelector('#pbtns').children[0].click()");await asyncio.sleep(1.1)
    t=await g.text('#ptitle');b=(await g.text('#pbody') or '').strip();
    if t=='重置团本进度':
        tip=await g.text('#khResetNote');opts=await g.pg.evaluate("[...document.querySelectorAll('#khResetScope option')].map(o=>o.textContent)")
        if shot:S.append(await g.shot(shot+'-选'))
        if confirm is None:return '到确认页 '+str(opts)+' 说明：'+tip
        await g.pg.evaluate("v=>{const s=document.querySelector('#khResetScope');s.selectedIndex=v}",confirm);await g.pg.evaluate("document.querySelector('#pbtns').children[0].click()");await asyncio.sleep(.8);t=await g.text('#ptitle');b=(await g.text('#pbody') or '').strip();b='（确认页说明：'+tip+'）'+b
    if shot:S.append(await g.shot(shot))
    n=await g.text('#khGiftNote');return ('✓' if t=='兑换成功' else '✗')+(b if t=='兑换成功' or not n else n)[:260]
async def main():
    P=sys.argv[1];g=await sboot(cls='mage',tree=0,gear='T1',sex='female',cloud=Cloud(),name='法师甲');
    try:
        ks=await g.ev(KEYS);await g.eva(MK)
        chk="(()=>{try{khCheckImport(JSON.parse(localStorage.getItem(SAVE_KEY)));return '存档自检过'}catch(e){return '★自检不过 '+e.message}})()"
        if P=='all':
            await g.ev(E("const wk=weekKey(Date.now());CH.raid={wk,done:raidBosses('youdu').slice(0,3)};CH.khHeroWeek={wk,done:raidBosses('youdu').slice(0,2)};saveGame();return 1"))
            for k in ks:
                a0=await g.ev("[CH.gold,CH.bag.length,(CH.khStash||[]).length,SAVE.chars.length,Object.keys(CH.mounts||{}).length]")
                r=await use(g,"__C[%s]"%J(k),'g-'+k if k in('金币','团本重置五次','双橙牧师','中配战士','火法橙装','法师橙武') else None,confirm=(1 if k=='团本重置' else 1) if '重置' in k else None)
                await g.ev(E("if(SCREEN==='pop'){}return 1"));a1=await g.ev("CH?[CH.gold,CH.bag.length,(CH.khStash||[]).length,SAVE.chars.length,Object.keys(CH.mounts||{}).length]:null")
                r2=await use(g,"__C[%s]"%J(k),confirm=0 if '重置' in k else None);print('■',k,'第一次',r,'\n    [金币,背包,待领取,角色数,坐骑]',a0,'→',a1,'｜再领',r2,'｜',await g.ev(chk))
            for i in range(5):
                await g.ev(E("CH.raid={wk:weekKey(Date.now()),done:raidBosses('youdu').slice(0,3)};saveGame();return 1"));print('  五次码第',i+2,'下',await use(g,"__C['团本重置五次']",confirm=0))
            print('共',await g.ev('SAVE.chars.map(c=>c.name+c.cls+c.lv)'),await g.ev('khFreeCharSlots(SAVE.chars)'),'空位')
            print('签名码：时装',await use(g,"__sign('TY1-','kh05/peach-moon/v1/'+CH.id)",'g-时装'),'｜再领',await use(g,"__sign('TY1-','kh05/peach-moon/v1/'+CH.id)"),'｜给别人的码',await use(g,"__sign('TY1-','kh05/peach-moon/v1/xx')"))
        if P=='edge':
            print('战士签名码',await use(g,"__sign('ZS1-','kh05/warrior-card/v1/'+CH.name)",'g-战士'),'｜再领',await use(g,"__sign('ZS1-','kh05/warrior-card/v1/'+CH.name)"),'｜改小写',await use(g,"__sign('ZS1-','kh05/warrior-card/v1/'+CH.name).then(x=>x.toLowerCase())"))
            for n,js in [('空',"''"),('空格',"'   '"),('乱码',"'abc123'"),('前缀对后面错',"__G.金币.prefix+'A'.repeat(16)"),('少一位',"__C.金币.slice(0,-1)"),('多一位',"__C.金币+'A'"),('网页代码',"'<img src=x onerror=window.__xss=1>'"),('表情',"'😀'.repeat(20)"),('超长',"'A'.repeat(5000)"),('没有前缀的坐骑类',"'ZZ'+'A'.repeat(16)")]:print('  输入',n,'→',await use(g,js))
            for n,js in [('小写加空格加横线',"__C.金币.toLowerCase().replace(/(.{4})/g,'$1 - ')"),]:print('  真码写成',n,'→',await use(g,js))
            print('  全角字母数字',await use(g,"[...__C.鲲鹏].map(c=>String.fromCharCode(c.charCodeAt(0)+65248)).join('')"))
            print('被塞的代码执行了吗',await g.pg.evaluate("!!window.__xss"))
            # 连点两下
            await dlg(g);await g.pg.evaluate("v=>{document.querySelector('#khGiftCode').value=v;const b=document.querySelector('#pbtns').children[0];b.click();b.click();b.click()}",await g.ev("__C.王庭套装"));await asyncio.sleep(1.5);print('连点三下领套装 背包+待领取里 T3 件数',await g.ev("CH.bag.concat((CH.khStash||[]).map(r=>r.id)).filter(i=>/^set3_/.test(i)).length"),await g.text('#pbody'))
            # 满包
            await g.ev(E("while(CH.bag.length<khBagCap(CH))CH.bag.push('w_leather_feet');saveGame();return CH.bag.length"));print('  满包领火法橙装',await use(g,"__C.火法橙装"),'待领取',await g.ev("(CH.khStash||[]).length"))
            # 领到一半切走
            await dlg(g);await g.pg.evaluate("v=>{document.querySelector('#khGiftCode').value=v;document.querySelector('#pbtns').children[0].click()}",await g.ev("__C.雷法橙装"));await g.ev(E("openMenu('bag');return 1"));await asyncio.sleep(1);print('  点了兑换马上翻走 拿到没有',await g.ev("hasItem(CH,khOrangeId('mage',2))||(CH.khStash||[]).some(r=>r.id===khOrangeId('mage',2))"),'再领一次',await use(g,"__C.雷法橙装"))
            # 存不下
            await dlg(g);n=await g.ev(E("const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===SAVE_KEY||k===KH_GUARD_KEY)throw new DOMException('x','QuotaExceededError');return o.call(this,k,v)};window.__rs=()=>{Storage.prototype.setItem=o};return CH.gold"))
            await g.pg.evaluate("v=>{document.querySelector('#khGiftCode').value=v;document.querySelector('#pbtns').children[0].click()}",await g.ev("__C.金币"));await asyncio.sleep(1);print('  存不下时领金币',await g.text('#khGiftNote'),'金币变了吗',await g.ev('CH.gold')-n);S.append(await g.shot('g-存不下'));await g.pg.evaluate("__rs()");await g.ev(E("saveGame();return 1"));print('  腾出空间后再领',await use(g,"__C.金币"))
            # 栏满
            await g.ev(E("while(khFreeCharSlots(SAVE.chars)>0){const c=newChar('seal','human','rogue','满'+SAVE.chars.length);c.sex='male';SAVE.chars.push(c)}saveGame();return 1"));print('  栏满领角色',await use(g,"__C.低配刺客"))
            # 删掉领过的角色再领
            await g.ev(E("SAVE.chars.length=1;SAVE.cur=0;saveGame();return 1"));print('  先领',await use(g,"__C.低配骑士"));await g.ev(E("delChar(1);pickChar(0);return 1"));print('  删掉后再领',await use(g,"__C.低配骑士"))
        print('报错',g.errors[:5],'内部记录',await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])"))
    finally:await bye(g)
    if S:sheet(S,'gift-'+P,3,620,q=78)
    for p in S:
        try:os.remove(p)
        except OSError:pass
asyncio.run(main())
