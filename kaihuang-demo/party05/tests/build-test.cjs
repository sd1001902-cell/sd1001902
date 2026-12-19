'use strict';
// 只在临时目录构造失败场景。无需安装依赖。
const {spawnSync}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const assert=require('node:assert/strict');
const base=path.resolve(__dirname,'..');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'party05-'));
const file=p=>path.join(tmp,p);
const read=p=>fs.readFileSync(file(p));
const run=(expected,...opts)=>{
  const result=spawnSync(process.execPath,['build.cjs',...opts],{cwd:tmp,encoding:'utf8'});
  if (expected) {
    assert.equal(result.status,1);
    assert.match(result.stderr,expected);
  } else assert.equal(result.status,0,result.stderr);
};
try {
  for (const p of ['src','build.cjs']) fs.cpSync(path.join(base,p),file(p),{recursive:true});
  run(null);
  const html=read('index.html');
  assert.ok(html.equals(fs.readFileSync(path.join(base,'index.html'))),'源码与发布文件不一致');
  run(null,'--check');
  fs.appendFileSync(file('index.html'),' ');
  run(/不一致/,'--check');
  run(null);
  // 离线缓存 sw.js 跟着构建生成，版本号是网页的指纹，和网页开头 <meta name="kh-ver"> 是同一个；改坏了 --check 拦得住
  const sw=read('sw.js').toString(),pv=/<meta name="kh-ver" content="([0-9a-f]{12})">/.exec(read('index.html').toString().slice(0,2000));
  assert.match(sw,/const V = '[0-9a-f]{12}'/);assert.ok(!/@@[A-Z]+@@/.test(sw));
  assert.ok(pv&&sw.includes("const V = '"+pv[1]+"'"),'网页和 sw.js 版本号一致');assert.ok(!read('index.html').toString().includes('@@KHVER@@'));
  fs.appendFileSync(file('sw.js'),'//x');
  run(/sw\.js/,'--check');
  run(null);
  const game=read('src/game.js');
  function corrupt(p,bytes,expected){
    const original=fs.existsSync(file(p)) ? read(p) : null;
    fs.writeFileSync(file(p),bytes);
    run(expected);
    assert.ok(read('index.html').equals(html),'失败的构建写坏了入口');
    if (original) fs.writeFileSync(file(p),original);
    else fs.unlinkSync(file(p));
  }
  corrupt('src/game.js',game+'/* @include game.js */\n',/重复引用或循环引用/);
  corrupt('src/game.js',game+'/* @include missing.js */\n',/missing.js/);
  corrupt('src/game.js',game+'/* @include ..\/private.js */\n',/异常源文件路径/);
  corrupt('src/art/images/home.webp','corrupt',/WebP/);
  corrupt('src/extra.js','// orphan\n',/未参与构建/);
  corrupt('src/core/random.js','const = ;\n',/index.html/);
  run(null,'--check');
  console.log('通过 · 构建、发布一致性、离线缓存 sw.js、重复引用、缺文件、越界路径、图片头、遗漏模块、脚本语法和失败保护');
} finally {
  fs.rmSync(tmp,{recursive:true,force:true});
}
