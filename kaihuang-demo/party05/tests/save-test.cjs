'use strict';
// Node.js 22+。用法：node save-test.cjs index.html [旧版/index.html]
// 只运行本地可信的游戏文件。内存模拟两个设备，既不读玩家存档也不连接中转服务。
const { readFileSync } = require('node:fs');
const { Script } = require('node:vm');
const assert = require('node:assert/strict');
const [current = 'index.html', previous = current] = process.argv.slice(2);
const key = 'kh_party05_save_v2', guard = key + '_guard23', prior = key + '_previous';

function compile(file) {
  const html = readFileSync(file, 'utf8');
  const js = html.match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
  assert.ok(js, '未找到 05 版内联程序');
  // 只在内存里给原闭包加测试入口，保留初始化顺序和真实的存读档、校验、加密函数。
  return new Script(js.replace('/* party05-end */', `
    globalThis.api = {
      saveGame, loadGame, khReadDisk, khPackSave, khUnpackSave, khInstallSave,
      khKeys, khNewCode, khNormCode, khPrintCode, khSealSave, khOpenBox,
      get save(){ return SAVE },
      get hero(){ return CH },
      seed(){
        addChar(newChar('seal','human','warrior','测试甲'));
        const c = newChar('star','zhong','mage','测试乙');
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

async function main() {
  const now = compile(current), old = current === previous ? now : compile(previous);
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
  for (const k of [prior,key,guard]) {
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
  a.fail = null;
  assert.ok(live.khInstallSave(original));
  assert.equal(a.getItem(prior),latest);
  assert.equal(openPage(now,a).hero.gold,721);
  assert.ok(live.khInstallSave(JSON.parse(a.getItem(prior))));
  assert.deepEqual(progress(openPage(now,a).save),progress(before));
  assert.equal(a.getItem(key),a.getItem(guard));
  console.log('通过 · 保存失败还原、导入三处写入失败回滚、导入前备份及恢复');
}
main().catch(error=>{ console.error(error.stack?.slice(0,1200) || error.message); process.exitCode=1 });
