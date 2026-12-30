// 五人本的地面、提示和地图都由当前这张新图画（live/ 和 preview/），这里只是渲染器的入口。
function sceneFiveMap(G) {twScene(G)}
function drawFiveGround(c,G) {if(G.tw)twGround(c,G)}
function fiveHint(c,G) {if(G.tw)twHint(c,G)}
function drawFiveMap(c,G,big) {if(G.tw)twMini(c,G,big)}
