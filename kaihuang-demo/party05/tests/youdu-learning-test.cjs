// 另取同一固定队，保留相同装备和职业能力，仅更改开打之前对八位首领的熟练度。
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=path.join(__dirname,'youdu-audit.cjs');
const n=Number(process.env.XP);
assert([0,5].includes(n));
const src=fs.readFileSync(file,'utf8').replace('const sample=',"assert(read.includes('u.khCrewXP[id]=11'));read=read.replace('u.khCrewXP[id]=11','u.khCrewXP[id]="+n+"');const sample=");
new Function('require','__dirname',src)(require('node:module').createRequire(file),__dirname);
