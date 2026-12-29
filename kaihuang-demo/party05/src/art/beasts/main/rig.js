/* 山海行 · 试演主组。原画坐标的关节遮片及兽形矢量图。 */
(()=>{
'use strict';
const {PI,sin,cos,abs,sqrt,min,max,pow,hypot,atan2}=Math,T=2*PI,cl=x=>max(0,min(1,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const meta={},register=(id,type,attack,idle,move,death,fly,ranged,stride,head,hit)=>meta[id]={type,attack,idle,move,death,fly,ranged,stride,head,hit};
register('wolf','赤鬃狼','扑咬',2.4,.54,1.32,0,0,1.02,[92,-102],[144,-82]);
register('bifang','独足火鸟','喙啄',2.4,.66,1.62,0,0,.63,[85,-185],[145,-106]);
register('boar','赤毛山猪','冲撞',1.92,.59,1.38,0,0,.56,[99,-95],[145,-59]);
register('greymane','银鬃头狼','跃扑',2.32,.51,1.63,0,0,.78,[94,-126],[148,-64]);
register('tusk','四角凶牛','冲撞',2.75,.76,2,0,0,.51,[98,-103],[148,-54]);
register('xuangui','鸟喙蛇尾','甩尾',3.04,1.08,1.57,0,0,.31,[99,-127],[148,-64]);
register('fuzhu','四角白鹿','角撞',2.76,.67,1.69,0,0,.96,[85,-163],[149,-68]);
const masks={
boar:{
 origin:[766,935,1274],paint:['#ac2d21','#691b1c','#521928'],bend:125,ax:[644,526],tilt:.12,
 tail:[260,467,'M275 466Q194 464 249 324L280 295 176 252 43 376 152 538 235 526Z'],
 body:'M187 667L202 541 309 418 380 347 428 312 446 223 630 202 592 130 773 60 1060 48 1204 219 1140 487 1061 703 982 816 835 745 634 788 427 744 294 734Z',
 head:[913,450,1164,553,32,'#ad3022','M818 309Q942 395 943 240L1131 315 1156 151 1313 325 1466 570 1402 781 1167 727 1081 700 1004 777 947 741 890 773 915 671 837 554 914 573 869 484 926 495Z'],
 legs:[
 [509,686,463,767,498,863,68,'M403 704L559 734 530 779 614 880 403 881 377 757Z'],
 [1085,707,1115,789,1162,897,77,'M1013 693L1147 700 1314 918 1008 928Z'],
 [376,604,241,765,212,897,90,'M197 432Q306 405 442 471Q569 722 314 754L339 955 90 923 95 579Z'],
 [728,593,769,756,813,929,99,'M582 426 Q712 376 793 493L876 572 847 756 958 957 672 969 686 792 565 652Z']]},
greymane:{
 origin:[764,1005,1500],paint:['#424565','#242439','#1c152a'],bend:222,ax:[760,540],tilt:.17,
 tail:[452,562,'M516 440L444 649 315 711 281 812 48 835 -20 724 21 496 244 455Z'],
 body:'M373 651L448 465 535 376 472 129 638 31 976 -34 1180 4 1256 231 1120 390 1233 501 1195 640 983 777 982 690 789 709 580 692 457 727Z',
 head:[1071,333,1245,342,28,'#a32b24','M909 138L1078 211 1083 149 1194 244 1214 214 1243 59 1362 128 1432 365 1407 467 1228 556 1191 453 1122 424 1044 445 1067 398 1025 375 1106 353 967 261 1036 265Z'],
 legs:[
 [646,638,575,791,676,914,71,'M556 660L713 619 751 783 864 929 582 932 483 784Z'],
 [1118,606,1250,622,1450,715,78,'M1110 695L1200 532 1371 534 1414 488 1560 546 1547 792 1083 776Z'],
 [558,551,314,823,305,954,81,'M316 708Q430 703 377 568L492 454 646 400 Q705 715 471 736L398 788 484 961 131 1002 226 846Z'],
 [876,611,936,827,1010,1001,108,'M748 555Q864 464 983 575L969 744 1002 837 1160 925 1158 1035 880 1036 781 767 715 653Z']]},
tusk:{
 origin:[766,1004,1520],paint:['#813c2e','#482231','#2c182a'],bend:191,ax:[772,555],tilt:.17,
 tail:[335,438,'M356 383L281 506 210 581 0 564 -21 186 317 183 320 406Z'],
 body:'M247 532L303 376 387 332 452 336 488 229 628 220 685 45 956 74 1112 157 1236 381 1179 703 1112 832 1017 911 903 775 721 818 629 751 417 730 255 703Z',
 head:[1063,440,1209,522,29,'#71332e','M1005 467L911 417 948 212 1006 251 1065 91 1194 -27 1304 51 1254 212 1346 267 1336 4 1477 87 1548 341 1539 576 1380 772 1217 783 1214 704 1134 732 1084 683 1095 611 977 662 1035 556 921 559Z'],
 legs:[
 [528,664,500,807,556,936,91,'M442 661L579 721 593 793 682 956 429 956 386 793Z'],
 [1119,724,1207,840,1304,959,97,'M1060 765L1192 678 1429 949 1414 988 1191 984 1121 876Z'],
 [407,544,178,777,144,966,99,'M238 438L360 382 469 411 509 500Q512 626 383 732L267 793 306 987 -14 1000 26 758 106 550Z'],
 [759,570,839,787,892,1001,121,'M663 579Q682 485 756 531L878 585 910 775 1036 988 1032 1031 723 1022 752 865 621 673Z']]},
fuzhu:{
 origin:[659,1154,1158],paint:['#ecdfcd','#ab96a0','#3a283f'],bend:284,ax:[635,688],tilt:.24,
 tail:[323,583,'M297 660L176 639 145 393 340 392 345 568Z'],
 body:'M205 679L326 535 460 506 543 520 646 563 663 432 700 336 886 262 1005 359 965 514 1108 570 1080 702 1001 651 919 695 880 836 564 840 453 807 306 838Z',
 head:[875,347,1097,456,23,'#e2cbaf','M750 340L743 206 781 215 765 182 859 207 824 141 641 0 845 -25 1001 0 1140 128 1206 148 1294 342 1168 427 1258 565 1077 582 955 509 936 458 905 422 964 408 853 376Z'],
 mane:[843,407,'M815 282L776 320 723 329 703 367 627 307 542 305 513 374 582 410 609 456 499 450 511 602 761 575 805 431 871 382Z'],
 legs:[
 [533,764,445,912,590,1097,55,'M436 765L627 798 514 911 660 1098 522 1120 362 903Z'],
 [837,733,1020,708,930,885,46,'M821 740L978 640 1065 683 1040 827 876 934 907 774 817 842Z'],
 [400,678,182,896,130,1133,56,'M222 712L304 580Q442 478 527 668Q512 826 311 870L225 947 202 1153 53 1149 126 837Z'],
 [765,759,829,897,944,1155,60,'M677 700L815 650 879 738 832 865 899 917 1034 1164 865 1178 729 899 668 855Z']]},
xuangui:{
 origin:[768,967,1434],paint:['#35604e','#20353c','#1c172c'],bend:74,ax:[664,622],tilt:.115,
 tail:[264,554,'M253 647L93 616 17 457 90 48 423 75 494 193 351 360 266 371 161 425 310 514Z'],
 body:'M177 687L262 486 413 386 447 278 479 77 918 76 970 273 1075 331 1166 562 1215 725 1051 883 705 899 316 838 289 736Z',
 head:[1100,606,1248,345,35,'#3b5340','M1131 656L1017 735 1021 648 1090 541 1036 499 1055 430 1012 431 1088 358 998 280 1041 283 940 13 1199 46 1408 322 1523 379 1498 504 1280 506 1269 715 1199 801 1017 762Z'],
 legs:[
 [530,800,505,864,532,919,66,'M456 826L552 821 660 933 410 936Z'],
 [1187,765,1215,864,1267,925,87,'M1056 768L1165 675 1332 778 1421 985 1100 983Z'],
 [342,686,249,801,214,937,98,'M164 721L319 642Q436 626 432 752L340 816 344 959 37 968 120 743Z'],
 [851,748,799,836,835,965,118,'M676 901L746 741Q885 599 962 746L907 860 1001 981 667 980Z']]}
};

const paths=new Map;
function path(d){let p=paths.get(d);if(!p){p=new Path2D(d);if(paths.size<300)paths.set(d,p)}return p}
function draw(c,id,a,p,weight=1){
 const A=p*T,M=a==='move'?weight:0,I=a==='idle'?1:a==='move'?1-weight:0,H=a==='attack'?1:0,D=a==='death'?1:0;
 const win=(s,t,u,v)=>sm(s,t,p)-sm(u,v,p),W=H*win(0,.38,.455,.57),K=H*win(.435,.6,.654,.94),L=D*sm(.14,.62,p),R=D*win(0,.13,.15,.36),X=D*win(.51,.595,.61,.77),blink=I*win(.65,.68,.703,.744)+D*sm(.09,.21,p);
 const z=sin(A)*(I+M),bob=M*sin(2*A),idle=z*I;
 const begin=(x=0,y=0,r=0,s=1,t=s)=>{c.save();c.translate(x,y);if(r)c.rotate(r);if(s!==1||t!==1)c.scale(s,t)},end=()=>c.restore();
 const paint=(f,l,w)=>{if(f){c.fillStyle=f;c.fill()}if(l&&w){c.strokeStyle=l;c.lineWidth=w;c.stroke()}};
 const ink='#241629',b=(d,f,l=ink,w=3)=>{let pp=path(d);if(f){c.fillStyle=f;c.fill(pp)}if(l&&w){c.lineWidth=w;c.strokeStyle=l;c.stroke(pp)}};
 const oval=(x,y,r,h,f,l=null,w=2,rot=0)=>{c.beginPath();c.ellipse(x,y,r,h,rot,0,T);paint(f,l,w)};
 const line=(x,y,u,v,f,w)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);paint(null,f,w)};
 const eye=(x,y,r,f='#ffc937',sign=1)=>{begin(x,y,.18*sign,r/10,r/10);b('M-13 -8Q0 -5 13 1Q-3 16 -13 -8Z',blink>.5?ink:f,ink,3);if(blink<.5){oval(1,1,2.3,5,ink);oval(4,-1,1.9,1.9,'#fffce3')}end()};
 c.save();c.lineCap=c.lineJoin='round';
 if(id==='wolf'||id==='bifang'){
   c.scale(3,3);(id==='wolf'?khRigBank.drawWolf:khRigBank.drawBifang)(c,khRigBank.images[id],a,H?(p<.6?.52*p/.6:.52+1.2*(p-.6)):p,weight);end();return;
 }
 if(masks[id]){
  const o=masks[id],deer=id==='fuzhu',shell=id==='xuangui',bull=id==='tusk',alpha=id==='greymane',boar=id==='boar',im=khRigBank.images[id];
  const [ox,oy,len]=o.origin,[F,G,E]=o.paint,[ax,ay]=o.ax;
  const art=d=>{c.save();c.clip(path(d));c.drawImage(im,0,0);end()};
  const pivot=(x,y,r,dx=0,dy=0)=>{begin(x+dx,y+dy,r);c.translate(-x,-y)};
  const dy=(I?sin(A)*-10:0)+M*((shell?9:deer?22:17)*bob-(shell?6:16))+L*o.bend-(deer?47:25)*R-X*17+W*22-(alpha?80:17)*K;
  const dx=-27*W+24*K-39*R-15*L,tilt=(W*.44-(alpha?.28:.18)*K-R*.89+M*bob*.21)*o.tilt+(.025*idle+.025*L);
  c.scale(300/len,300/len);c.translate(-ox,-oy);
  const body=()=>pivot(ax,ay,tilt,dx,dy);
  const leg=i=>{
   let [u,v,m,n,x,y,r,d]=o.legs[i],far=i<2,front=i%2,raised=far&&front&&(alpha||deer),opp=front?1:-1;
   let q=(p+[.5,.06,0,.56][i])%1,s=cl((q-.50)/.50),reach=o.origin[2]*meta[id].stride*.5;
   let baseFront=alpha?1160:deer?905:x,drop=raised?(alpha?217:207):0;
   let fx=mix(x,raised?baseFront:x,M)+M*reach*(q<.5?.5-q*2:sm(0,1,s)-.5)+opp*(L*(deer?194:124)+R*31)+front*K*(alpha?48:42)-front*36*W;
   let fy=y-(M*(deer?178:shell?62:alpha?131:93)*sin(PI*s))+(M||L?drop*(M+L):0)-K*(front?alpha?88:42:23)-front*R*59-22*L;
   if(raised){fx-=L*100;fy+=K*65;if(alpha&&M){fx=max(1117,fx);fy-=47*M}}
   const hx=u+dx-(v-ay)*tilt,hy=v+dy+(u-ax)*tilt;
   const ux=fx-x-(hx-u),uy=fy-y-(hy-v);
   const ang=atan2(uy+y-v,ux+x-u)-atan2(y-v,x-u);
   let rot=(ang>PI?ang-T:ang< -PI?ang+T:ang);
   if(raised)rot*=.48;
   let kx=hx+(m-u)*cos(rot)-(n-v)*sin(rot)-L*opp*23,ky=hy+(m-u)*sin(rot)+(n-v)*cos(rot)-L*(deer?137:72);
   if(D&&!raised){kx=mix(kx,hx+(front?-1:1)*r*.92,L);ky=mix(ky,oy-r*.65-(far?60:12),L);fx=mix(fx,hx+opp*r*2.23,L);fy=mix(fy,oy-18-(far?50:0),L)}
   const rx=kx+fx-x-m,ry=ky+fy-y-n;
   // 分膝绘制，遮挡时用同色脚踝连接，足尖由地面步相约束。
   const jointX=kx+(.36*rx)*(1-L),jointY=ky+(.45*ry)*(1-L);
   const lower=atan2(fy-jointY,fx-jointX)-atan2(y-n,x-m);
   const segment=(u,v,m,n,x1,y1,x2,y2,top)=>{
    const angle=atan2(y2-y1,x2-x1)-atan2(n-v,m-u),factor=hypot(x2-x1,y2-y1)/max(1,hypot(m-u,n-v));
    begin(x1,y1,atan2(y2-y1,x2-x1),max(.25,factor),1);c.rotate(-atan2(n-v,m-u));c.translate(-u,-v);
    c.beginPath();if(top)c.rect(-150,-150,2000,n+164);else c.rect(-150,v-16,2000,1400);c.clip();art(d);end()
   };
   const rj=r*(deer?.56:.65);
   line(hx,hy,jointX,jointY,E,rj*2);line(hx,hy,jointX,jointY,far?G:F,rj*1.8);
   if(!raised&&hypot(ux,uy)>65){line(jointX,jointY,fx,fy-r*.61,E,rj*1.85);line(jointX,jointY,fx,fy-r*.61,far?G:F,rj*1.58)}
   if(L>.07&&!raised){
    let phase=sm(.07,.8,L);
    const angle=atan2(fy-jointY,fx-jointX)-atan2(y-n,x-m),S=atan2(fy-jointY,fx-jointX);
    line(jointX,jointY,fx-cos(S)*r*.4,fy-sin(S)*r*.5-20,E,rj*1.9);
    line(jointX,jointY,fx-cos(S)*r*.4,fy-sin(S)*r*.5-20,far?G:F,rj*1.64);
    pivot(x,y,angle,fx-x,fy-y-phase*r*.59);c.beginPath();c.rect(x-r*1.32,y-r*1.4,r*2.65,r*1.67);c.clip();art(d);end();
    begin(hx,hy,atan2(jointY-hy,jointX-hx),max(.26,hypot(jointX-hx,jointY-hy)/hypot(m-u,n-v)),1);c.rotate(-atan2(n-v,m-u));c.translate(-u,-v);c.beginPath();c.rect(-150,-150,2000,n+168);c.clip();art(d);end()
   }else if(raised||n-v<30){
    let th=atan2(fy-hy,fx-hx)-atan2(y-v,x-u),ratio=hypot(fy-hy,fx-hx)/hypot(y-v,x-u);
    begin(hx,hy,atan2(fy-hy,fx-hx),ratio,1);c.rotate(-atan2(y-v,x-u));c.translate(-u,-v);art(d);end()
   }else{
    segment(m,n,x,y,jointX,jointY,fx,fy,false);segment(u,v,m,n,hx,hy,jointX,jointY,true)
   }
  };
  leg(0);leg(1);
  body();
  const tail=(v,r)=>{pivot(v[0],v[1],r);art(v[2]);end()};
  if(!shell||K<.12)tail(o.tail,(shell?.09:deer?.18:.20)*idle+.27*M*z+.32*W-.45*K-(shell?.35:alpha?-.06:.29)*L);
  // 补绘轮廓内的遮挡区。近侧肩、髋在躯干之后重画。
  oval(ax,ay+20,(shell?354:deer?220:341),deer?90:shell?138:123,G);
  art(o.body);
  if(o.mane)tail(o.mane,.092*idle+.15*M*z-.17*W-.14*K-.54*L);
  end();
  leg(2);leg(3);
  body();
  let [x,y,ex,ey,er,lid,clip]=o.head;
  const nod=(deer?.053:.038)*idle+.052*M*bob+(shell?-.14:deer?.29:.175)*W+(deer?.68:bull?.21:alpha?.08:-.112)*K-.235*R+(deer?.86:shell?.43:bull?.235:alpha?.44:.227)*L;
  if(shell){oval(x+30,y-29,85,108,'#3c5944',ink,9);if(K>=.12){
   const q=sm(.46,.62,p)-sm(.64,.88,p);begin(214,625,.154);c.scale(1+q*1.83,1);
   b('M-28 -26C-44 -85 -5 -148 38 -101Q55 -83 37 -52Q107 -16 195 -28C304 -37 400 -57 469 -163Q461 -91 428 -39L445 -16Q397 63 360 26C214 107 91 91 6 47Z','#28534a',ink,12);b('M8 -23Q140 51 327 -30C237 15 187 3 141 38L99 30 118 57 27 7Z','#7eac62',null);b('M332 25L401 -31 414 -19 418 -44 455 -113Q437 -30 408 -9Z','#ebb460',null);end()
  }}
  if(deer)oval(866,420,84,97,'#d3c2bb');
  pivot(x,y,nod,(shell?-95:alpha?-23:-18)*W+(shell?14:29)*K,14*W+(deer?85:shell?28:24)*L);
  art(clip);
  function close(x,y,r){if(blink>.04){
   begin(x,y,.37,1,blink);oval(0,1,r*1.19,r*.82,lid);b('M-'+r+' -5Q0 17 '+r+' -6',null,ink,10);end()
  }}
  close(ex,ey,er);if(bull)close(1339,537,19);
  if(bull&&H){begin(1290,659,K*.18);b('M-49 -25C-93 42 -17 105 39 62Q77 27 45 -22',null,'#6e291a',27);b('M-49 -25C-93 42 -17 105 39 62Q77 27 45 -22',null,'#ffc24d',15);end()}
  end();end();end();return;
 }


 const gold='#f2ae43',bone='#ffedbc',ice='#a4ffff';
 const twin=id==='jiuying'||id==='tq_xiangliu',drake=/^nt_(dragon|husk|wounded|bat)$/.test(id),croc=id.endsWith('_tuo')||id==='t_tuozi',turtle=/gui$|panmu|zhenyuan/.test(id),gem=id.startsWith('shard'),bee=/jiaochong|fengzi|fengjun/.test(id),crab=id==='daxie';
 const bd=id==='nt_dragon',big=id==='shardmom'||id==='fengjun'||id==='t_tuo',bat=id==='nt_bat',baby=id==='t_tuozi';
 // 主色、暗部、光面、点缀及反光
 const ocean=['#12889a','#143152','#3fd4d9','#d7f7de','#76fff7'],fire=['#c3402d','#65242e','#fc7c30',gold,'#fff3ae'],moss=['#52924e','#193a36','#99c44e','#ebbd5e','#fcf6aa'],sand=['#955938','#472535','#eba752',bone,'#ffd482'],abyss=['#4e4568','#20182f','#837b9f','#e1863c','#ffdb6a'];
 let pal=({tq_xiangliu:['#327762','#172834','#76bd56','#c084f0','#d8ff5b'],nt_bat:['#78304c','#30172e','#d75763',bone,'#ffc64b'],t_tuo:['#727d37','#343231','#b4c265','#ffca67','#ff7435'],t_tuozi:sand,xg_tuo:moss,nt_husk:['#535783','#27213d','#8b9bc8',gold,'#e15364'],nt_wounded:['#514262','#24152d','#8781ae','#d46160','#ffaf60'],panmu:moss,lb_gui:['#397761','#223536','#a6bc58','#fa8846','#ffdf81'],tg_gui:['#425c85','#263452','#51b8ca',gold,'#fadb93'],zhenyuan:ocean,daxie:fire,shard:['#57759f','#273350','#a3dbfc','#62bafb','#c0ffff'],shardmom:['#3c50b6','#1d2151','#779bff','#ff7748','#ffef92']})[id]||abyss;
 const [F,S,V,A1,B]=pal;
 const diamond=(x,y,w,h,f=gold,l=ink)=>{begin(x,y);b('M0 -20L14 0 0 20 -14 0Z',f,l,3);end()};
 function scaleGem(x,y,r,h,f=gold,light=bone,stroke=ink){
  begin(x,y,0,r/12,h/16);b('M-12 0L0 -16 12 0 0 16Z',f,stroke,2.7);b('M-9 0L0 -13 5 -1 0 8Z',light,null);b('M-8 0L0 -12 0 -4Z','#fffdec',null);end()
 }
 function frill(x,y,ang,r,f=V,g=S){
  begin(x,y,ang,r,r);b('M0 1Q-23 -22 -44 -36Q-45 -24 -38 -13L-58 -15Q-42 0 -17 8Z',f,ink,3);b('M-41 -29L-13 -3 -36 -13 -16 6 0 0Z',g,null);end()
 }
 function horn(x,y,ang,k,col=bone,shade='#bf7737'){
  begin(x,y,ang,k,k);b('M-2 4Q-1 -9 -8 -17L-22 -32Q-29 -41 -25 -58Q-22 -43 -9 -37Q15 -20 12 1Z',col,ink,3.5);b('M-23 -46Q-21 -32 -8 -24Q5 -14 0 3L11 0Q12 -20 -7 -33Z',shade,null);b('M-6 -26Q6 -17 7 -10L2 -15Z','#fffcec',null);end()
 }
 function fang(x,y,k,up=0){begin(x,y,0,k,up?-k:k);b('M-5 -2L6 -2Q2 8 -1 14Q-1 7 -5 -2Z',bone,ink,1.75);end()}
 function wyrm(x,y,r,tone,q,jaw,crest=0){
  let [f,s,v,g,u]=tone;
  begin(x,y,r,q,q);
  if(bd){
   horn(-12,-21,-.3,1.38,bone,'#c68534');horn(-23,-8,-.75,.94,gold,'#98452b');
   frill(-29,-6,-.43,.84,'#bc4d33','#511935');
   b('M-17 11Q-25 45 -65 54Q-41 54 -34 47L-41 62Q-3 45 -7 25Z',s,ink,3)
  }
  frill(-17,-15,.16,.86,v,s);
  horn(-9,-24,-.34,.79,g,s);
  if(crest>0){horn(12,-24,.14,.75,g,s);frill(-22,3,-.5,.64,g,s)}
  b('M-40 -16Q-15 -49 16 -29L27 -16Q51 -20 54 -4L48 9 9 6 -9 27 -42 18 -31 7 -52 11Z',f,ink,4);
  b('M-43 -8Q-29 -10 -26 -17Q-12 -7 -23 5L-10 9 10 -1 48 5 -4 23 -31 15 -27 5 -43 8Z',s,null);
  // 铰接下颌
  begin(-6,3,jaw);b('M-2 -1Q16 -7 56 -1L48 12Q21 14 9 29L6 17 -11 23 -17 0Z',s,ink,4);
  b('M1 1L53 0 41 8Q28 5 7 15Z','#aa3444',null);b('M5 13Q33 6 48 7L43 14 28 15 16 24 18 16 4 19Z',g,ink,2);
  for(let h=0;h<3;h++)fang(46-h*12,3,.62,h>=0);end();
  b('M-10 4L4 -11 18 -7 34 -15Q58 -19 54 1L42 7 19 3 7 6Z',v,ink,3);
  b('M-34 -19Q-7 -41 13 -26L-1 -22 -9 -13Z',v,null);
  b('M-23 -29L-11 -24 -2 -23 -10 -28Z',u,null);
  b('M-22 -13Q-12 -21 14 -6L22 0 -3 -4 -17 4 -11 -5Z',s,null);
  eye(2,-12,12,u);fang(36,4,.96);fang(23,4,.62);
  b('M34 -9Q39 -13 46 -8L39 -5Z',ink,null);b('M26 -11L40 -15 31 -11Z',bone,null);
  if(crest)scaleGem(19,-26,5,8,g,u);
  if(bd){
    b('M-42 -26Q-18 -43 14 -28L5 -22 -23 -25 -6 -10 -27 -15Z','#c5853e',ink,2.5);
    b('M-34 -27Q-18 -35 2 -28L-22 -27 -19 -21Z','#ffdf88',null);
    b('M30 -16L40 -24 40 -13 49 -14 53 -5 45 -10 37 -7Z',g,ink,2);
    b('M-26 9Q-20 17 -15 11L-19 27 -31 25 -51 38 -36 17Z',f,ink,2)
  }
  end()
 }
 function ribbon(points,r0,r1,tone,spines=false){
  let a=[],b1=[],light=[],shade=[],angles=[],n=points.length;
  for(let j=0;j<n;j++){
   let [x,y]=points[j],u=points[max(j-1,0)],v=points[min(j+1,n-1)],t=atan2(v[1]-u[1],v[0]-u[0]),r=mix(r0,r1,j/(n-1));
   const pos=k=>[x+sin(t)*k*r,y-cos(t)*k*r];a.push(pos(1));b1.push(pos(-1));light.push(pos(.52));shade.push(pos(-.44));angles.push(t)
  }
  const fill=(ls,f,l,w=2.7)=>{c.beginPath();ls.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath();paint(f,l,w)};
  if(spines)for(let j=2;j<n-1;j+=3){
   begin(...a[j],angles[j]);b('M-4 4L-7 -9 9 5Z',tone[3],ink,1.85);end()
  }
  fill(a.concat([...b1].reverse()),tone[1],ink,4);
  fill(a.concat(shade.reverse()),tone[0]);fill(a.concat(light.reverse()),tone[2]);
  for(let j=2;j<n-1;j+=3){begin(...points[j],angles[j]);const len=mix(r0,r1,j/(n-1));b('M-2 -6L4 1 -1 8',null,tone[1],1.9);end()}
 }
 const qx=M*2*z+5*W-K*9+R*7,qy=idle*3+M*bob*4+W*7-K*6-R*10-X*5;
 if(twin){
  const water=id==='jiuying',norm=water?.97:1;
  const head=(j)=>{
   let i=j-4,tone=water?(i<0?ocean:i===0?sand:fire):pal,side=i<0?-1:1;
   let wave=sin(A+i*.77)*(I+M),kick=H*win(.36+i*.016,.58+i*.009,.63+i*.012,.92+i*.01);
   const base=[i*5,-39+qy*.33],x=32*i+2.6*wave+(i===0?10:0)+6*M*wave-17*W+kick*(i>-2?38:17)-12*R+L*8,y=-213+32*abs(i)+wave*5+M*8*z-8*W-16*R+kick*(88-15*abs(i))+L*(169-30*abs(i))+7*X;
   let pts=Array.from({length:25},(_,j)=>{let t=j/24;return [mix(base[0],x,t)+sin(t*PI)*(12*sin(2.5*t+1.2*i+z*.45)+side*13-K*18),mix(base[1],y,t)+sin(t*PI)*(-16+L*8)]});
   ribbon(pts,16,8,tone,true);
   begin(x,y,(i<0?-1:1)*(.07*wave+.2*kick+.24*L),i<0?-1:1,1);wyrm(0,0,-W*.31-R*.23+.2*kick,tone,i===0?.55:.39, (.085+.07*wave+kick*.67+W*.26)*(1-L),1);end()
  };
  for(let i of [0,8,1,7,2,6,3,5,4])head(i);
  begin(0,-25+qy*.18,0,1,.92-.2*L);
  for(let j=0;j<2;j++){begin(0,0,0,j?-1:1,1);let col=water?(j?ocean:fire):pal;
   b('M-2 13Q47 -44 103 -39L85 -25Q111 -24 137 -39Q109 31 0 22Z',col[1],ink,4);
   b('M9 13Q49 -32 90 -36L57 -13 123 -30Q76 12 9 13Z',col[0],null);
   b('M19 7L75 -29 59 -12 106 -22 68 -5Z',col[2],null);end()}
  scaleGem(0,-12,20,27,water?gold:A1,water?bone:'#d6a8fc');end()
 }else if(drake){
  const wounded=id==='nt_wounded',flap=(M?sin(A):I?.27*sin(A):0)-W*.45+.5*K+.24*R;
  const wing=side=>{
   let size=bat?1.32:bd?1.36:1;
   begin(bat?0:bd?-9:-21,bat?-87:bd?-135:-121,(side===1?-.09:.09),side*size,size);
   let flight=L*.74+flap*.46+(wounded&&side<0?.24:0);
   begin(0,0,flight,1-L*.42,1-L*.51);
   b('M0 6Q23 -46 64 -63L69 -82 77 -66Q137 -91 174 -38Q127 -56 119 -3Q86 -12 82 28Q44 8 36 39L7 30Z',S,ink,4);
   b('M10 15L73 -57Q131 -86 161 -45Q120 -55 115 -12Q85 -20 77 17Q51 5 33 31Z',bat?'#cb3854':bd?'#972e39':'#655993',null);
   b('M74 -55Q113 -79 146 -54L120 -56 115 -27 103 -41 89 -40 78 -5 64 -24 46 -9Z',bat?'#f36865':bd?'#dd552f':'#998cb7',null);
   b('M4 0Q12 -29 65 -65L68 -79 77 -66 137 -69Q103 -70 81 -58L112 -14 75 -50 79 11 65 -44 36 24 56 -36 11 12Z',V,ink,2.5);
   if(wounded&&side<0)b('M81 21L89 -17 93 1 113 -29 109 -7',S,null);
   if(!bat){
    b('M17 -9L31 -37 40 -32 65 -62 60 -38 51 -37 38 -19 25 -14 13 10Z',bd?'#c16e3c':V,ink,2.2);
    b('M78 -57Q118 -73 145 -60L119 -61 104 -54 96 -56Z',bd?'#ffa345':'#bbc1ee',null);
    b('M81 -40Q105 -27 111 -18L112 -29 120 -33 128 -44 117 -42 110 -32 104 -35 105 -30Z',S,null);
    if(bd){horn(45,-40,.47,.42,bone,gold);horn(104,-67,1.13,.46,bone,gold);scaleGem(65,-52,7,9,'#d9472a',gold)}
   }
   horn(67,-60,.91,.32,gold,'#955023');end();end()
  };
  begin(-K*2+R*-13,(bd?8:-5)+qy+L*(bat?39:bd?30:33));
  if(!bat){
   const pts=Array.from({length:25},(_,j)=>{let t=j/24;return [-23-t*(bd?171:135)+27*L*t,-67-t*(bd?37:18)+36*sin(t*PI)+11*t*z-33*W*t+8*L]});
   ribbon(pts,24,4,pal,true);
   begin(...pts[24],.38+z*.18);b('M8 -2Q-8 -25 -39 -22Q-21 -16 -22 -3L-11 -5 -9 13Z',bd?'#a03425':V,ink,3);b('M-9 -4L-25 -19 -7 -11Z',gold,null);end()
  }
  wing(1);
  const talon=(i)=>{const phase=M*sin(A+(i%2?0:PI)),f=i<2;begin((i%2?35:-38)+(f?15:-8),-68+L*5,(f?.16:-.1)+phase*.39+.65*K+(i%2?-1:1)*L*1.14);
   b('M-20 -15Q-31 15 -8 36L-14 62 10 63 15 22Q35 2 20 -22Z',f?S:F,ink,4);
   b('M-14 -4Q-19 14 7 22L-1 8 13 -6Z',V,null);
   begin(2,49,-.35*phase-L*.8);for(let j=0;j<3;j++){begin(-7+j*10,0,-.35);b('M-6 2Q-1 -12 4 -1L9 18 1 13Z',j===1?bone:A1,ink,2.4);end()}end();end()};
  if(!bat){talon(0);talon(1)}
  begin(0,bat?-64:-83,-W*.16+K*.14+L*.15,bat?.62:1,bat?.74:1);
  b('M-54 -52Q-31 -72 15 -64L52 -37Q69 14 26 49L-7 69 -10 54Q-69 45 -67 -15L-82 -36Z',F,ink,4);
  for(let j=0;j<4;j++){begin(10,j*19-28,0,1-j*.105,1);b('M-48 -12Q-18 -16 3 -3L43 -17 36 4 4 21 -36 9Z',j%2?S:F,ink,2.8);b('M-36 -8L6 0 36 -12 8 7Z',j%2?V:A1,null);end()}
  if(bd||wounded)scaleGem(9,12,12,18,'#ff5526','#ffda84');end();
  if(!bat){talon(2);talon(3)}wing(-1);
  if(!bat){
   let x=(bd?78:42)-23*W+42*K-13*R,y=(bd?-159:-116)-21*W+27*K+41*L;
   ribbon(Array.from({length:13},(_,j)=>{const t=j/12;return [mix(-5,x,t)-7*sin(t*PI),mix(-79,y,t)-12*sin(t*PI)]}),32,19,pal,true);
   wyrm(x,y,-.18*W+.26*K+.31*L,pal,bd?1.28:1,(.14+W*.44+K*.65)*(1-L),1);
   if(bd){
    begin(-17,-98,0,1,1);
    for(let h=0;h<3;h++){begin(-6*h,h*14,.11);b('M-6 -9L-65 -27 -47 -10 -68 -14 -50 5 -13 18 5 4Z',S,ink,3);b('M-52 -20L-15 -10 -28 -7 0 4 -23 6Z',h===0?'#b47449':F,null);end()}
    scaleGem(17,18,14,24,'#d86935','#ffda6a');end()
   }
  }else{
   begin(6,-81+4*idle+K*14,-.08+W*.21);b('M-37 -51L-15 -24 14 -24 46 -55 33 -5Q35 19 4 35Q-33 26 -34 -6Z',S,ink,4);
   for(let d of [-1,1]){begin(d*1,0,0,d,1);b('M10 -23L38 -45 29 -19 18 -10Z',F,null);eye(16,-7,10,B,-1);fang(8,14,.81+K*.42);end()}b('M-26 -19L-11 -33 0 -25 17 -32 29 -17 8 -20 3 -12Z',F,null);b('M-17 4L3 10 24 5 12 20 2 29 -5 17Z',F,null);b('M-8 4L7 3 1 10Z','#f8778a',ink,2);end()
  }
  end()


 }else if(turtle||croc){
  const mother=id==='tg_gui'||id==='zhenyuan',reed=id==='panmu';
  begin(qx*.48,qy*.55+L*27);
  const hind=(j)=>{
   let front=j%2,near=j>1,legPhase=sin(A+(front==near?PI:0))*M,dry=cos(A+(front==near?PI:0))*M;
   begin((front?42:-66)+(near?-10:16),-44,(front?-1:1)*(.25+L*.87)+.64*legPhase-.35*K,near?1:.79,(near?1:.88)*(1-.25*L));
   b('M-16 -15Q-31 -1 -20 17L-12 32 13 28Q31 -14 13 -21Z',near?F:S,ink,4);
   b('M-16 -7Q-2 -17 15 -6L15 3 -6 0 -18 12Z',V,null);
   begin(0,20,max(0,dry)*.57-.63*legPhase-L*.48);b('M-14 0Q2 -9 15 0L26 18Q8 26 -18 20Z',near?F:S,ink,4);
   for(let j=0;j<3;j++){begin(-8+j*10,16,-.23);b('M-4 4Q-1 -11 4 -4L9 7Z',bone,ink,1.9);end()}end();end()
  };
  hind(0);hind(1);
  const tail=Array.from({length:19},(_,j)=>{const t=j/18;return [-37-(turtle?100:146)*t,(turtle?-59:-43)+12*sin(t*PI)-42*t*t+17*z*t-24*W*t+36*L*t]});
  ribbon(tail,turtle?17:24,2,pal,croc);
  if(turtle){
   begin(-4,-84+idle*2,.065*bob+.1*W-.13*K);
   b('M-101 15Q-88 -57 -27 -67Q68 -80 89 -3L98 27Q63 67 -45 58L-101 28Z',S,ink,5);
   for(let j=-1;j<=1;j++){
    begin(j*51,-11+abs(j)*9,j*.32,1-abs(j)*.18,1-abs(j)*.24);
    if(mother||reed)horn(-7,-30,.39,.64+(mother?.2:0),reed?gold:V,F);
    b('M-38 5Q-33 -40 -5 -57Q34 -47 42 9L10 35 -35 31Z',F,ink,4);
    b('M-30 -7Q-28 -32 -7 -49L15 -34 -5 -36Z',V,null);
    b('M-30 9Q-15 -21 0 -23L20 -10 19 7 1 14 -10 6 1 -5 9 0 4 4 12 4 10 -7 1 -11 -17 6 -17 21Z',A1,null);
    end()
   }
   b('M-110 7Q-87 15 -50 7Q-4 20 24 12Q50 2 91 -3L105 19Q45 26 9 42L-61 34 -109 24Z',reed?'#ae7542':'#387c87',ink,4);
   b('M-106 10L-51 10 -23 17 4 23 46 8 89 2 95 10 45 16 5 32 -56 17 -99 20Z',A1,null);
   if(id==='lb_gui')for(let j=0;j<5;j++){begin(-58+j*24,-40-16*sin(j*.8),.03*z);frill(6,-5,.4,.46,'#92bd50','#48603c');end()}
   end();
   const gape=.05+.22*W+.49*K+.04*idle;
   begin(87+19*K-29*W,-91+26*W-10*K+6*idle+46*L,.23*L-.23*R);
   if(mother)wyrm(5,-4,.1,pal,.83,gape,1);
   else {
    frill(-7,-12,.33,.82,V,S);
    b('M-50 26Q-36 -29 -9 -32Q32 -37 43 -7L20 23Q-3 33 -29 40L-20 27Z',F,ink,4);
    b('M-26 -15Q-12 -29 7 -24L27 -11 -3 -16Z',V,null);
    b('M-21 30L-8 11 26 6 16 22Z',A1,null);
    begin(13,8,gape);b('M0 0Q19 2 36 -4L19 12 0 12Z',gold,ink,3);end();
    b('M15 5Q31 -14 39 -9Q57 -7 62 11L48 6 21 12Z',gold,ink,3);b('M27 2L36 -7 50 -1Z',bone,null);eye(7,-7,11,B);end()
   }
  }else{
   begin(-18,-50,0,1.25,.82);
   b('M-90 6Q-65 -47 -23 -50Q43 -57 86 -6L64 21Q18 49 -59 21Z',F,ink,5);
   b('M-62 11Q12 28 75 5L65 20Q-3 46 -62 16Z',A1,ink,3);
   for(let j=0;j<6;j++){begin(-69+j*23,-23-19*sin(j*.62),j*.084);b('M-17 10L-18 -17Q-4 -6 15 3L17 16 5 11 -3 20Z',S,ink,2.5);b('M-15 -10L7 3 -10 3Z',V,null);end()}
   if(big){oval(-34,0,24,28,'#95401c',ink,4);for(let r of [18,10])oval(-34,0,r,r*1.1,null,'#f9c961',3);scaleGem(-34,0,6,8,gold,bone)}
   end();
   begin(70+K*24-W*10,-58+4*idle-W*17+L*27,.13-K*.12-.52*R-.18*W,baby?.85:1,1);
   begin(-8,11,(.07+.025*idle+W*.57+K*.28)*(1-L));b('M-36 1Q11 4 102 -8Q90 22 26 24L-19 30Z',S,ink,4);b('M1 12L91 1Q81 15 51 18L19 18Z',A1,null);
   for(let h=0;h<6;h++)fang(9+h*15,6,.78,1);end();
   b('M-57 5Q-40 -38 0 -43L17 -33 19 -21 64 -12Q87 -26 94 -9L98 4 73 9 56 5 38 10 -8 6 -39 25Z',F,ink,4);
   b('M-29 -23L-7 -39 11 -32 -4 -23 -3 -17 45 -7 -33 -13Z',V,null);
   b('M-20 -12L7 -16 20 -7 -15 -1Z',S,null);eye(0,-14,12,B);
   b('M67 -7Q77 -16 84 -10L78 -5Z',ink,null);
   for(let h=0;h<6;h++)fang(2+h*16,7,h===4?.95:.71);
   end()
  }
  if(turtle&&mother)end();hind(2);hind(3);end()
 }else if(gem||crab){
  const legs=crab?4:big?3:2;
  let y=(gem?-61:-66)+qy+30*L;
  for(let d of [-1,1])for(let i=0;i<legs;i++){
   const phi=M*sin(A+PI*(d+1)*.5+PI*i)*.58;
   begin(d*(44+5*i),y+8,0,d,1);begin(0,0,-.32+i*.22+phi*.36+.38*L);
   b('M-12 -10Q6 -18 44 -31L60 -18 37 1 1 14Z',i%2?S:F,ink,4);
   b('M6 -10L44 -27 51 -21 24 -10Z',V,null);
   begin(43,-18,.22*i-.43+phi-L*.89+W*.31,1,.95-L*.22);
   b('M-9 -9Q7 -19 18 1L25 31 17 28Q13 55 -5 77L-11 28 -16 3Z',F,ink,4);
   b('M-1 -9L13 -1 20 26 11 21 0 39Z',V,null);
   b('M9 23L-5 63 -10 14Z',S,null);end();end();end()
  }
  begin(0,y,0,1,1-.19*L);
  b('M-73 7L-53 -39 -34 -41 -18 -60 21 -54 60 -42 77 0 51 35 20 50 -40 42Z',F,ink,4);
  b('M-67 6L-12 26 60 8 37 33 13 42 -41 35Z',S,null);
  b('M-58 -10L-39 -34 40 -38 58 -14 13 -22Z',V,null);
  if(gem){
   const count=big?5:3;
   for(let j=0;j<count;j++){let f=j-(count-1)/2;
    begin(f*(big?22:36),-20+7*abs(f)+L*18,f*(.4+.07*z+.21*K+.56*L)+.24*R,.94-abs(f)*.12,(1-.2*abs(f))*(big?1.38:1.1)+.07*idle+.29*K-.2*W-.37*L);
    b('M-20 -19L-18 -51 4 -85 21 -40 16 -6 0 5Z',F,ink,4);
    b('M-16 -21L-14 -51 3 -79 5 -44 0 -2Z',V,null);
    b('M-15 -49L2 -76 2 -46Z',B,null);
    b('M-1 0L10 -42 18 -40 14 -8Z',S,null);
    b('M-13 -41L-5 -47 -12 -17Z','#fffdf5',null);end()
   }
   scaleGem(2,big?0:-9,big?26:13,big?36:16,A1,B);
   if(big)scaleGem(3,1,10,19,'#ec621b',bone)
  }else {
   for(let d of [-1,1]){
    begin(30*d,-39,0,d,1);frill(8,23,-1.4,.69,A1,S);
    begin(-10,-13,.07*z+.37*W-.66*L);b('M-9 17Q-15 -16 -28 -28L3 -18Q21 8 6 17Z',V,ink,4);
    eye(-1,-5,12,B);end();end()
   }
   scaleGem(0,-13,17,24,A1,bone);
   b('M-24 9L1 20 34 7 18 28 -13 28Z',S,ink,3);fang(14,14,1);fang(-7,13,.8)
  }
  if(gem)for(let d of [-1,1]){begin(d*34,7,0,d,1);eye(-3,2,11,B,-1);end()}
  end();
  if(crab)for(let d of [-1,1]){
   begin(d*49,y+3,0,d,1);begin(0,0,-.73-.24*W+.55*K+.77*L+.18*z);
   b('M-6 -12L46 -21 55 3 40 22 -7 13Z',F,ink,4);b('M1 -8L41 -16 43 -5Z',V,null);
   begin(51,-4,-.4+K*.57,.97,.97);
   b('M-17 -9Q-15 -51 26 -47L36 -56 37 -43Q61 -45 82 -4L53 -14 42 -9 33 -18 24 -2Q22 25 -4 16Z',F,ink,4);
   b('M-8 -22Q6 -43 26 -42L17 -33 46 -39 65 -21 33 -27 21 -18Z','#ffac66',null);
   begin(5,14,(.13+.39*W+.1*idle-.15*K));b('M-15 -10L14 -21 33 -5 52 -8 70 -19Q66 20 19 20Z',F,ink,4);b('M9 1L39 7 55 -3 32 13Z',V,null);end();end();end();end()
  }
 }else if(bee){
   let size=id==='fengzi'?.81:big?1.08:1;
   begin(qx,-63+qy+L*32+idle*3,-.09+M*.16-W*.29+K*.25+L*.28,size,size);
   function membrane(j){
    begin(2,-21,(-.31+j*.62)+(.76+.38*M)*sin(A*(M?4:6))*(M+I)+.44*W-.3*K-.91*L,.98,j===0?1:.83);
    b('M0 12Q-107 -15 -91 -72Q-72 -110 -29 -66Q-2 -31 0 12Z','#88bdc9',ink,4);
    b('M-6 3Q-80 -14 -87 -55Q-81 -85 -58 -77L-26 -55Z','#c5f4ef',null);
    b('M-18 -13L-58 -54 -70 -49 -86 -58M-55 -51L-45 -64',null,'#5798a8',1.8);end()
   }
   membrane(1);
   begin(-27,-1,.14*z-W*.32-K*1.06+.34*L);
   b('M-73 -15L-126 6 -66 14Z',bone,ink,4);b('M19 -28Q-54 -67 -98 -6Q-71 48 7 31Z','#33203b',ink,4);
   for(let x of [-72,-41]){begin(x,-6);b('M2 -27Q-13 0 -2 28L14 35Q4 7 22 -34Z',gold,null);b('M3 -24L16 -29 11 -15 -1 -10Z',bone,null);end()}end();
   for(let j=0;j<3;j++){
    begin(-26+j*28,11,.36*sin(A+j)*(I+M)-K*.87+.92*L);
    b('M-4 -5L-17 20 3 41 17 32 4 31 -5 17 7 3Z','#52223a',ink,3);end()
   }
   oval(0,-6,44,42,'#51283c',ink,4);
   frill(23,-5,-.5,.83,gold,'#9f4025');membrane(0);
   for(let j of big?[0,1]:[0]){
    begin(38+j*22,-23+j*41,-.19+z*.08+.17*K,big?.91:1,big?.91:1);
    b('M-6 -23Q-4 -58 12 -60M12 -20Q31 -48 47 -43',null,ink,4);
    b('M-36 -1Q-35 -49 18 -36L45 -13 40 17Q-6 44 -24 23Z','#391e36',ink,4);
    b('M-31 -17L-15 -39 14 -33 34 -21 0 -26 -2 -9Z',big?gold:'#853745',null);
    if(big)horn(0,-31,.75,.5,gold,'#cb5d1c');
    eye(18,-5,18,'#ff9237');fang(34,12,1);fang(12,14,.8);end()
   }
   end()


 }else if(id==='t_hundun'||id==='t_taotie'){
  const chaos=id==='t_hundun';
  begin(0,-93+qy+L*39,R*-.3+K*.09+L*.23);
  for(let d of [-1,1]){
   begin(0,0,0,d,1);
   for(let j=0;j<(chaos?3:2);j++){
    begin((chaos?44:59)+28*j,(chaos?18:29)-j*14,.33+j*.32+M*.64*sin(A+PI*j+PI*d*.5)-K*.41+L*d*.5,1,1-.3*L);
    b('M-11 0L18 -9 32 27 21 42 27 68 2 69 -17 36Z',chaos?'#a53539':'#28675f',ink,4);
    frill(18,38,-1,.52,chaos?'#ff6b40':'#58a779','#67292c');for(let j=0;j<3;j++)fang(j*8+3,64,.72);
    end()
   }end()
  }
  if(chaos){
   for(let j=0;j<13;j++){begin(0,0,T*j/13+.07*z);horn(1,-66,.73,.59,gold,'#ca542e');end()}
   oval(0,0,91,83,'#b13447',ink,5);b('M-79 16Q-93 -62 -22 -79L47 -63 0 -59 5 -21 -38 -12 -67 38Z','#f66c4b',null);
   for(let d of [-1,1]){
    begin(d*66,-4,0,d,1);begin(0,0,(-.34+.54*z+.41*K+.81*L));
    b('M-24 14Q15 -17 36 -93L43 -53 65 -68 60 -37 87 -49Q71 36 7 43Z','#ac2843',ink,5);
    b('M-1 20L34 -56 27 -19 54 -40 40 -4 76 -36Q61 0 41 12Z','#ffb24e',null);
    end();end()
   }
   for(let j=-2;j<=2;j++){begin(j*26,-62+abs(j)*6,j*.32);b('M-17 -4Q-2 -26 16 -7L12 10 -4 4 -2 19Z','#e55034',ink,2);b('M-8 -6L5 -15 14 -5 0 -9Z','#ffb352',null);end()}
   begin(17,2,.17*idle,.92+K*.25,.96+K*.24-.58*L);
   oval(0,0,59,64,'#5a2142',ink,5);
   oval(0,0,50,55,'#22162e',gold,4);
   for(let j=0;j<5;j++){begin(0,0,j*T/5+A*(1-D)+L*1.6);b('M-41 -14Q-20 -58 24 -34Q1 -39 -4 -25L-11 -32Q-25 -26 -27 -1Z','#74384c',null);end()}
   end()
  }else{
   b('M-94 -65L-47 -81 0 -69 58 -81 95 -58 107 -13 79 53 0 81 -86 52 -111 -21Z','#287769',ink,5);
   for(let d of [-1,1]){begin(0,0,0,d,1);
    b('M66 -28L97 -38 119 -27 104 -11 118 -13 102 6 85 7 91 24 65 49 71 17Z','#377c6d',ink,3);
    b('M86 -24L107 -25 88 -12 99 -9 74 13Z','#a2d587',null);
    frill(80,-1,-2.31,.96,'#e49434','#733047');
    b('M4 -42L46 -72 96 -74Q132 -79 143 -113Q151 -49 106 -28L80 -37 61 -27 23 -10Z','#214549',ink,5);
    b('M19 -42L56 -64 107 -64 136 -92 116 -48 102 -55 61 -55 35 -32Z','#6fc29b',null);
    b('M45 -48L86 -54 119 -56 111 -45 92 -47 56 -37Z','#dda544',null);b('M15 -40L38 -15 93 -34 60 -4 74 9 48 4 41 26 26 -8Z',gold,ink,3);eye(42,-19,17,'#a6ffff',-1);
    end()}
   const bite=sm(.29,.46,p)-sm(.55,.64,p);
   begin(1,9,0,1,1+.41*bite*H-.6*L);
   b('M-71 -10L-31 3 0 -5 33 3 75 -8 54 43 0 66 -61 39Z','#30182b',ink,4);
   b('M-53 27Q-19 11 51 32L0 52Z','#e54a38',null);
   for(let d of [-1,1]){begin(0,0,0,d,1);for(let j=0;j<4;j++){fang(7+j*14,1,j===3?1.77:.84);fang(8+j*12,51-j*4,j===3?1.4:.78,1)}end()}
   end();scaleGem(0,-63,20,24,gold,'#ff5541')
  }end()
 }else{
  // 特殊战斗目标，移动对应漂移、收放或变位，死亡对应破坏。
  const snap=D*sm(.16,.72,p),pulse=idle*.05+K*.22;
  begin(0,-70+9*z+L*43);
  if(id==='nt_coffin'){
   begin(-41,0,-.09*idle-.23*R+.24*K+L*1.49,1,.91);
   b('M1 -61L45 -93 89 -61 77 68 12 68Z','#543047',ink,5);b('M11 -56L44 -83 77 -57 67 58 22 58Z','#260f29',gold,3);
   begin(4,0,0,1-K*.75-W*.38-L*.52,1);
   b('M0 -67L45 -99 84 -64 78 63 11 63Z','#982643',ink,4);b('M9 -59L43 -88 76 -60 69 51 18 51Z','#471936',gold,4);b('M45 -62L45 30M23 -35L65 -35',null,gold,6);scaleGem(45,-35,12,16,'#a43349','#ff6466');end();end()
  }else if(id==='nt_clutch'){
   begin(-11+K*46,-26+K*21,-.54+W*.29+L*.86);
   b('M-50 -93L32 -119 40 -24 68 13 26 48 -49 34Z',S,ink,5);
   for(let i=0;i<4;i++){begin(-28+29*i,18,(1.5-i)*(.4-.19*K)+.6*L);
    b('M-12 0L4 -15 19 13 9 39Q24 60 31 79Q-19 64 -18 32Z',F,ink,4);
    b('M-14 42L10 31Q16 48 28 74Z',gold,ink,3);
    b('M-11 9L2 0 12 15 -2 9 -12 25Z',V,null);end()}
   for(let i=0;i<3;i++){begin(0,i*23-72);b('M-57 -9L-35 -26 13 -13 39 -33 47 1 5 15Z',F,ink,4);b('M-48 -9L11 2 38 -22 23 -10 5 9Z',V,null);end()}end()
  }else if(id==='yd_link'){
   for(let j=-5;j<=5;j++){begin(j*(22+2*K+4*L)+(j<0?-15:15)*L,9*sin(A+j*.52)*(I+M)+L*(26-4*abs(j))+4*j,(snap*j*.72)+.22*z,1,.76+sin(A+j*PI/2)*.25);oval(0,0,17,11,null,ink,12);oval(0,0,17,11,null,'#cd6938',7);oval(0,-1,17,11,null,'#ffe89e',2);end()}
  }else if(id==='yd_stomach'){
   for(let d of [-1,1]){
    begin(d*10*snap,0,.26*L*d,d*(1+pulse),1+pulse-.67*L);
    b('M0 68C-18 41 -86 -8 -65 -43Q-43 -84 0 -42L9 -12 -4 16 5 45Z','#be3140',ink,4);
    b('M-62 -24Q-49 -73 -12 -44L-39 -39 -54 -2Z','#ff9560',null);end()
   }scaleGem(0,-1,19,27,'#e25532',bone)
  }else if(id==='lb_pao'||id==='xg_sunk'){
   for(let i=0;i<8;i++){
    let t=i*T/8+A*(1-D),r=48+K*24+L*60;
    begin(r*cos(t),r*sin(t)*(id==='lb_pao'?1:.48),t+.5*PI,1-.8*L,1-.8*L);b('M-25 -6Q10 -14 33 11L16 8Q4 -1 -25 -6Z','#85dce5','#faf8da',1.6);end()
   }
   if(id==='lb_pao'){begin(0,0,0,1+pulse-.95*L,1-pulse-.96*L);oval(0,0,55,55,'#8ac9ed86','#ebfffa',3);oval(-17,-21,19,10,'#ffffffca',null,0,-.56);end()}
  }else{
   let wing=id==='nt_wing_joint';
   for(let i=0;i<4;i++){
    begin(0,0,T*i/4+.16*z+.4*K+.5*L);begin(0,-12-19*L,i*L);
    b('M-29 -29L0 -68 29 -29 0 -8Z',wing?'#cd4550':'#fa9954',ink,4);
    b('M-25 -28L-1 -60 2 -32Z',gold,null);end();end()
   }scaleGem(0,0,28,43,wing?'#af1c43':'#dd6625',bone)
  }
  end()
 }
 end()
}
const add=(ids,type,attack,cyc,mov,die,fly,range,stride,x,y,hx,hy)=>ids.split(' ').forEach((key,j)=>register(key,type,attack.split('|')[j]||attack.split('|')[0],cyc+j*.08,mov+j*.04,die+j*.039,fly,range,stride,[x,y],[hx,hy]));
add('tq_xiangliu jiuying','九首异蛇','巨口|九首横扫',2.42,.92,1.85,0,0,.46,6,-212,164,-72);
add('nt_dragon','黑鳞巨龙','龙颚横扫',2.96,1.03,2.14,1,0,.92,71,-112,155,-78);
add('nt_husk nt_wounded','幼龙','灼息|残火吐息',2.34,.64,1.76,1,1,.88,39,-122,112,-86);
add('nt_bat','血蝠','滴血蔷薇',1.14,.42,1.3,1,1,.7,4,-77,46,-75);
add('panmu zhenyuan lb_gui tg_gui','重甲龟','震壳|涌泉|甩礁|缩壳一撞',2.41,.92,1.46,0,0,.32,99,-92,145,-72);
meta.zhenyuan.ranged=1;
add('xg_tuo t_tuozi t_tuo','鼍','扑水|突咬|鼍吻',1.86,.65,1.31,0,0,.38,81,-70,176,-57);
add('shard shardmom','晶甲蛛','晶刺|晶刺',1.87,.49,1.16,0,1,.4,4,-63,51,-86);
add('daxie','巨蟹','巨螯',2.05,.58,1.57,0,0,.43,0,-103,152,-64);
add('jiaochong fengzi fengjun','毒蜂','螫刺|螫刺|螫雨',1.33,.49,1.24,1,0,.73,53,-93,85,-77);
meta.fengjun.ranged=1;
add('t_hundun t_taotie','上古凶兽','吞卷|横咬',2.23,.72,1.69,0,0,.44,22,-94,92,-65);
add('nt_coffin nt_clutch nt_wing_joint nt_jaw_scale yd_stomach yd_link xg_sunk lb_pao','战斗机制','启棺|镇压|振翼|咬合|挤压|绷紧|潜渊|涌起',2,.9,1.32,0,0,.29,4,-72,40,-72);
khRigBank.main={draw,meta}
})();
;
