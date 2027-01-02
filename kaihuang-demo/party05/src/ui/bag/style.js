if(typeof document!=='undefined')document.head.insertAdjacentHTML('beforeend',`<style>
.kbTabs,.kbTabs>span,.kbTools,.kbLink,.kbHero{display:flex;align-items:center}
.kbTabs{gap:5px;margin:0 0 7px;color:#d3c4a6;white-space:nowrap;font-size:12px}
.kbTabs i,.kbTools i,.kbHero>div,.kbLink span{flex:1}
.kbTabs span{gap:3px;margin-left:4px}
.kbTabs button,.kbJobs button{height:33px;padding:0 10px;border:1px solid #53452d;border-radius:4px;background:linear-gradient(#31291f,#191613);font:600 13px var(--serif);color:#cfbd9e}
.kbTabs b{font:600 12px var(--num);margin-left:2px;color:#c5ad80}
.kbTabs [aria-pressed=true],.kbJobs [aria-pressed=true],.kbTools [aria-pressed=true]{background:linear-gradient(#75502d,#382418);border-color:#d8aa60;color:#ffecb3;box-shadow:inset 0 1px #d9b87155}
.kbTabs [aria-pressed=true] b{color:#ffdb81}
.kbTabs .kbStash u{margin-left:3px;color:#a4ff9b;font-weight:900;text-decoration:none}
.kbTabs .kbStash{background:linear-gradient(#733623,#4a1e12);color:#ffe09d;border-color:#bd874f}
.kbBody{grid-template-columns:minmax(0,1.48fr) minmax(232px,1fr);grid-template-rows:minmax(0,1fr)}
.kbLeft{min-height:0;display:flex;flex-direction:column}
.kbTools{flex:none;gap:4px;min-height:30px;margin-bottom:6px;flex-wrap:nowrap}
.kbTools button{flex:1;white-space:nowrap}
.kbTools [data-khf=best]{flex:1.4}
.kbTools [data-khf=junk]{flex:1.25}
.kbTools .btn,.kbJobs button{min-height:30px;padding:3px;letter-spacing:0;font-size:12px}
.kbJobs button{height:30px}
.kbSummary{color:#dfc697;border-bottom:1px solid #58432b;padding:0 5px}
.khFGrid.kbGrid{grid-template-columns:repeat(auto-fill,minmax(64px,1fr));grid-template-rows:none;grid-auto-rows:80px;gap:6px 5px;overscroll-behavior:contain;scrollbar-width:thin}
.khFGrid.kbGrid.raw{grid-auto-rows:65px}
.khFGrid.kbGrid.gear{grid-template-columns:repeat(8,minmax(0,1fr));grid-template-rows:repeat(6,minmax(36px,1fr));grid-auto-rows:42px;flex:1;gap:4px}
.kbTile{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:2px 1px 4px;gap:1px;border-radius:4px;border:1px solid #57442e;box-shadow:inset 0 2px var(--tone);background:radial-gradient(ellipse at center,#3b3225,#191510 85%);touch-action:pan-x pan-y}
.kbTile[aria-pressed=true]{border-color:#ffd683;background:radial-gradient(#684c28,#332413);box-shadow:inset 0 0 0 1px #d29947}
.kbTile small,.kbTile strong{position:absolute;top:4px;font-size:10px;line-height:1.1;text-shadow:0 1px 2px black}
.kbTile small{left:4px;color:var(--tone)}
.kbTile strong{right:4px;color:#ffdd92;font:700 11px var(--num)}
.kbTile svg,.kbTile canvas{width:30px!important;height:30px!important;filter:drop-shadow(0 2px 1px #0008)}
.kbTile span{font:600 12px/1.25 var(--serif);color:#efe2c9;white-space:nowrap}
.kbTile em{font-style:normal;font-size:10.5px;line-height:1.2}
.kbDetail{font-size:12.5px}
.kbHero{gap:7px;border-bottom:1px solid #5c472f;padding-bottom:6px;margin-bottom:6px}
.kbHero>svg,.kbHero>canvas{width:38px!important;height:38px!important;flex:none;background:#17120e;border:1px solid #735637;border-radius:4px}
.kbHero b{font:700 15px var(--serif)}
.kbHero small,.kbHint{display:block;color:#c6b499;font-size:12px}
.kbSection{font:600 13px var(--serif);color:#ebcb89;margin:8px 0 2px}
.kbInfo{color:#b9a989;font-size:11.5px;margin-top:5px}
.kbBody .kbLink span{overflow-wrap:anywhere}
.kbBody .kbLink strong{white-space:nowrap}
.kbBody .kbLink small{white-space:nowrap}
.kbTabs .gold{overflow:hidden;text-overflow:ellipsis}
.kbTabs .gold canvas{flex:none}
.kbBody [data-bitem] strong{max-width:60%;font-variant-numeric:tabular-nums}
.kbTile em{white-space:nowrap}
.kbHero strong{white-space:nowrap;font-size:12px;color:#ecc77f}
.kbDetail p{color:#f1e3c6;margin:6px 0}
.kbLink{width:100%;min-height:37px;gap:6px;border-bottom:1px solid #473a29;text-align:left;touch-action:pan-x pan-y}
.kbLink svg,.kbLink canvas{width:25px!important;height:25px!important;flex:none}
.kbLink small{color:#e5c58a;font-size:11px}
.kbPlan{margin-top:4px;color:#f3d692}
.kbPlan.ok{color:#92e1a0}
.kbBody [data-supply]:enabled,.kbBody [data-learn-plan]:enabled{color:#ffe8b3;background:linear-gradient(#884128,#50271b);border-color:#be8d50}
.kbJobs:has([data-bjob=plans]){gap:2px}
.kbJobs:has([data-bjob=plans]) button{padding:1px}
.kbBlank{grid-column:1/-1;text-align:center;color:#c6b69d;font-size:13px;padding:18px 8px}
.kbBlank b{display:block;font:600 16px var(--serif);margin-bottom:8px;color:#f0cf8a}
@container khMenu (max-width:690px){
 .kbTabs{gap:3px;font-size:11.5px}
 .kbTabs button{font-size:12px;padding:0 6px}
 .kbTools .btn,.kbJobs button{padding:2px;font-size:11.5px}
 .kbBody{grid-template-columns:minmax(0,1.42fr) minmax(215px,1fr)}
 .khFGrid.kbGrid{gap:6px 4px;grid-template-columns:repeat(auto-fill,minmax(60px,1fr))}
 .kbDetail,.kbHero small,.kbHint{font-size:11.5px}
}
@container khMenu (max-width:555px){
 .kbTabs button{padding:0 3px}
 .kbTabs b{margin:0;font-size:11px}
 .kbTabs span{gap:1px;margin:0}
 .kbTabs i{display:none}
 .kbTabs .gold{max-width:74px}
 .kbTabs{justify-content:space-between}
 .kbTools{gap:2px}
 .kbTools .btn{font-size:11px}
}
</style>`);
