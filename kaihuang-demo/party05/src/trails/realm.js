let twRealm='ruins';
// 长图分区映射回原副本的首领关卡，沿用机制和逐场掉落。
const TW_BOSS_STAGE={7:1,12:3,15:4};
function twBossName(id,zone){
 const st=DUNGEON[id].stages[TW_BOSS_STAGE[zone]];
 return st.bn||MOB[st.boss].n.split(' · ').pop()
}
const twRealmDefs={
 ruins:{names:{2:'破碎广场'},fork:['上山','过河'],win:'星台封印'},
 xiong:{names:{2:'焚林隘口',6:'赤羽岭',7:'毕方火巢',8:'镜泽渡口',11:'沉木滩',13:'飞瀑潭',14:'九曲汀洲',15:'九婴深泽'},fork:['穿林','渡泽'],win:'凶泽归静'},
 xuangong:{names:{2:'玄水宫门',6:'漆玉石庭',7:'蛊雕殿',8:'幽灯回廊',11:'守药台',13:'照影水榭',14:'长明殿',15:'不死药坛'},fork:['入宫','入内庭'],win:'玄宫解咒'},
 liubo:{names:{2:'残帆滩',6:'听雷礁',7:'夔鼓台',8:'珊瑚浅海',11:'暗流隘口',13:'断龙骨',14:'蓝渊石阶',15:'鲲游深渊'},fork:['登礁','潜海'],win:'沧海息潮'},
 tiangui:{names:{2:'冰川谷口',6:'冰脊关',7:'巴蛇冰窟',8:'云巅雪道',11:'天门关',13:'风雪台',14:'北极天阶',15:'九凤云台'},fork:['过冰谷','登天门'],win:'天门破晓'}
};
for(const id of KS_DG){
 const d=twRealmDefs[id],st=DUNGEON[id].stages;
 d.boss=[7,12,15].map(z=>twBossName(id,z));
 if(id!=='ruins')d.names[12]=st[3].n;
 if(id!=='ruins')for(const z of [3,4,5,9,10])d.names[z]=KS_FORKS[id][z<6?0:2].lanes[z<6?z-3:z-9].n
}
function twLane(z){return twRealm==='ruins'?twBranch[z]:twRealmDefs[twRealm].names[z]}
function twRealmName(){return DUNGEON[twRealm].n}
