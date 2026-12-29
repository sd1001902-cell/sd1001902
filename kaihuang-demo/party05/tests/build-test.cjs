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
  for (const p of ['src','chapters','art','live','build.cjs','preview']) fs.cpSync(path.join(base,p),file(p),{recursive:true,
    filter:f=>!['dist','play','covers'].includes(path.basename(f))});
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
  // 桌面图标由源码带出来，网址带指纹。被改坏或漏提交，--check 拦得住
  const icon=read('src/art/images/icon.png'),iv=require('node:crypto').createHash('sha256').update(icon).digest('hex').slice(0,8);
  assert.ok(read('apple-touch-icon.png').equals(icon)&&fs.readFileSync(path.join(base,'apple-touch-icon.png')).equals(icon),'图标和源码一致');
  assert.ok(html.toString().includes('href="./apple-touch-icon.png?v='+iv+'"')&&sw.includes("'apple-touch-icon.png?v="+iv+"'"),'网页和 sw.js 指向同一张图标');
  fs.writeFileSync(file('apple-touch-icon.png'),'bad');run(/图标/,'--check');run(null);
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
  const source=html.toString();
  for(const token of ['/* party05-end */','return {open,apply,replace,chatSlots};','function khCloudSync(']){
    assert.equal(source.split(token).length,2,'脚本插桩点 '+token);
  }
  for(const city of ['seal','star']){
    const bytes=read('src/art/images/'+city+'.webp');
    const name='maps/'+require('node:crypto').createHash('sha256').update(bytes).digest('hex').slice(0,20)+'.webp';
    assert.ok(read(name).equals(bytes)&&source.includes(name)&&sw.includes(name));
    assert.ok(!source.includes(bytes.subarray(0,120).toString('base64')));
    fs.writeFileSync(file(name),'bad');run(/分区图/,'--check');fs.writeFileSync(file(name),bytes);
  }
  // 独立夹具同时验证中文、嵌套模板、正则、行尾注释、除法和受换行影响的 return。
  const template='const origin=`中  文\n    // 保留缩进\n  ${`嵌套`}  `;';
  fs.appendFileSync(file('src/core/random.js'),template+'\n');
  const sample=[
    '  // 可删除的备注',
    '  const testUrl="https://示例/甲 /*中文*/"; // 行尾备注',
    '  const testRegex=/[/][*]/;',
    '  const testDivide=12 / 3 / 2;',
    '  function testEnd(){return /* 这里必须换行',
    '    注释结束 */',
    '    "不可达";}'
  ];
  fs.writeFileSync(file('src/compact.js'),sample.join('\n')+'\n');
  fs.appendFileSync(file('src/game.js'),'/* @include compact.js */\n');
  run(null);
  const output=read('index.html').toString();
  assert.ok(output.includes(template));
  assert.ok(!output.includes('可删除的备注')&&!output.includes('行尾备注'));
  assert.ok(output.includes('const testUrl="https://示例/甲 /*中文*/";\nconst testRegex=/[/][*]/;'));
  assert.ok(output.includes('const testDivide=12 / 3 / 2;\nfunction testEnd(){return\n"不可达";}'));
  console.log('通过 · 构建、发布一致性、离线缓存、主城指纹图、注释处理和脚本插桩点、重复引用、缺文件、越界路径、图片头、遗漏模块、脚本语法和失败保护');
} finally {
  fs.rmSync(tmp,{recursive:true,force:true});
}
