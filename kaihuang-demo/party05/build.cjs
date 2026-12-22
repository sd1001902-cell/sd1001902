'use strict';
// Node 22+。按原始顺序在构建时合并，不在玩家浏览器中加载模块。
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {Script} = require('node:vm');
const {gzipSync, gunzipSync, brotliCompressSync, brotliDecompressSync, constants} = require('node:zlib');
const root = path.join(__dirname, 'src');
const entry = path.join(__dirname, 'index.html');
const swFile = path.join(__dirname, 'sw.js'), verFile = path.join(__dirname, 'ver.txt'), audioDir = path.join(__dirname, 'audio');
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
  if (/^art\/(nt|lands)\//.test(name)) {
    const url='maps/'+createHash('sha256').update(data).digest('hex').slice(0,20)+'.webp';
    maps.set(url,data); return url;
  }
  return data.toString('base64');
}

function expand(name) {
  const data = read(name);
  const text = data.toString('utf8').replace(/\r\n/g,'\n');
  if (text.includes('\uFFFD') || !text.endsWith('\n')) throw Error('请使用 UTF-8 并保留末尾换行 ' + name);
  const result = text.replace(images,(_,file)=>encode(file))
    .replace(includes,(_,file)=>expand(file));
  if (/@@base64|\/\*\s*@include/.test(result)) throw Error('未展开的构建指令 ' + name);
  return result;
}

function listFiles() {
  return fs.readdirSync(root,{recursive:true}).map(f=>f.split(path.sep).join('/'))
    .filter(f=>/\.(?:js|css|html\.in|webp)$/.test(f)).sort();
}

function compile() {
  const html = expand('page.html.in');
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

// 离线缓存：sw.js 由 src/sw.js.in 填上这次的网页版本和每首音乐的内容指纹。网页一变 sw.js 就变，手机下次联网会换上新的缓存逻辑。
function serviceWorker(v) {
  const tpl = read('sw.js.in').toString('utf8');
  const audio = {};
  const files = fs.existsSync(audioDir) ? fs.readdirSync(audioDir) : [];      // 只拷源码构建（build-test）时没有音乐目录
  for (const f of files.filter(f => /^[a-z0-9_]+\.mp3$/.test(f)).sort())
    audio[f] = createHash('sha256').update(fs.readFileSync(path.join(audioDir, f))).digest('hex').slice(0, 12);
  const out = tpl.replace('@@VERSION@@', v).replace('@@AUDIO@@', JSON.stringify(audio)).replace('@@MAPS@@',JSON.stringify([...maps.keys()]));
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
  const raw = compile().toString('utf8');      // 页面开头 <meta name="kh-ver" content="@@KHVER@@">：版本号是填之前整页的指纹，sw.js 用同一个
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
    writeIfChanged(entry,html);
    writeIfChanged(swFile,sw);
    writeIfChanged(verFile,Buffer.from(ver+'\n'));      // sw.js 打开时先问它，没变就不重下整页
    console.log('本地压缩副本 .build/  gzip '+gz.length+' B  brotli '+br.length+' B');
  }
  console.log(seen.size+' 个输入文件  index.html '+html.length+' B  SHA-256 '+hash);
}
try { main() } catch(e) { console.error(e.message.slice(0,500)); process.exitCode=1 }
