/* 猲狙 · 四足循环及扑咬。局部坐标以 100 为一身长，脚点为原点。 */
(()=>{
'use strict';
const T=Math.PI*2, {sin,cos,min,max,abs,pow,atan2,hypot}=Math;
const clamp=x=>max(0,min(1,x)), smooth=x=>{x=clamp(x);return x*x*(3-2*x)}, mix=(a,b,t)=>a+(b-a)*t;
const memo=new Map;
function shape(str){let d=memo.get(str);if(!d){d=new Path2D(str);memo.set(str,d)}return d}
function baseWolfPose(mode,p){
  const idle=mode==='idle',run=mode==='move',hit=mode==='attack',fall=mode==='death';
  const a=T*p, wave=sin(a), beat=sin(a*2), M=(a,b)=>smooth((p-a)/(b-a)), span=(a,b,c,d)=>M(a,b)-M(c,d);
  const wind=hit?span(0,.265,.29,.475):0, strike=hit?span(.302,.505,.565,.865):0,
    jaw=hit?span(.2,.47,.51,.615):0,stomp=hit?span(.545,.691,.705,.963):0;
  const recoil=fall?span(0,.135,.155,.414):0, drop=fall?M(.18,.51):0,
    rest=fall?M(.22,.557):0, thud=fall?span(.534,.60,.605,.733):0;
  const r=run?1:0, w=idle?1:0,breath=w*wave,cast=run?cos(a-.70):0;
  // 脊柱双峰，前后着地相差半拍。远近两侧的足尖接地高度按俯视投影分开。
  const ha=run?cos(a-1.0):0,fa=run?cos(a-4.05):0;
  const up=run?(-51+48*cos(2*a-1.9)):0;
  const hip=[409-22*wind-42*strike-25*recoil-38*drop+42*cast,512+up+42*ha+9*breath+48*wind-61*strike-34*recoil+262*drop-13*thud];
  const neck=[827-85*wind+63*strike+18*stomp-101*recoil-27*rest-25*cast,512+up+44*fa+19*breath+87*wind-127*strike+59*stomp-124*recoil+281*rest-16*thud];
  const head=[neck[0]+205+15*breath+25*wind+82*strike-29*recoil+15*rest+24*fa,neck[1]-5+10*w*(wave-.21*beat)+18*wind-17*strike+14*stomp-58*recoil-2*rest-25*thud+17*fa];
  const nod=.043*w*(wave-.27*beat)+.062*fa+.083*wind-.103*strike+.09*stomp-.338*recoil+.032*rest-.057*thud;
  const blink=idle?span(.624,.661,.672,.705):0;
  const eye=fall?M(.03,.12):blink;
  const ear=idle?-.24*span(.15,.185,.20,.24)+.12*span(.21,.241,.247,.3)-.07*wave:run?-.16+.125*sin(2*a-.3):-.39*wind-.23*strike-.43*rest-.21*recoil;
  const tail=idle?.20*wave+.053*beat:run?-.37+.38*cos(a-.32):hit?-.28*wind-.57*strike+.14*stomp:.29*recoil-1.29*M(.28,.665)+.11*span(.664,.708,.71,.80);
  let feet=[];
  for(let i=0;i<4;i++){
    const f=i&1,far=i<2;
    let x=[555,1291,158,1008][i],y=[843,871,884,978][i],scale=[.59,.67,.665,.969][i],turn=0;
    if(run){
      const q=(p-[.87,.415,.034,.562][i]+1)%1, stance=f?.331:.34, swing=clamp((q-stance)/(1-stance));
      const anchor=(f?934:385)+(far?-50:44);
      const reach=1455*stance;
      if(q<stance)x=anchor+reach*(.5-q/stance);
      else {
        // 回收时先蹬伸再收爪，支撑相足尖保持在地面。
        x=anchor+reach*(smooth(swing)-.5)-(f?93:86)*sin(T*swing);
        y-=(f?202:181)*pow(max(0,sin(Math.PI*swing)),1.36);
        turn=(f?1.00:.94)*sin(Math.PI*swing)*(.72+.73*cos(Math.PI*swing))-.33*pow(max(0,sin(Math.PI*swing)),1.8)*swing;
      }
      y+=far?14:(f?-5:66);
    } else if(hit){
      if(f){
        const airborne=far?span(.268,.427,.527,.704):span(.302,.49,.54,.649);
        x+=(far?-24:13)*wind+(far?-60:276)*strike+49*stomp;
        y-=(far?185:275)*airborne;
        turn=airborne*(-.28+.48*stomp);
      } else {
        const kick=far?span(.30,.506,.628,.834):span(.389,.55,.65,.829);
        x-=(far?263:112)*kick;
        y-=(far?132:196)*kick;
        turn=.65*kick;
      }
    } else if(fall){
      const sprawl=M(f?.14:.21, f?.554:.486);
      x=mix(x,[242,1030,80,1137][i],sprawl)+(f?-116:68)*recoil;
      y=mix(y,[877,909,962,975][i],sprawl)-(f?202:47)*recoil-(f?32:22)*thud;
      turn=[.17,-.03,.26,.08][i]*sprawl+(f?.72:.2)*recoil;
    }
    feet.push({x,y,scale,turn,far,f});
  }
  return {hip,neck,head,nod,eye,ear,tail,feet,jaw,wind,strike,stomp,recoil,rest,thud,breath,run,fa,drop};
}
function wolfPose(mode,p,weight=1){
  const pose=baseWolfPose(mode,clamp(p));
  if(mode==='move'&&weight<1){
    const still=baseWolfPose('idle',0),t=clamp(weight);
    for(const key of ['hip','neck','head'])for(let j=0;j<2;j++)pose[key][j]=mix(still[key][j],pose[key][j],t);
    for(const key of ['nod','eye','ear','tail','fa'])pose[key]=mix(still[key],pose[key],t);
    for(let i=0;i<4;i++)for(const key of ['x','y','turn'])pose.feet[i][key]=mix(still.feet[i][key],pose.feet[i][key],t);
  }
  return pose;
}
khRigBank.wolfPose=wolfPose;
khRigBank.drawWolf=function drawWolf(c,img,mode,p,weight=1){
  const {hip,neck,head,nod,eye,ear,tail,feet,jaw,wind,strike,stomp,recoil,rest,thud,breath,run,fa}=wolfPose(mode,p,weight);
  const ink='#281a2b', rim='#38233a', dark='#393044',shadow='#43394f',slate='#615973',ash='#8b8294',white='#ffe8c8';
  const path=(s,col,w=0,k=ink)=>{let d=typeof s==='string'?shape(s):s;if(col){c.fillStyle=col;c.fill(d)} if(w){c.strokeStyle=k;c.lineWidth=w;c.stroke(d)}};
  const at=(x,y,rot=0,sx=1,sy=sx)=>{c.save();c.translate(x,y);if(rot)c.rotate(rot);c.scale(sx,sy)};
  const end=()=>c.restore();
  const art=(s,x,y,w,h)=>{c.save();c.clip(shape(s));c.drawImage(img,x,y,w,h,x,y,w,h);end()};
  const part=(x,y,a,X,Y)=>{at(x,y,a);c.translate(-X,-Y)};
  const bone=(u,v,l,sx=1)=>{const dx=v[0]-u[0],dy=v[1]-u[1];at(u[0],u[1],atan2(-dx,dy),sx,hypot(dx,dy)/l)};
  c.save();c.scale(1/14.26,1/14.26);c.translate(-766, -978);c.lineJoin='round';c.lineCap='round';
  function limb(i){
    const {x,y,scale,turn,far,f}=feet[i];
    const shoulder=f?neck:hip;
    const low=far?'#30263a':dark,mid=far?'#463b51':slate,lit=far?'#61536a':ash;
    const u=[shoulder[0]+(far?44:-3)+(f?-8:0),shoulder[1]+(far?-10:26)];
    const v=[x+scale*106*sin(turn),y-scale*106*cos(turn)];
    if(!f) {
      const paw=[...v];
      const rock=1-rest;
      v[0]+=rock*(far?-30:32)*cos(turn);
      v[1]-=rock*(far?74:116)*(1-.7*wind);
      bone(v,paw,120,far?.78:.95);
      path('M-55 -18 Q-83 28 -67 73 L-89 141 Q-31 193 55 166 Q48 124 52 83 Q48 32 68 -15 Z',low,15);
      path('M-45 -12 Q-62 8 -56 65 L-64 122 Q-43 96 -31 87 L-42 119 Q-14 94 15 82 L34 22Z',mid);
      path('M-48 3 Q-57 42 -47 60 Q-40 44 -2 20Z',lit);
      end()
    }
    const ax=v[0]-u[0],ay=v[1]-u[1],d=max(1,hypot(ax,ay));
    const l1=(f?174:161)*(far?.87:1),l2=(f?268:222)*(far?.88:1);
    const l=clamp((l1*l1-l2*l2+d*d)/(2*d*d)),reach=l1*l1-pow(d*l,2);
    const knee=Math.sqrt((reach+Math.hypot(reach,3180))*.5);
    const bend=(f?1:-1)*min(151,knee)*(1-.48*rest);
    let b=[u[0]+l*ax-ay/d*bend,u[1]+l*ay+ax/d*bend];
    if(rest>.01){
      b[0]=mix(b[0],f?u[0]-11:u[0]+26,rest);
      b[1]=mix(b[1],f?881:869,rest)
    }
    const thick=(far?.72:1)*(f?1:.97);
    // 前臂和跗节
    bone(b,v,257,thick);
    path('M-68 -6 Q-113 98 -77 164 Q-62 202 -71 250 Q-35 279 56 270 Q68 224 79 197 Q103 151 84 77 Q76 15 55 -19 Z',low,15);
    path('M-73 -7 Q-72 89 -39 162 L-40 122 Q2 202 -46 264 L24 263 Q39 241 64 238 L49 246 L71 242 Q58 157 76 143 Q101 48 40 -9 Z',mid);
    path('M-71 0 Q-81 55 -41 100 L-54 58 Q-19 92 -23 149 Q-9 78 1 58 L-15 84 Q-11 46 -40 10 Z',lit);
    path('M-56 249 Q-24 194 -31 156 Q-18 195 -21 209 Q-9 192 7 180 L-11 213 Q19 194 62 196 L40 205 Q57 201 73 216 L56 223 L35 244 L-20 259Z',low);
    end();
    // 足和爪
    at(x,y,turn,scale);c.translate(-1007,-977);
    path('M906 860 Q928 801 993 816 Q1048 788 1095 830 Q1155 826 1189 895 Q1202 931 1190 965 L1156 931 L1115 978 L1060 949 L1026 978 L954 957 L892 945 Q871 912 906 860Z',low,11);
    art('M902 878 Q911 844 941 826 Q968 814 989 826 Q1038 793 1080 832 Q1159 820 1190 885 L1209 991 L883 992 L877 911 Z',869,788,350,208);
    if(far)path('M903 872 Q948 807 991 832 Q1059 790 1089 844 Q1160 839 1189 921 L1168 939 L1130 936 L1070 955 L998 940 L936 956 L892 923Z','#180e264f');
    end();
    // 上臂、前胸和后腿
    bone(u,b,185,thick);
    if(f)c.scale(-1,1);
    path('M-102 -37 Q-137 25 -104 126 Q-105 195 -86 216 Q-78 228 -51 244 L-62 219 Q-20 269 53 236 L35 228 Q80 226 124 179 L102 183 Q137 150 119 105 Q135 22 67 -44 Z',low,14);
    path('M-63 17 Q-122 101 -65 209 Q-22 215 14 184 L-4 218 Q112 181 115 73 Q94 30 91 18Z',mid);
    path('M-94 39 Q-120 125 -78 171 L-82 130 Q-62 107 -13 94 Q-23 84 -75 92 L-44 72 Q-13 34 58 45 Q-10 -18 -94 39Z',lit);
    path('M-68 196 Q-8 167 30 95 Q3 166 11 193 Q68 176 101 138 Q55 235 -44 228Z',low);
    end();
    // 跟腱高光与肘关节保持相连。
    if(!far){
      bone(b,v,257,thick);
      path('M-62 -44 Q-67 -15 -43 8 Q-20 17 13 54 L-2 26 Q39 32 69 71 Q77 24 24 -16 Q-57 -42 -62 -44Z',mid);
      path('M-58 -49 Q-36 -25 6 -26 Q72 -29 68 23 L54 12 Q42 -1 4 0 Q-49 -4 -58 -49Z',lit);
      end();
    }
    if(!f && rest<1){
      at(v[0],v[1],.20,thick);
      c.globalAlpha*=1-rest;
      path('M-71 1 Q-82 -61 -46 -79 Q-19 -94 14 -91 L74 -71 L52 -36 Q1 8 -36 55 L-50 47Z',low);
      path('M-66 6 Q-72 -52 -27 -69 Q27 -57 59 -72 Q43 -45 -1 -39 L-32 -7 L-38 -27Z',mid);
      path('M-70 -12 Q-66 -48 -44 -62 L-25 -57Z',lit);
      end();
    }
  }
  limb(0);limb(1);
  part(388+hip[0]-409,433+hip[1]-512,tail,388,433);
  path('M405 420 Q320 416 290 372 Q277 328 364 321 Q467 293 457 196 L439 224 Q425 52 234 70 Q318 110 265 135 Q102 103 61 327 Q96 267 131 254 Q58 341 137 420 L148 381 Q221 545 405 434Z',shadow,15);
  art('M413 419 Q306 414 290 368 Q282 342 371 330 Q467 290 468 166 Q461 194 449 196 Q425 42 152 55 Q270 68 289 106 Q298 135 259 131 Q83 110 44 279 L42 391 L149 478 Q286 559 413 440Z',38,46,438,481);
  end();
  const torsoA=atan2(neck[1]-hip[1],neck[0]-hip[0]);
  at(hip[0],hip[1],torsoA,hypot(neck[0]-hip[0],neck[1]-hip[1])/418,1);c.translate(-409,-512);
  path('M289 575 Q298 488 376 420 Q409 369 502 384 L472 340 Q535 365 595 334 Q691 300 855 417 Q972 473 933 582 Q877 675 782 687 L739 649 L683 668 L666 641 Q633 616 578 597 Q487 588 382 642 L308 629 Z',shadow,16);
  art('M289 575 Q279 520 354 427 Q422 354 484 373 L461 318 Q520 357 595 334 Q702 310 848 409 Q915 475 922 573 L865 612 L702 638 L661 610 Q565 554 498 602 L367 611 Z',271,306,665,359);
  end();
  limb(2);limb(3);

  // 髋与肩的毛束自然衔接四肢。
  part(hip[0],hip[1],torsoA*.4,409,512);
  path('M269 605 Q276 493 399 406 Q431 373 491 392 Q568 404 631 538 Q563 509 529 550 L554 547 Q502 606 420 630 L441 590 Q372 660 289 648 L319 624 Q283 639 236 646Z',shadow);
  art('M273 570 Q281 512 387 411 Q464 341 573 413 L629 553 Q571 531 512 572 L504 552 L420 633 L427 594 Q343 688 254 667 L289 637 L254 644Z',239,344,412,370);
  path('M305 671 Q364 631 368 585 L355 608 Q362 555 416 515 Q383 571 390 611 Q380 652 305 671Z','#b34b3c');
  end();
  part(neck[0],neck[1],torsoA*.6,827,512);
  path('M656 527 Q713 408 826 400 Q952 426 932 563 Q908 589 899 628 Q876 596 827 590 Q784 588 751 642 L723 613 L685 659 L702 608 L661 610 L638 560Z',dark);
  art('M624 455 L760 395 L869 396 L958 481 L930 576 L892 616 Q861 587 821 588 Q779 585 742 648 L728 619 L687 661 L697 622 L663 606Z',611,379,369,305);
  end();
  // 颈鬃覆盖颈椎转动时露出的喉部。
  at(neck[0],neck[1],atan2(head[1]-neck[1],head[0]-neck[0]),hypot(head[0]-neck[0],head[1]-neck[1])/205,1);
  path('M-100 -149 Q-41 -195 96 -166 Q196 -143 258 -98 L265 103 Q197 141 129 152 L147 125 Q99 146 83 157 L108 110 Q91 114 70 128 Q131 26 30 -29 Q-24 -62 -100 -149Z','#502132',13);
  path('M-38 -120 Q9 -125 40 -126 Q110 -129 225 -61 L174 95 Q90 44 99 15 Q49 -54 28 -70Z','#87272c');
  path('M145 41 Q220 56 215 89 Q162 88 100 143 L122 91 Q96 115 89 117 Q123 52 145 41Z','#782127');
  end();
  // 颈鬃与后耳分层。后方耳尖先动，再带起脸侧长毛。
  part(head[0],head[1],nod*.36+fa*.05+strike*.091-recoil*.14,1032,507);
  path('M1020 305 Q923 259 843 266 L777 231 Q680 210 622 236 Q694 259 702 302 Q618 292 580 368 Q648 321 704 374 Q766 444 829 434 Q894 498 972 505 L941 581 L1080 522Z','#84282a',13);
  art('M566 401 Q566 304 666 284 Q651 250 590 232 Q673 180 776 235 L844 238 L907 283 L1037 300 L1040 463 Q950 568 858 447 L809 435 Q780 437 749 414 Q658 316 566 401Z',550,175,533,396);
  end();
  part(head[0],head[1],nod,1032,507);
  part(1297,354,ear*.72+.09*breath,1297,354);
  path('M1234 343 Q1283 293 1300 191 Q1370 307 1351 422Z',ink,13);
  art('M1214 330 L1296 157 L1350 165 L1380 440 L1321 446 L1230 388 Z',1208,148,190,330);
  end();
  // 额骨在后耳前。
  path('M1173 302 Q1263 323 1302 377 L1342 421 L1329 455 L1216 385Z','#8c272e',10);
  // 先画下颌和舌，再把上颚与牙盖在前面。
  const opening=jaw*.636+recoil*.21+max(0,breath)*.043+(run?.103*clamp(weight):0)+.067*fa;
  part(1161,595,opening,1161,595);
  path('M1156 564 Q1232 585 1289 606 Q1361 628 1393 626 Q1398 683 1353 685 L1327 694 Q1248 646 1166 649 Q1122 660 1108 670Z','#321526',15);
  path('M1156 573 Q1252 610 1300 619 L1382 631 Q1380 664 1333 664 Q1212 622 1151 641Z','#7c2932');
  path('M1192 615 Q1248 608 1298 641 Q1344 651 1353 658 Q1331 674 1298 665 Q1229 631 1184 641Z','#e96461');
  path('M1175 629 Q1253 625 1322 662 Q1361 665 1394 639 Q1371 714 1310 688 L1285 673 Q1232 656 1204 656 L1217 664 L1141 663Z','#c7a798',10);
  path('M1335 660 Q1357 645 1351 616 L1374 645 L1361 666Z',white,7);
  end();
  path('M975 552 Q910 405 999 245 Q1113 203 1258 333 L1371 428 Q1421 467 1397 526 L1471 579 Q1468 628 1419 645 L1391 698 L1387 655 L1360 649 L1323 692 L1315 637 Q1238 609 1131 647 L1072 656 L1023 654Z','#341824',13);
  art('M801 90 L978 64 L1192 224 L1262 321 L1290 359 L1386 415 L1440 427 L1426 521 L1493 571 L1464 667 L1390 714 L1373 702 L1374 661 L1353 671 L1302 706 L1317 641 Q1304 608 1265 609 Q1228 604 1208 615 L1250 634 L1208 636 Q1138 661 1130 709 L1111 674 L1117 644 L1080 657 L1089 637 L1040 650 L1041 632 L976 641 L945 667 L956 627 L923 637 L946 556 L979 515 Q913 520 829 443 L823 308 L878 278 Q809 219 789 122Z',781,62,730,670);
  // 耳朵独立转动，下面接一束火红的侧鬃。
  path('M1025 216 Q1095 190 1178 254 L1210 323 Q1206 382 1226 421 Q1190 400 1147 392 L1173 413 L1080 393 Q1060 332 1025 299 Z','#a62a28');
  path('M982 140 Q1025 187 1103 215 Q1199 258 1214 320 Q1186 281 1143 270 Q1088 238 1039 229 L1053 248 Q989 213 982 140Z','#b9372c');
  path('M1052 266 Q1134 299 1202 388 Q1164 366 1128 360 L1151 388 Q1100 367 1064 313Z','#7b2529');
  // 闭眼时遮掉瞳仁，以一根眼睑线收住表情。
  if(eye>.001){
    c.save();c.globalAlpha*=eye;
    path('M1253 486 Q1296 504 1336 530 Q1339 561 1304 558 Q1259 555 1253 486Z','#672531');
    path('M1253 509 Q1294 562 1340 535 Q1293 581 1253 509Z',ink,7);
    end();
  }
  part(1134,405,ear,1134,405);
  path('M1065 377 Q1064 300 1092 224 Q1112 277 1184 344 L1203 420 Q1124 387 1113 390 L1130 422 Z','#3b2036',10);
  art('M1041 344 Q1051 263 1089 214 L1109 223 L1214 381 L1229 437 L1173 423 L1099 386 L1136 437 L1061 415Z',1026,202,231,274);
  end();
  path('M1074 419 Q1124 450 1192 428 L1172 443 Q1208 439 1221 461 L1154 445 L1123 451 Q1098 449 1074 419Z','#9c2626');
  end();
  end();
};
})();
;
