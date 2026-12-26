let twRealm='ruins';
const twRealmDefs={
 ruins:{names:{2:'破碎广场'},fork:['上山','过河'],win:'星台封印'},
 xiong:{names:{2:'焚林隘口',6:'赤羽岭',7:'毕方火巢',8:'镜泽渡口',11:'沉木滩',12:'白芦浅滩',13:'飞瀑潭',14:'九曲汀洲',15:'九婴深泽'},fork:['穿林','渡泽'],win:'凶泽归静'},
 xuangong:{names:{2:'玄水宫门',6:'漆玉石庭',7:'蛊雕殿',8:'幽灯回廊',11:'守药台',12:'沉香别院',13:'照影水榭',14:'长明殿',15:'不死药坛'},fork:['入宫','入内庭'],win:'玄宫解咒'},
 liubo:{names:{2:'残帆滩',6:'听雷礁',7:'夔鼓台',8:'珊瑚浅海',11:'暗流隘口',12:'巨贝湾',13:'断龙骨',14:'蓝渊石阶',15:'鲲游深渊'},fork:['登礁','潜海'],win:'沧海息潮'},
 tiangui:{names:{2:'冰川谷口',6:'冰脊关',7:'巴蛇冰窟',8:'云巅雪道',11:'天门关',12:'玄铁长栈',13:'风雪台',14:'北极天阶',15:'九凤云台'},fork:['过冰谷','登天门'],win:'天门破晓'}
};
for(const id of KS_DG){
 const d=twRealmDefs[id],st=DUNGEON[id].stages;
 d.boss=[1,4].map(i=>MOB[st[i].boss].n.split(" · ").pop());
 if(id!=='ruins')for(const z of [3,4,5,9,10])d.names[z]=KS_FORKS[id][z<6?0:2].lanes[z<6?z-3:z-9].n
}
function twLane(z){return twRealm==='ruins'?twBranch[z]:twRealmDefs[twRealm].names[z]}
function twRealmName(){return DUNGEON[twRealm].n}
