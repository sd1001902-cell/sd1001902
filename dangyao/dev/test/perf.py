# 后期满场时一帧要画多久（无头浏览器是软件渲染，只看相对值和哪块最重）
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(900)
        r = await pg.evaluate('''(()=>{__dbg.unlockAll();__dbg.start('houyi',0,0,'bo');G.hpB=5000;recalc();G.hp=G.mhp;__dbg.auto(14,null,40);
          const upd=()=>{const t0=performance.now();for(let i=0;i<60;i++){dbgBot({});update(1/60)}return ((performance.now()-t0)/60).toFixed(2)};
          const u=upd(); G.state='paused';
          const T=(label,pre)=>{const sv={};if(pre)pre(sv);const t1=performance.now();for(let i=0;i<40;i++)render(performance.now());const d=(performance.now()-t1)/40;if(pre)for(const k in sv)G[k]=sv[k];return label+' '+d.toFixed(1)+'ms'};
          const out=['一步运算 '+u+'ms'];out.push('妖物'+G.enemies.length+' 魂玉'+G.gems.length+' 领域'+G.zones.length+' 弹'+G.shots.length+' 字'+G.texts.length+' 墨渍'+G.decals.length+' 粒子'+G.parts.length+' 记号'+G.marks.length+' 契兽 '+G.weapons.map(w=>w.id+w.tier).join(','));
          out.push(T('全部'));
          out.push(T('去妖物',s=>{s.enemies=G.enemies;G.enemies=[]}));
          out.push(T('去魂玉',s=>{s.gems=G.gems;G.gems=[]}));
          out.push(T('去领域',s=>{s.zones=G.zones;G.zones=[]}));
          out.push(T('去字',s=>{s.texts=G.texts;G.texts=[]}));
          out.push(T('去墨渍',s=>{s.decals=G.decals;G.decals=[]}));
          out.push(T('去记号',s=>{s.marks=G.marks;G.marks=[]}));
          out.push(T('去契兽',s=>{s.weapons=G.weapons;G.weapons=[]}));
          out.push(T('全去',s=>{for(const k of ['enemies','gems','zones','texts','decals','weapons','shots','parts','bolts','rings','minions','marks'])s[k]=G[k],G[k]=[]}));
          return out.join(' | ')})()''')
        print(r)
        await b.close()
asyncio.run(main())
