'use strict';
// Node.js 22+。用法：node save-test.cjs index.html [旧版/index.html]
// 只运行本地可信的游戏文件。内存模拟两个设备，既不读玩家存档也不连接中转服务。
const { readFileSync } = require('node:fs');
const { Script } = require('node:vm');
const assert = require('node:assert/strict');
const [current = 'index.html', previous = current] = process.argv.slice(2);
const key = 'kh_party05_save_v2', guard = key + '_guard23', prior = key + '_previous';

function compile(file,giftDigest,kunDigest) {
  const html = readFileSync(file, 'utf8');
  let js = html.match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
  assert.ok(js, '未找到 05 版内联程序');
  if(giftDigest)js=js.replace(/const KH_KUNPENG_DIGEST='[^']+';/,"const KH_KUNPENG_DIGEST='"+giftDigest+"';");
  if(kunDigest)js=js.replace(/const KH_JUKUN_DIGEST='[^']+';/,"const KH_JUKUN_DIGEST='"+kunDigest+"';");
  // 只在内存里给原闭包加测试入口，保留初始化顺序和真实的存读档、校验、加密函数。
  return new Script(js.replace('/* party05-end */', `
    globalThis.api = {
      giant:(...args)=>khRedeemMount('jukun',...args),
      trade:(s=SAVE,c=CH)=>khTradeKun(s,c),check:s=>khCheckImport(s),
      wish:()=>khLetterWish(Date.now()),
      pickChar, gift:(...args)=>khRedeemKunpeng(...args),
      addSlot:(cls,name)=>addChar(newChar('seal','human',cls,name)),delChar,
      max:CHAR_MAX,
      legacyNine(){
        for(const [make,flag] of [[khRoguePreset,'khRogueGift'],[khLowPaladinPreset,'khLowPaladinGift'],[khMidWarriorPreset,'khMidWarriorGift']]){
          const ch=make('seal');
          // 有上一版入口时走原版追加逻辑。单独测试当前构建时，在内存中还原同结构的旧档。
          if(CHAR_MAX===6)khAppendTrial(ch,flag);
          else { SAVE.chars.push(ch);SAVE[flag]=1 }
        }
        pickChar(8);return saveGame()
      },
      owns:id=>khMountOwned(CH,id),choose:id=>khMountChoose(CH,id),ride:()=>khRideOf(CH),
      saveGame, loadGame, khReadDisk, khPackSave, khUnpackSave, khInstallSave,
      khKeys, khNewCode, khNormCode, khPrintCode, khSealSave, khOpenBox,
      get save(){ return SAVE },
      get hero(){ return CH },
      seed(){
        const nick=()=>'QA'+(SAVE.chars.length+1);
        addChar(newChar('seal','human','warrior',nick()));
        const c = newChar('star','zhong','mage',nick());
        addChar(c);
        c.lv = LV_CAP;
        c.gold = 721;
        c.khSaddle = Object.keys(KH_MOUNTS)[0];
        c.mounts = { [c.khSaddle]:true };
        if (!talAdd(c, TREE[c.cls][0].t[0].id)) throw Error('天赋初始化失败');
        raidMark(c, raidBosses('night')[0]);
        guildNew(c, '测试公会', 0, 0);
        return saveGame();
      }
    };
  `), { filename:file });
}

function disk() {
  const data = new Map();
  return {
    data,
    getItem(k){ return data.get(k) ?? null },
    setItem(k,v){
      if (this.fail === k) throw Error('模拟存储空间不足');
      data.set(k,v);
    },
    removeItem(k){ data.delete(k) }
  };
}

function openPage(script, localStorage, gzip = true) {
  const env = {
    localStorage, crypto, TextEncoder, TextDecoder, atob, btoa, Blob,
    ...(gzip ? {CompressionStream, DecompressionStream} : {}),
    window:{addEventListener(){}}, document:{head:{insertAdjacentHTML(){}}}, setInterval(){}
  };
  // 不触发浏览器 load，不启动游戏循环。
  script.runInNewContext(env, {timeout:5000});
  env.api.loadGame();
  return env.api;
}

const clone = value => JSON.parse(JSON.stringify(value));
function progress(save) {
  const { chars, cur } = clone(save);
  return {cur, chars:chars.map(({id,name,lv,cls,gold,eq,bag,tal,bar,khSaddle,mounts,raid,guild}) =>
    ({id,name,lv,cls,gold,eq,bag,tal,bar,khSaddle,mounts,raid,guild}))};
}

// 使用内存中随机生成的测试码替换摘要，不读取或输出实际礼码。
async function giftTest(file){
  const {randomBytes,createHash}=require('node:crypto');
  const code='KP'+Array.from(randomBytes(16),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('');
  const digest=createHash('sha256').update(code).digest('base64url');
  const script=compile(file,digest), data=disk(), api=openPage(script,data);
  assert.ok(api.seed());
  const redeem=(value=code,ok=()=>true)=>api.gift(value,ok);
  const raw=data.getItem(key);
  assert.match(await redeem('KH05'),/不正确/);
  assert.match(await redeem(code.slice(0,-1)+(code.endsWith('Z')?'A':'Z')),/不正确/);
  assert.match(await redeem(code,()=>false),/重新打开/);
  const pending=redeem();
  api.pickChar(0);
  assert.match(await pending,/重新打开/);
  api.pickChar(1);
  const initial=JSON.stringify(api.save);
  data.fail=key;
  assert.match(await redeem(),/未能保存/);
  assert.equal(JSON.stringify(api.save),initial);
  assert.equal(data.getItem(key),raw);
  data.fail=null;
  const ch=api.hero;
  ch.mounts.kunpeng={source:'副本'};
  assert.match(await redeem(),/已有鲲鹏/);
  assert.ok(!api.save.khKunpengGift);
  delete ch.mounts.kunpeng;
  const twice=await Promise.all([redeem('  kp-'+code.slice(2).toLowerCase()+'  '),redeem()]);
  assert.equal(twice.filter(v=>!v).length,1);
  assert.ok(twice.some(v=>v.includes('已领取')));
  assert.equal(api.save.khKunpengGift,1);
  assert.equal(ch.khSaddle,'kunpeng');
  assert.equal(ch.khMounted,1);
  assert.equal(ch.mounts.kunpeng.source,'驿站赠礼');
  assert.equal(ch.khFinds.kunpeng.source,'驿站赠礼');
  assert.equal(ch.gold,721);
  assert.ok(api.owns('horse'));
  assert.ok(!data.getItem(key).includes(code));
  const restored=await api.khUnpackSave(await api.khPackSave(api.save));
  assert.equal(restored.khKunpengGift,1);
  assert.equal(restored.chars[restored.cur].khSaddle,'kunpeng');
  const other=openPage(script,data);
  other.pickChar(0);
  assert.match(await other.gift(code,()=>true),/已领取/);
  assert.ok(other.owns('kunpeng')&&other.owns('horse'),'切换阵营后仍共享赠礼与旧坐骑');
  assert.equal(other.ride(),'','领取者的骑乘状态不影响其他角色');
  assert.ok(other.choose('horse')&&other.saveGame());
  const checked=openPage(script,data);
  assert.equal(checked.ride(),'horse');
  checked.pickChar(1);assert.equal(checked.ride(),'kunpeng');
  console.log('通过 · 鲲鹏赠礼、重入、切角、写入失败回滚与备份恢复');
}

// 与鲲鹏分别授权。在内存替换两种摘要，验证同存档两角色与本机保存失败。
async function kunTest(file){
  const {randomBytes,createHash}=require('node:crypto');
  const nonce=Array.from(randomBytes(16),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('');
  const digest=prefix=>createHash('sha256').update(prefix+nonce).digest('base64url');
  const script=compile(file,digest('KP'),digest('JK')), data=disk(), api=openPage(script,data);
  assert.ok(api.seed());
  const code='JK'+nonce, active=()=>true, grant=()=>api.giant(code,active);
  assert.match(await api.giant('KP'+nonce,active),/不正确/);
  assert.match(await api.gift(code,active),/不正确/);
  assert.match(await api.giant(code,()=>false),/重新打开/);
  const pending=grant();api.pickChar(0);
  assert.match(await pending,/重新打开/);
  api.pickChar(1);
  assert.equal(await api.gift('KP'+nonce,active),'');
  const ch=api.hero;
  ch.khKunScales=3;ch.qd.q11=1;ch.dg.t_taotie=1;ch.khWish=['jukun'];
  assert.equal(api.wish().boss,'tq_kunpeng');
  assert.match(api.trade(),/不足/);
  assert.ok(api.saveGame());
  const old=data.getItem(key),before=JSON.stringify(api.save);
  data.fail=key;
  assert.match(await grant(),/未能保存/);
  assert.equal(JSON.stringify(api.save),before);
  assert.equal(data.getItem(key),old);
  data.fail=null;
  const results=await Promise.all([api.giant(' jk-'+nonce.toLowerCase(),active),grant()]);
  assert.equal(results.filter(x=>!x).length,1);
  assert.ok(results.some(x=>x.includes('已领取')));
  assert.ok(api.save.khJukunGift&&api.save.khKunpengGift&&api.owns('kunpeng')&&api.owns('horse'));
  assert.equal(ch.khKunScales,3);assert.equal(ch.khSaddle,'jukun');
  assert.equal(ch.khFinds.jukun.source,'驿站赠礼');
  assert.equal(api.wish(),null);
  assert.ok(!data.getItem(key).includes(nonce));
  const other=openPage(script,data);
  assert.equal(other.hero.khSaddle,'jukun');
  other.pickChar(0);
  assert.match(await other.giant(code,active),/已领取/);
  assert.match(other.trade(other.save,other.save.chars[1]),/重新打开/);
  const first=other.hero;
  first.khKunScales=6;
  assert.ok(other.owns('jukun'));
  assert.match(other.trade(),/已有巨鲲/);
  assert.equal(first.khKunScales,6,'共享巨鲲后不重复消耗个人碎片');
  assert.equal(other.ride(),'');
  assert.ok(other.choose('jukun'));
  assert.ok(other.saveGame());
  const saved=await other.khUnpackSave(await other.khPackSave(other.save));
  assert.equal(saved.khJukunGift,1);
  assert.ok(saved.chars.every(c=>c.khSaddle==='jukun'&&c.khMounted===1));
  assert.equal(saved.chars[0].khKunScales,6);
  assert.equal(saved.chars[1].khKunScales,3);
  for(const v of [-1,7,'6',1.5,null]){
    const bad=clone(saved);bad.chars[0].khKunScales=v;
    assert.throws(()=>other.check(bad),/碎片/);
  }
  assert.throws(()=>other.check({...saved,khJukunGift:2}),/赠礼/);
  // 独立存档尚未解锁巨鲲，可覆盖碎片兑换写盘失败、重试及重复领取。
  const fresh=disk(),single=openPage(script,fresh);
  assert.ok(single.seed());single.hero.khKunScales=6;
  assert.ok(single.saveGame());
  const full=fresh.getItem(key),prior=JSON.stringify(single.save);
  fresh.fail=key;
  assert.match(single.trade(),/未能保存/);
  assert.equal(fresh.getItem(key),full);
  assert.equal(JSON.stringify(single.save),prior);
  assert.equal(single.hero.khKunScales,6);
  assert.ok(!single.owns('jukun')&&!single.hero.khFinds?.jukun);
  fresh.fail=null;
  assert.equal(single.trade(),'');
  assert.equal(single.hero.khKunScales,0);
  assert.match(single.trade(),/已有巨鲲/);
  single.pickChar(0);
  assert.ok(single.owns('jukun'));
  assert.match(await single.giant(code,active),/已有巨鲲/);
  assert.ok(!single.save.khJukunGift);
  console.log('通过 · 巨鲲与鲲鹏独立赠礼、心愿、切角、重复领取、两种兑换失败回滚、碎片校验与备份');
}

async function slotTest(old,now){
  const a=disk(),legacy=openPage(old,a);
  for(const cls of ['warrior','mage','priest','hunter'])assert.ok(legacy.addSlot(cls,cls.slice(0,6)));
  const prior=progress(legacy.save),live=openPage(now,a);
  assert.deepEqual(progress(live.save),prior);
  assert.ok(live.addSlot('paladin','骑士'));
  assert.ok(live.addSlot('rogue','刺客'));
  assert.ok(live.addSlot('hunter','另一猎人'));
  assert.ok(live.addSlot('mage','另一法师'));
  const eight=JSON.parse(live.khReadDisk());
  assert.equal(eight.cur,7);assert.equal(eight.chars.length,8);
  assert.equal(new Set(eight.chars.map(c=>c.cls)).size,6);
  assert.equal(new Set(eight.chars.map(c=>c.id)).size,8);
  assert.deepEqual(progress(eight).chars.slice(0,4),prior.chars);
  assert.equal(live.addSlot('mage','超额'),false);
  assert.deepEqual(JSON.parse(live.khReadDisk()),eight);
  assert.throws(()=>live.check({...eight,chars:[...eight.chars,eight.chars[0]]}),/角色数量异常/);
  const b=disk(),other=openPage(now,b);
  assert.ok(other.khInstallSave(await other.khUnpackSave(await live.khPackSave(eight))));
  const reload=openPage(now,b);
  assert.deepEqual(progress(reload.save),progress(eight));
  for(const [i,ch] of eight.chars.entries())assert.equal(reload.pickChar(i).id,ch.id);
  assert.ok(reload.delChar(2));assert.ok(reload.addSlot('mage','新角色'));
  const replaced=openPage(now,b);
  assert.deepEqual(progress(replaced.save).chars.slice(0,7),progress(eight).chars.filter((_,i)=>i!==2));
  assert.equal(replaced.hero.name,'新角色');
  assert.deepEqual(progress(openPage(now,a).save),progress(eight));
  console.log('通过 · 旧四人档扩到八人、拒绝第九人、备份换机、切角和删除补位');

  const creator=legacy.max===6?old:now,c=disk(),source=openPage(creator,c);
  for(let i=0;i<6;i++)assert.ok(source.addSlot('mage','旧档'+i));
  assert.ok(source.legacyNine());
  // 旧版首次读档也会给有核心橙装的角色补通用橙装。对照同一份原档在两版读入后的结果。
  const nine=JSON.parse(source.khReadDisk()),baseline=progress(openPage(creator,c).save);
  const loaded=openPage(now,c);
  assert.equal(nine.chars.length,9);assert.equal(nine.cur,8);
  assert.deepEqual(baseline.chars.map(ch=>ch.id),nine.chars.map(ch=>ch.id));
  assert.deepEqual(progress(loaded.save),baseline);
  assert.equal(loaded.addSlot('mage','超额'),false);
  const d=disk(),target=openPage(now,d);
  assert.ok(target.khInstallSave(await target.khUnpackSave(await loaded.khPackSave(nine))));
  const restored=openPage(now,d);
  assert.deepEqual(progress(restored.save),baseline);
  for(const [i,ch] of nine.chars.entries())assert.equal(restored.pickChar(i).id,ch.id);
  assert.ok(restored.delChar(0));assert.equal(restored.addSlot('mage','超额'),false);
  assert.ok(restored.delChar(0));assert.ok(restored.addSlot('mage','补位'));
  assert.equal(restored.save.chars.length,8);
  assert.deepEqual(progress(restored.save).chars.slice(0,7),baseline.chars.slice(2));
  console.log('通过 · 九人旧档原位保留、备份换机、降至八人仍满、七人才能补位');
}

async function main() {
  await kunTest(current);
  await giftTest(current);
  const now = compile(current), old = current === previous ? now : compile(previous);
  await slotTest(old,now);
  const a = disk(), stale = openPage(old,a);
  assert.ok(stale.seed());
  const raw = a.getItem(key);
  assert.ok(raw && raw === a.getItem(guard));
  const original = JSON.parse(raw);
  assert.equal(original.chars.length,2);
  assert.equal(original.chars[original.cur].gold,721);
  const packed = await stale.khPackSave(original);
  assert.match(packed,/^KH05\.1\.G\./);
  const oldPlain = openPage(old,a,false);
  const plain = await oldPlain.khPackSave(original);
  assert.match(plain,/^KH05\.1\.J\./);

  const live = openPage(now,a);
  assert.deepEqual(progress(live.save),progress(original));
  // 旧角色初次进入新版，普通与英雄的分区状态可分别导入。
  const lands=JSON.parse(raw);
  const ch=lands.chars[lands.cur];
  ch.raid.khLandVisit={youdu:{freed:true,mask:true}};
  ch.khHeroWeek={wk:ch.raid.wk,done:[],khLandVisit:{tianqing:{ferry:true}}};
  live.check(lands);
  for(const v of [{youdu:{freed:'true'}},{night:{}},{tianqing:{mask:true}},[]]){
    ch.raid.khLandVisit=v;
    assert.throws(()=>live.check(lands),/分区/);
  }
  live.hero.gold += 10;
  assert.ok(live.saveGame());
  const latest = a.getItem(key);
  assert.equal(JSON.parse(latest).khRev,original.khRev+1);
  assert.equal(stale.saveGame(),false);
  assert.throws(()=>stale.khInstallSave(original), /另一页/);
  assert.equal(a.getItem(key),latest);
  a.setItem(key,'{');
  assert.equal(openPage(now,a).hero.gold,731);
  a.setItem(key,raw);
  assert.equal(openPage(now,a).hero.gold,731);
  a.setItem(key,latest);
  assert.deepEqual(progress(openPage(old,a).save),progress(live.save));
  console.log('通过 · 双角色、装备、天赋、坐骑、公会、团本周进度、刷新与回读、旧页拦截、损坏或落后主档恢复');

  const b = disk(), target = openPage(now,b);
  for (const file of [packed,plain]) assert.deepEqual(clone(await target.khUnpackSave(file)),original);
  const code = stale.khNewCode();
  assert.equal(target.khNormCode(stale.khPrintCode(code)),code);
  const box = await stale.khSealSave(packed,await stale.khKeys(code));
  const decoded = await target.khOpenBox(box,await target.khKeys(code));
  assert.equal(decoded,packed);
  assert.ok(target.khInstallSave(await target.khUnpackSave(decoded)));
  assert.equal(openPage(now,b).hero.gold,721);
  assert.equal(openPage(now,a).hero.gold,731);
  await assert.rejects(target.khOpenBox(box,await target.khKeys(target.khNewCode())),/解密失败/);
  await assert.rejects(target.khUnpackSave(packed.slice(0,-4)),/损坏/);
  assert.throws(()=>target.khInstallSave({...original,cur:42}),/角色栏位/);
  assert.equal(openPage(now,b).hero.gold,721);
  console.log('通过 · 压缩与普通备份、16 位换机码本地加解密、快照隔离、拒绝错误密钥和损坏文件');

  // 未入手物品、跨部位替换及无效染料不得覆盖本机进度。旧页应原样保留追加字段。
  const wardrobe=clone(original);
  const mage=wardrobe.chars[wardrobe.cur];
  mage.vanity={chest:{id:mage.eq.chest,dye:'ice'}};
  const rack=disk(),studio=openPage(now,rack);
  assert.ok(studio.khInstallSave(await studio.khUnpackSave(await studio.khPackSave(wardrobe))));
  const legacy=openPage(old,rack);
  assert.deepEqual(clone(legacy.hero.vanity),mage.vanity);
  assert.ok(legacy.saveGame());
  const check=openPage(now,rack),protectedRaw=rack.getItem(key);
  assert.deepEqual(clone(check.hero.vanity),mage.vanity);
  assert.deepEqual(progress(check.save),progress(original));
  for(const bad of [{ring:{dye:'ice'}},{chest:{id:mage.eq.weapon}},{chest:{id:'set3_mage_chest'}},
    {chest:{dye:'moss'}},{weapon:{dye:'ink',pow:999}},[],null]){
    const edited=clone(wardrobe);
    edited.chars[edited.cur].vanity=bad;
    assert.throws(()=>check.khInstallSave(edited),/幻化/);
    assert.equal(rack.getItem(key),protectedRaw);
  }
  console.log('通过 · 幻化备份、旧页回存、非法外观拦截、原进度保护');

  const before = clone(live.save);
  for (const k of [prior,key]) {
    a.fail = k;
    assert.throws(()=>live.khInstallSave(original),/未导入/);
    assert.equal(a.getItem(prior),null);
    assert.equal(a.getItem(key),latest);
    assert.equal(a.getItem(guard),latest);
    assert.deepEqual(clone(live.save),before);
  }
  a.fail = key;
  assert.equal(live.saveGame(),false);
  assert.deepEqual(clone(live.save),before);
  a.fail = guard;
  assert.ok(live.khInstallSave(original));
  a.fail = null;
  assert.equal(a.getItem(prior),latest);
  assert.equal(openPage(now,a).hero.gold,721);
  assert.ok(live.khInstallSave(JSON.parse(a.getItem(prior))));
  assert.deepEqual(progress(openPage(now,a).save),progress(before));
  assert.equal(a.getItem(key),a.getItem(guard));
  console.log('通过 · 保存失败还原、导入主档写失败回滚、副本空间不足时主档仍可读、导入前备份及恢复');
}
main().catch(error=>{ console.error(error.stack?.slice(0,1200) || error.message); process.exitCode=1 });
