'use strict';
// Node 22+。按原始顺序在构建时合并，不在玩家浏览器中加载模块。
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {Script} = require('node:vm');
const {gzipSync, gunzipSync, brotliCompressSync, brotliDecompressSync, constants} = require('node:zlib');
const root = path.join(__dirname, 'src');
const entry = path.join(__dirname, 'index.html');
const swFile = path.join(__dirname, 'sw.js'), verFile = path.join(__dirname, 'ver.txt'), audioDir = path.join(__dirname, 'audio'), iconFile = path.join(__dirname, 'apple-touch-icon.png');
const seen = new Set(), maps = new Map();

const includes = /^\/\* @include ([a-z0-9._/-]+) \*\/\n/gm;
const images = /@@base64\(([a-z0-9._/-]+\.webp)\)@@/g;

function read(name) {
  if (!/^[a-z0-9][a-z0-9._-]*(\/[a-z0-9][a-z0-9._-]*)*$/.test(name))
    throw Error('异常源文件路径 ' + name);
  if (seen.has(name)) throw Error('重复引用或循环引用 ' + name);
  seen.add(name);
  const file = path.join(root,name);
  if (!fs.realpathSync(file).startsWith(root + path.sep)) throw Error('越界 ' + name);
  return fs.readFileSync(file);
}

function encode(name) {
  const data = read(name);
  if (data.toString('ascii',0,4)!=='RIFF' || data.toString('ascii',8,12)!=='WEBP'
      || data.readUInt32LE(4)+8!==data.length) throw Error('WebP 文件损坏 ' + name);
  if (/^art\/(?:nt\/|lands\/|plates\/|images\/(?:seal|star)\.webp$)/.test(name)) {
    const url='maps/'+createHash('sha256').update(data).digest('hex').slice(0,20)+'.webp';
    maps.set(url,data); return url;
  }
  return data.toString('base64');
}

// 保留代码行之间的换行（包括 return 后的换行），不改变量名、字符串、运算符。
// 不引入压缩器依赖。按源文件处理，带模板、续行或特殊换行的模块直接原样保留。
function compactScript(text) {
  if (/[`\r\u2028\u2029]|\\\n|\/\*!|@license|@preserve|party05-end/.test(text)) return text;
  const out=[];
  let block=false;
  for (let line of text.split('\n')) {
    line=line.trim();
    if (block) {
      const end=line.indexOf('*/');
      if (end<0) continue;
      if (line.slice(end+2)) return text;
      block=false;
      continue;
    }
    if (!line) continue;
    if (/\/\*\s*@include/.test(line)) {out.push(line);continue}
    let quote='';
    for (let i=0;i<line.length;i++) {
      const c=line[i];
      if (quote) {
        if (c==='\\') i++;
        else if (c===quote) quote='';
      } else if (c==='"'||c==="'") quote=c;
      else if (c==='/') {
        // 只处理字符串外第一处斜杠。遇到正则或除法，就不再猜后面有哪些注释。
        if (line[i+1]==='/') line=line.slice(0,i).trimEnd();
        else if (line[i+1]==='*') {
          const end=line.indexOf('*/',i+2);
          if (end<0 || end===line.length-2) {
            block=end<0;
            line=line.slice(0,i).trimEnd();
          }
        }
        // 行尾若还有未闭合的注释起点，就不碰这个模块。
        const last=line.lastIndexOf('/*');
        if (last>=0 && line.indexOf('*/',last+2)<0) return text;
        break;
      }
    }
    if (line) out.push(line);
  }
  return block?text:out.join('\n')+'\n';
}

function expand(name) {
  const data = read(name);
  const text = data.toString('utf8').replace(/\r\n/g,'\n');
  if (text.includes('\uFFFD') || !text.endsWith('\n')) throw Error('请使用 UTF-8 并保留末尾换行 ' + name);
  const src=name.endsWith('.js')?compactScript(text):text;
  const result = src.replace(images,(_,file)=>encode(file))
    .replace(includes,(_,file)=>expand(file));
  if (/@@base64|\/\*\s*@include/.test(result)) throw Error('未展开的构建指令 ' + name);
  return result;
}

function listFiles() {
  return fs.readdirSync(root,{recursive:true}).map(f=>f.split(path.sep).join('/'))
    .filter(f=>/\.(?:js|css|html\.in|webp)$/.test(f)).sort();
}

function compile(reference=false) {
  let html = require('./chapters/build.cjs')(expand('page.html.in')).replace('@@PLATE_IDS@@',()=>JSON.stringify(plateIds()));
  if(!reference){
    html=require('./live/youdu.cjs')(html);
    html=require('./live/water.cjs')(html);
    html=require('./live/atlas.cjs')(html,plateIds());
  }
  const unused = listFiles().filter(f=>!seen.has(f));
  if (unused.length) throw Error('有文件未参与构建 ' + unused.join(', '));
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  if (scripts.length!==1 || !scripts[0][1].includes('/* party05-end */'))
    throw Error('05 主程序边界有误');
  try {
    new Script(scripts[0][1],{filename:'index.html',lineOffset:html.slice(0,scripts[0].index).split('\n').length-1});
  } catch (e) {
    throw Error(e.stack.split('\n')[0]+' '+e.message.slice(0,150));
  }
  return Buffer.from(html);
}

// 桌面图标：原图在 src/art/images/icon.png，构建时放到入口旁边。网址带内容指纹，换了图手机和离线缓存都不会拿到旧的。
function iconBytes() {
  const bytes = fs.readFileSync(path.join(root, 'art/images/icon.png'));
  if (bytes.readUInt32BE(0) !== 0x89504e47 || bytes.readUInt32BE(16) !== 180 || bytes.readUInt32BE(20) !== 180) throw Error('桌面图标应为 180×180 的 PNG');
  return bytes;
}
const iconVer = () => createHash('sha256').update(iconBytes()).digest('hex').slice(0, 8);
// 离线缓存：sw.js 由 src/sw.js.in 填上这次的网页版本和每首音乐的内容指纹。网页一变 sw.js 就变，手机下次联网会换上新的缓存逻辑。
function chapterPlates(){
  const art=path.join(__dirname,'art');
  const files=fs.readdirSync(art,{recursive:true}).map(f=>f.split(path.sep).join('/'))
    .filter(f=>/^[a-z0-9_/-]+[.]webp$/i.test(f)&&!f.startsWith('panorama/')).sort();
  if(files.length<327)throw Error('南境或青岚泽地图文件不完整');
  const extra=['tiangui/art/gorge.webp','tiangui/art/water.webp','starfall/art/pit.webp','jade/art/ruins.webp','jade/art/garden.webp','palace/art/relics.webp','liubo/art/wreck.png'];
  const mountain=fs.readdirSync(path.join(__dirname,'preview/youdu/art')).filter(f=>f.endsWith('.webp')).sort();
  if(mountain.length!==12)throw Error('幽都山图层不完整');
  return files.map(f=>'art/'+f).concat(extra.map(f=>'preview/'+f),mountain.map(f=>'preview/youdu/art/'+f));
}
let chapterHash;
function plateIds(){
 if(!chapterHash)chapterHash=Object.fromEntries(chapterPlates().filter(f=>!f.startsWith('art/ridge/')).map(f=>[f,createHash('sha256').update(fs.readFileSync(path.join(__dirname,f))).digest('hex').slice(0,12)]));
 return chapterHash
}
function serviceWorker(v) {
  const tpl = read('sw.js.in').toString('utf8');
  // 源码检出没有音频文件时沿用已发布清单，避免漏掉离线包的版本标记。
  const last=!fs.existsSync(audioDir)&&fs.existsSync(swFile)?fs.readFileSync(swFile,'utf8'):'';
  const lastAudio=last.match(/AUDIO = (\{[^\n]*?\});/), lastBytes=last.match(/BYTES = (\[[\d,]*\])/);
  const audio = lastAudio?JSON.parse(lastAudio[1]):{};
  const files = fs.existsSync(audioDir) ? fs.readdirSync(audioDir) : [];      // 只拷源码构建（build-test）时没有音乐目录
  for (const f of files.filter(f => /^[a-z0-9_]+\.mp3$/.test(f)).sort())
    audio[f] = createHash('sha256').update(fs.readFileSync(path.join(audioDir, f))).digest('hex').slice(0, 12);
  const plates=[...maps.keys(),...chapterPlates().map(f=>plateIds()[f]?f+'?v='+plateIds()[f]:f)], tunes=Object.keys(audio);
  if (new Set(plates).size!==plates.length) throw Error('离线清单有重复的图');
  // 整包下载要报大小：先图后音乐，逐个量字节。没有音频文件时和清单一样沿用上次的
  const bytes=[...maps.values()].map(b=>b.length).concat(chapterPlates().map(f=>fs.statSync(path.join(__dirname,f)).size))
    .concat(fs.existsSync(audioDir)?tunes.map(f=>fs.statSync(path.join(audioDir,f)).size):tunes.length&&lastBytes?JSON.parse(lastBytes[1]).slice(-tunes.length):[]);
  if (bytes.length!==plates.length+tunes.length) throw Error('离线清单和大小对不上');
  const out = tpl.replace('@@ICON@@', iconVer()).replace('@@VERSION@@', v).replace('@@AUDIO@@', JSON.stringify(audio)).replace('@@MAPS@@',JSON.stringify(plates)).replace('@@BYTES@@',JSON.stringify(bytes));
  if (/@@[A-Z]+@@/.test(out)) throw Error('sw.js 模板没填完');
  try { new Script(out, {filename:'sw.js'}) } catch (e) { throw Error('sw.js 语法错误 ' + e.message.slice(0,150)) }
  return Buffer.from(out);
}

function lookup(word) {
  if (!word) throw Error('请提供关键词，例如 --find khWriteDisk');
  let hits=0;
  for (const file of listFiles()) {
    if (file.endsWith('.webp')) continue;
    const src=read(file).toString('utf8');
    src.split('\n').forEach((line,i)=>{
      const at=line.indexOf(word);
      if (at<0 || ++hits>15) return;
      console.log('src/'+file+':'+(i+1)+'  '+line.slice(Math.max(0,at-40),at+90).trim());
    });
  }
  console.log('共 '+hits+' 行'+(hits>15?'，仅显示前 15 行':''));
}

function writeIfChanged(file, bytes) {
  if (fs.existsSync(file) && fs.readFileSync(file).equals(bytes)) return;
  const tmp = file+'.tmp-'+process.pid;
  try {
    fs.writeFileSync(tmp,bytes,{flag:'wx'});
    fs.renameSync(tmp,file);
  } finally {
    fs.rmSync(tmp,{force:true});
  }
}

function main() {
  const [mode,word] = process.argv.slice(2);
  if (mode && !['--check','--find'].includes(mode)) throw Error('用法 node build.cjs [--check | --find 关键词]');
  if (mode==='--find') return lookup(word);
  const raw = compile().toString('utf8').replace('@@ICON@@', iconVer());      // 页面开头 <meta name="kh-ver" content="@@KHVER@@">：版本号是填之前整页的指纹，sw.js 用同一个
  if (raw.split('@@KHVER@@').length !== 2) throw Error('page.html.in 里 @@KHVER@@ 应该正好一处');
  const ver = createHash('sha256').update(raw).digest('hex').slice(0, 12);
  const html = Buffer.from(raw.replace('@@KHVER@@', ver)), sw = serviceWorker(ver);
  const hash = createHash('sha256').update(html).digest('hex');
  if (!mode) fs.mkdirSync(path.join(__dirname,'maps'),{recursive:true});
  for(const [name,bytes] of maps){
    const dest=path.join(__dirname,name);
    if(mode==='--check'){
      if(!fs.existsSync(dest)||!fs.readFileSync(dest).equals(bytes))throw Error(name+' 分区图缺失或不一致');
    }else writeIfChanged(dest,bytes);
  }
  if (mode==='--check') {
    if (!fs.existsSync(iconFile) || !fs.readFileSync(iconFile).equals(iconBytes()))
      throw Error('桌面图标 apple-touch-icon.png 与源码不一致。先运行 node build.cjs');
    if (!fs.existsSync(entry) || !fs.readFileSync(entry).equals(html))
      throw Error('index.html 与源码不一致。先核对差异，再运行 node build.cjs');
    if (!fs.existsSync(swFile) || !fs.readFileSync(swFile).equals(sw))
      throw Error('sw.js 与源码或音乐不一致。先运行 node build.cjs');
    if (!fs.existsSync(verFile) || fs.readFileSync(verFile,'utf8').trim() !== ver)
      throw Error('ver.txt 与网页版本不一致。先运行 node build.cjs');
    console.log('校验通过，源码与 index.html、sw.js 完全一致');
  } else {
    const gz = gzipSync(html,{level:9});
    const br = brotliCompressSync(html,{params:{[constants.BROTLI_PARAM_QUALITY]:6}});
    if (!gunzipSync(gz).equals(html) || !brotliDecompressSync(br).equals(html))
      throw Error('压缩还原失败');
    const out = path.join(__dirname,'.build');
    fs.mkdirSync(out,{recursive:true});
    writeIfChanged(path.join(out,'index.html.gz'),gz);
    writeIfChanged(path.join(out,'index.html.br'),br);
    writeIfChanged(iconFile,iconBytes());
    writeIfChanged(entry,html);
    writeIfChanged(swFile,sw);
    writeIfChanged(verFile,Buffer.from(ver+'\n'));      // sw.js 打开时先问它，没变就不重下整页
    console.log('本地压缩副本 .build/  gzip '+gz.length+' B  brotli '+br.length+' B');
  }
  console.log(seen.size+' 个输入文件  index.html '+html.length+' B  SHA-256 '+hash);
}
// 仅供本机旧拓扑与专项用例使用，诊断构建不写入发布目录。
let fixture;
exports.reference=function(){
  if(!fixture){
    seen.clear();maps.clear();
    const raw=compile(true).toString('utf8').replace('@@ICON@@',iconVer());
    fixture=raw.replace('@@KHVER@@',createHash('sha256').update(raw).digest('hex').slice(0,12));
  }
  return fixture;
};
if(require.main===module)try { main() } catch(e) { console.error(e.message.slice(0,500)); process.exitCode=1 }
