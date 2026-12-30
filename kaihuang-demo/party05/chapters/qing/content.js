// 所有画面坐标是以原画中心为基准的脚点。地形、任务和战斗均使用世界坐标。
// 街上的人。据点里发任务的那五位写在 chapters/posts/book-qing.js，不在这里重复。
const QFolk={
 bridge:[[556,221,'渡客','priest','zhong'],[632,197,'南来客 · AI','mage','elf']],
 seal:[[363,142,'哨长 贝恩','paladin','human'],[254,267,'向导 铜须','hunter','dwarf'],[624,194,'药师 薇尔','priest','elf'],[517,292,'山岚 · AI','warrior','dwarf']],
 star:[[611,193,'泽尉 屈衡','warrior','zhong'],[249,255,'渡船人','hunter','kuafu'],[482,134,'渡口信使','rogue','qingqiu'],[536,301,'云笙 · AI','mage','zhong']],
 village:[[633,201,'药师 薇尔','priest','elf'],[345,144,'渡口巡卫','warrior','zhong'],[518,281,'流萤 · AI','mage','elf']],
 fog:[[634,174,'守灯人','priest','zhong']],
 pass:[[505,166,'关卫','warrior','zhong'],[178,195,'军需官','rogue','human']],
 east:[[293,171,'信使','hunter','human'],[166,180,'驿卒','warrior','zhong']],
 altar:[[562,210,'夜雨 · AI','mage','elf'],[495,262,'南星 · AI','warrior','human'],[284,267,'朝露 · AI','priest','elf'],[395,302,'小川 · AI','paladin','dwarf']]
};
const QSpawn={bridge:[432,201],seal:[432,203],star:[432,207],reed:[431,206],shoal:[368,214],deer:[426,195],bamboo:[413,164],fog:[427,209],bay:[354,193],gate:[430,206],pool:[343,207],sub:[321,219],east:[423,179],snake:[414,204],altar:[435,232],pass:[434,206],village:[433,216]};
const QClasses={hunter:'猎人',warrior:'战士',paladin:'圣骑士',priest:'牧师',rogue:'盗贼',mage:'法师',warlock:'术士'};
