/* 毕方。脚点为原画的单足中轴，翎羽在肩、腕、羽根三个局部坐标系里分组运动。 */
(() => {
'use strict';
const tau=Math.PI*2, {sin,cos,min,max,atan2,hypot}=Math;
const ink='#28182f', sea='#153049';
const paths=new Map();
function path(d) {
 if (!paths.has(d)) paths.set(d,new Path2D(d));
 return paths.get(d);
}
const clamp=p=>max(0,min(1,p));
const ramp=(p,a,b)=>{let v=clamp((p-a)/(b-a));return v*v*(3-2*v)};
function keys(p,points) {
 let i=0;
 while (i+2<points.length&&p>points[i+1][0]) i++;
 let x=points[i],y=points[i+1],u=ramp(p,x[0],y[0]);
 return x.slice(1).map((v,k)=>v+(y[k+1]-v)*u);
}
const primary=[
['M537 480C416 376 179 260 354 96C304 237 523 167 537 480Z','M518 381C456 210 340 237 341 123C298 247 462 346 518 381Z','M357 180Q394 215 458 249Q431 214 357 180Z'],
['M483 461C205 354 52 166 237 7C155 179 438 176 483 461Z','M381 308C314 196 197 151 216 34C119 159 211 281 332 363L279 266Z','M181 177Q156 100 217 29Q195 98 245 179L186 115Z'],
['M441 481C204 459 35 353 115 137C117 279 324 235 441 481Z','M378 439Q293 329 205 303Q240 331 250 351Q123 277 110 167Q52 353 378 439Z','M130 312Q85 231 111 163Q115 201 192 272L134 238Z'],
['M429 530C273 580 69 486 96 349C158 439 309 374 429 530Z','M370 522Q289 481 209 448L254 477Q149 450 102 369Q116 470 370 522Z','M204 469Q129 430 104 374Q129 406 222 433L170 423Z'],
['M449 568Q253 675 192 501Q259 569 449 522Z','M363 565Q282 560 204 525Q230 598 363 565Z','M308 570Q262 559 208 530Q243 574 308 570Z'],
['M520 585Q390 731 266 615Q340 643 503 547Z','M465 606Q354 660 300 630Q382 691 465 606Z','M371 641L306 631L335 647Z']
];
const quills=[
['M539 482Q590 207 463 211Q541 287 539 482Z','#214e66','M550 307Q540 251 478 220L554 283Z'],
['M551 477Q500 344 313 236Q318 422 551 477Z','#17939f','M454 365L325 255Q370 328 410 350L390 320Z'],
['M607 517Q538 321 401 256Q472 382 453 418Z','#186b8d','M536 406L428 286L502 390L480 340Z'],
['M582 513Q480 437 285 366Q334 578 582 513Z','#26b1b5','M483 487L298 379Q352 447 395 467L368 435Z'],
['M589 550Q461 481 311 497Q419 586 589 550Z','#156583','M441 538L320 500L376 510Z'],
['M671 560Q575 534 449 544Q584 664 671 560Z','#44ccc7','M619 586L462 548Q508 592 619 586Z'],
['M781 648Q663 552 586 449L592 493Q541 445 531 374Q495 448 541 511L490 506Q524 580 612 573L539 628Q622 647 675 602L646 658Q699 603 781 648Z','#169cac','M711 597Q595 536 526 444Q537 517 616 527Q586 535 553 526L640 574Q600 592 562 625Q606 627 655 588Z']
];
function drawBifang(c,img,mode,p,weight=1){
 p=clamp(p);
 const save=(x=0,y=0,r=0,sx=1,sy=sx)=>{c.save();c.translate(x,y);if(r)c.rotate(r);if(sx!==1||sy!==1)c.scale(sx,sy)};
 const end=()=>c.restore();
 const art=(cmd)=>{c.save();c.clip(path(cmd));c.drawImage(img,0,0,1254,1254);c.restore()};
 const fill=(cmd,color,border=0,col=ink)=>{const d=path(cmd);if(border){c.lineWidth=border;c.strokeStyle=col;c.stroke(d)} c.fillStyle=color;c.fill(d)};
 const eye=(x,y,rx,ry,color,ang=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,ang,0,tau);c.fillStyle=color;c.fill()};
 const circ=p*tau,osc=sin(circ);
 const moving=mode==='move',attacking=mode==='attack',dead=mode==='death';
 // Torso, poll, wings, wrist follow-through, tail, lifted ankle and eyelids.
 let bx=685+5*osc, by=756+12*osc, roll=-.025*osc;
 let hx=934+11*sin(circ+.5),hy=474+19*sin(circ-.25),nod=.038*sin(circ+.65);
 let fan=.11*sin(circ-.5),curl=.042*sin(circ-1),tail=.12*sin(circ+.6),tuck=0,fold=0,sleep=0;
 let beat=sin(circ),flight=0;
 if(moving){
   beat=sin(circ-1.06);
   bx=685+15*cos(circ);by=568+53*cos(circ-.3);roll=.115+.06*sin(circ-1.2);
   hx=1002+17*cos(circ-.3);hy=399+24*cos(circ-.6);nod=-.09+.065*cos(circ-.9);
   fan=-.60-.896*beat;curl=.25*sin(circ-.42);tail=-.13+.163*sin(circ-1.1);tuck=1;
   flight=clamp(weight);
   const ref=[685,756,0,939.27,469.3,.023,-.0527,-.035,.0678,0];
   [bx,by,roll,hx,hy,nod,fan,curl,tail,tuck]=[bx,by,roll,hx,hy,nod,fan,curl,tail,tuck].map((v,i)=>ref[i]+flight*(v-ref[i]));
   beat*=flight;
 }else if(attacking||dead){
   let poses=attacking?[
   [0,685,756,0,939,469,.022,-.052,-.033,.068,0,0,0],
   [.18,636,789,-.095,868,425,-.21,-.46,.10,-.1,0,0,0],
   [.34,567,829,-.22,847,383,-.13,.25,-.04,.16,0,0,0],
   [.43,649,699,.068,948,538,.28,.33,.13,.38,.66,0,0],
   [.52,798,744,.24,1128,667,.41,-.56,.19,.44,.96,0,0],
   [.59,790,781,.20,1084,690,.32,-1.075,-.04,.23,.86,0,0],
   [.75,657,681,-.08,954,419,-.09,.12,-.16,-.19,.49,0,0],
   [.86,680,790,-.036,917,525,.1,-.22,.045,.19,0,0,0],
   [1,685,756,0,939,469,.022,-.052,-.033,.068,0,0,0]
   ]:[
   [0,685,756,0,939,469,.022,-.052,-.033,.068,0,0,0],
   [.105,624,688,-.19,836,364,-.44,.29,-.04,-.18,.14,0,.74],
   [.213,570,706,-.28,741,446,-.24,-.68,.11,-.23,.22,.1,.1],
   [.335,604,793,-.06,842,616,.10,.14,.27,.13,.24,.21,.77],
   [.47,687,973,.25,1025,876,.46,-.28,.007,.17,.48,.52,1],
   [.557,726,1041,.36,1108,1086,.15,-.68,-.18,.06,.76,.78,1],
   [.625,710,1003,.26,1080,988,.203,-.73,-.19,-.03,.78,.86,1],
   [.738,717,1047,.23,1102,1103,.087,-.92,-.14,-.10,.8,1,1],
   [.803,717,1047,.23,1105,1096,.088,-.92,-.14,-.10,.8,1,1],
   [1,717,1047,.23,1105,1096,.088,-.92,-.14,-.10,.8,1,1]
   ];
   [bx,by,roll,hx,hy,nod,fan,curl,tail,tuck,fold,sleep]=keys(p,poses);
   beat=sin(2*circ)*(1-fold);
 }
 save(0,0,0,1/12);c.translate(-653,-1216);c.lineCap='round';c.lineJoin='round';
 function body(){save(bx,by,roll);c.translate(-685,-756)}
 // A flexible wing with independent shoulder, wrist, tips and overlapping coverts.
 function wing(far){
   const angle=fan-(far?.11*beat:0);
   const wave=far?-.075*beat:.085*beat;
   const d=far?-1:1;
   const foreshorten=1-.22*fold;
   const socket=far?[734,640]:[716,635];
   body();
   c.translate(...socket);
   c.scale(d,1);
   c.rotate(far?angle+.40-.56*flight-.21*fold:angle);
   c.scale((far?.868:1)*foreshorten*(1-(far&&attacking?.38*tuck:0)),(far?.89:1)*(1-.45*fold));
   c.translate(-716,-635);
   // Upper arm tucks in on the upstroke, the primary fan trails on its own wrist.
   fill('M720 642Q571 575 411 338L331 523Q384 702 554 681Q673 679 720 642Z',ink,11);
   save(459,493,wave);c.translate(-459,-493);
   for(let i=0;i<primary.length;i++){
     const [d0,d1,d2]=primary[i];
     save(455,503,curl*(1-.245*i)+(.06+.025*beat)*fold*(i-2));
     c.translate(-455,-503);
     fill(d0,far?'#9f2432':'#c53632',16);
     fill(d1,far?'#e45a22':'#f76a26');
     fill(d2,far?'#ffbe44':'#ffde63');
     if(i===1)fill('M223 213L275 298Q356 324 424 415L409 379L465 437Q389 315 302 235L343 307Z','#982338');
     if(i===2)fill('M179 295L214 373Q261 409 314 431L263 387L353 416Q278 353 259 351L298 382Z','#a12531');
     if(i===3)fill('M155 441Q256 534 345 516Q276 494 249 459L264 491Z','#ab2432');
     end();
   }
   end();
   fill('M620 603Q554 693 403 698L455 647L391 584Q474 585 502 533Z','#1c395b',13);
   for(let i=0;i<quills.length;i++){
     const [d0,base,d1]=quills[i];
     save(568,540,curl*(1-i/6)*.5);c.translate(-568,-540);
     fill(d0,base,14);if(i===1)fill('M340 334Q371 398 451 438L517 463L464 405L472 426L412 379L423 404Z','#146088');fill(d1,far?'#49aaba':i%2?'#73e6d9':'#47cdd4');end();
   }
   if(far)fill('M732 622L560 472L594 525L451 454Q496 561 566 582L480 563L636 659Z','#2b4664');
   end()
 }

 function foot(){
   const x0=bx-18,y0=by+65, ax=646+(bx-685)*tuck-205*tuck-56*fold, ay=1114+(by-756-159)*tuck-(dead?190*fold:0);
   const h=atan2(ay-y0,ax-x0),m=hypot(ax-x0,ay-y0);
   const bend=atan2(100*tuck+74*(1-tuck)+110*fold,max(72,m));
   const kx=x0+(.415*m+48*tuck)*cos(h+bend),ky=y0+(.415*m+48*tuck)*sin(h+bend);
   function segment(ax,ay,bx,by,r0,r1){
     let l=hypot(bx-ax,by-ay);
     save(ax,ay,atan2(ay-by,ax-bx)+Math.PI*.5);
     c.beginPath();c.moveTo(-r0,0);c.quadraticCurveTo(-r1*.65,l*.43,-r1,l);c.lineTo(r1,l);c.quadraticCurveTo(.74*r1,l*.47,r0,0);c.closePath();
     c.strokeStyle=ink;c.lineWidth=15;c.stroke();c.fillStyle='#bb6e33';c.fill();
     c.beginPath();c.moveTo(-r0+8,0);c.lineTo(7,5);c.lineTo(-2,l);c.lineTo(-r1+11,l-6);c.closePath();c.fillStyle='#f9bc56';c.fill();
     end()
   }
   segment(x0,y0,kx,ky,47,42);segment(kx,ky,ax,ay,41,19);
   save(kx,ky,h-Math.PI*.5);
   fill('M42 -9L19 52L-29 48L-51 -2L-17 -30L31 -29Z','#ad622a',5);
   fill('M20 -22L-1 39L-39 -6L-13 -14Z','#ffc565');
   fill('M-41 -4L-1 6L-7 29Z','#ffe390');end();
   save(ax,ay,tuck*.75+.68*fold,1-.35*tuck,1-.23*tuck);c.translate(-646,-1114);
   art('M504 1081L800 1081L841 1243L502 1245Z');end();
 }
 function train(){
   body();c.translate(522,806);c.rotate(tail);c.scale(1-.04*fold,1-.54*fold);c.translate(-522,-806);
   const parts=[
    'M523 788Q463 795 432 763L386 679L310 672L166 673L242 720L208 712L192 525L20 539L33 776L143 795L280 814Q319 782 392 820L490 831Z',
    'M450 829Q394 848 286 818L212 796L42 785L8 935L27 1076L147 1036L148 950L221 900L358 892L494 827Z',
    'M481 827C386 886 359 880 327 908L202 901L119 991L151 1061L461 972L505 835Z'
   ];
   for(let i=0;i<3;i++){
     save(490,820,(1-fold)*(.061+.036*i)*(sin(circ-i*.7)*(moving?flight:1)+sin(-i*.7)*(moving?1-flight:0))-.18*fold*(i-1));c.translate(-490,-820);
     art(parts[i]);end()
   }
   end()
 }
 function torso(){
   body();
   fill('M479 795Q534 612 762 561Q933 547 977 681Q968 848 742 868Q561 891 479 795Z',sea,14);
   fill('M682 642Q837 525 938 682Q867 833 629 835Z','#0f7584');
   art('M532 647Q591 640 637 613Q688 591 771 641Q773 675 861 680L903 599L945 564Q1045 587 1053 743L1022 863L849 991L701 982L678 927L654 846Q522 921 539 996L464 963L480 865L415 853L450 830L518 791L487 738Z');end()
 }
 function neck(){
   const sx=bx+168*cos(roll)+95*sin(roll),sy=by-95*cos(roll)+168*sin(roll);
   const ex=hx-22*cos(nod)-13*sin(nod),ey=hy+13*cos(nod)-22*sin(nod);
   // A short S curve from the breast to the beak hinge with a tapered mane.
   const a=atan2(ex-sx,sy-ey),L=hypot(ex-sx,ey-sy),z=min(1,L/205);
   save(sx,sy,a,.75+.25*z,z);
   const v=L/z;
   let pl=(pts,color,w=0)=>{
     c.beginPath();
     for(let i=0;i<pts.length;i++){
       let q=pts[i];if(!i)c.moveTo(q[0],q[1]*v);else if(q.length===2)c.lineTo(q[0],q[1]*v);else if(q.length===4)c.quadraticCurveTo(q[0],q[1]*v,q[2],q[3]*v);else c.bezierCurveTo(q[0],q[1]*v,q[2],q[3]*v,q[4],q[5]*v);
     }
     c.closePath();if(w){c.strokeStyle=ink;c.lineWidth=w;c.stroke()}c.fillStyle=color;c.fill()
   };
   pl([[-96,.04],[-14,-.1,-212,-.8,-36,-1.18],[68,-1.13],[-28,-.55,155,-.27,116,.16],[83,.105],[17,.39],[38,.19],[-50,.31],[-117,.2],[-73,.15]],'#3d7484',13);
   pl([[-118,.06],[32,-.1,-172,-.51,-33,-1.08],[44,-1.07],[-76,-.55,145,-.24,107,.109],[76,.03],[26,.32],[42,.16],[-55,.29],[-85,.22],[-45,.105]],'#9cdad0');
   pl([[-74,.16],[71,-.024,-154,-.64,-24,-.91],[-89,-.46,79,-.31,88,.056],[42,-.082],[8,.1],[-61,.216],[-3,.07],[-35,.135]],'#d8f4d9');
   pl([[-132,.08],[-16,.106,-48,-.38,-103,-.63],[-65,-.57],[-50,-.29,-92,-.31,-122,-.4],[-39,-.15,-43,.25,-132,.08]],'#c53023',8);
   end()
 }
 function head(){
   save(hx,hy,nod);c.translate(-934,-474);
   art('M611 300L744 313L809 255L787 306Q773 342 816 345C846 353 896 344 939 364L924 331L896 315Q994 298 1051 376Q1076 413 1047 448L1062 467L1238 562L1097 525L980 500L943 505Q873 500 839 539L836 598L814 579L779 521L783 471L769 472L783 443C715 411 668 456 663 500L602 418Z');
   const blink=max(sleep,mode==='idle'?(1-ramp(p,.674,.714))*ramp(p,.621,.662):0);
   if(blink>.025){
     save(989,466,.38);
     c.beginPath();c.moveTo(-33,-7);c.quadraticCurveTo(-3,-17,33,-5);c.quadraticCurveTo(5,-.2+25*blink,-33,-7);c.fillStyle='#381929';c.fill();
     if(blink>.8){eye(0,0,34,13,'#bc3426');fill('M-35 -8Q-8 7 36 0Q-3 23 -35 -8Z',ink)}
     end()
   }
   end();
 }
 wing(true);foot();train();torso();neck();head();wing(false);end()
}
khRigBank.drawBifang=drawBifang;
})();
;
