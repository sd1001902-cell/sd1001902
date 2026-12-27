'use strict';
// 复用全程脚本按帧核查精英与相邻守军。相邻两组可以在同一帧衔接，不能同帧同时发动。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=path.join(__dirname,'court-route.cjs'),raw=fs.readFileSync(file,'utf8');
const start='const jobs=new WeakSet()',hook='if(foes.length){';
assert(raw.includes(start)&&raw.includes(hook));
const test=raw.replace(start,'const solo={}; '+start).replace(hook,hook+`
      const activeElite=foes.find(e=>e.pk?.courtKind==='elite');
      if(activeElite&&g.courtPace==='standard'){
        const team=activeElite.pk;
        const joined=foes.find(e=>e.courtKey&&e.pk!==team);
        assert(!joined,'精英与邻组交战重叠 '+team.life+' '+joined?.pk?.life+' '+g.t);
        solo[team.life]=(solo[team.life]||0)+TICK;
      }
`).replace('JSON.stringify({grade,heroic,seed','JSON.stringify({solo,grade,heroic,seed');
new Function('require','__dirname',test)(require,__dirname);
