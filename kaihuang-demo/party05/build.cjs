'use strict';
// Node 22+。按原始顺序在构建时合并，不在玩家浏览器中加载模块。
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {Script} = require('node:vm');
const {gzipSync, gunzipSync, brotliCompressSync, brotliDecompressSync, constants} = require('node:zlib');
const root = path.join(__dirname, 'src');
const entry = path.join(__dirname, 'index.html');
const seen = new Set();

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
  const html = compile();
  const hash = createHash('sha256').update(html).digest('hex');
  if (mode==='--check') {
    if (!fs.existsSync(entry) || !fs.readFileSync(entry).equals(html))
      throw Error('index.html 与源码不一致。先核对差异，再运行 node build.cjs');
    console.log('校验通过，源码与 index.html 完全一致');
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
    console.log('本地压缩副本 .build/  gzip '+gz.length+' B  brotli '+br.length+' B');
  }
  console.log(seen.size+' 个输入文件  index.html '+html.length+' B  SHA-256 '+hash);
}
try { main() } catch(e) { console.error(e.message.slice(0,500)); process.exitCode=1 }
