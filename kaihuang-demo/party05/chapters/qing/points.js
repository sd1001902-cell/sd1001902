const QW=7680,QH=8192;
const QPts=Object.fromEntries([["bridge","南境长桥",782,861,10],["seal","封星水寨",232,724,10],["star","逐星渡口",1193,742,10],["reed","千顷芦荡",721,726,11],["village","听雨村",1133,562,12],["shoal","镜湖浅滩",372,580,12],["deer","白鹿坡",192,417,13],["bamboo","黑竹林",1376,396,15],["fog","雾隐岛",426,342,15],["bay","珠蟞湾",427,220,16],["gate","沉星古城",820,394,16],["snake","万蛇谷",1313,201,18],["pool","龙眠潭",155,223,18],["pass","黑水关",444,96,19],["east","东境古道",1234,77,19],["altar","北泽古祭坛",853,60,20],["sub","水下旧街",820,394,16]].map(([id,n,ax,ay,lv])=>[id,{id,n,ax,ay,lv,x:(ax-768)*5,y:(ay-512)*8}]));
const QAll=Object.values(QPts).filter(x=>x.id!=='sub');
function QXY(id,sx=432,sy=200){const p=QPts[id];return {x:p.x+(sx-432)/.85,y:p.y+(sy-200)/(.85*.62)}}
function QNear(x,y){let d=Infinity,r;for(const p of QAll){const k=(p.x-x)**2+(p.y-y)**2;if(k<d){r=p;d=k}}return r}
