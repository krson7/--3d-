// Original deterministic illustrations. Regenerate with node scripts/create-artworks.mjs.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import sharp from "sharp";
let seed = 26;
const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const jitter = (n, amount = 3) => +(n + (random() - .5) * amount).toFixed(1);
const colors = ["#db6b54", "#e5b944", "#649bb0", "#809b5a", "#a18bb4", "#e59977"];
const line = (x1,y1,x2,y2,c="#69594e",w=4) => `<path d="M${jitter(x1)} ${jitter(y1)} Q${jitter((x1+x2)/2,9)} ${jitter((y1+y2)/2,9)} ${jitter(x2)} ${jitter(y2)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const path = (d,fill,stroke="#79664e",w=3) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const ellipse = (x,y,rx,ry,c,stroke="none",w=3) => `<ellipse cx="${jitter(x)}" cy="${jitter(y)}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
const rect = (x,y,w,h,c,stroke="#8b795f") => path(`M${jitter(x)} ${jitter(y)} L${jitter(x+w)} ${jitter(y)} L${jitter(x+w)} ${jitter(y+h)} L${jitter(x)} ${jitter(y+h)}Z`,c,stroke);
const star = (x,y,r,c) => {let d="";for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.43:r;d+=`${i?"L":"M"}${jitter(x+Math.cos(a)*rr)} ${jitter(y+Math.sin(a)*rr)} `;}return path(d+"Z",c,c,2);};
const cloud = (x,y,s=1) => `<g transform="translate(${x} ${y}) scale(${s})">${path("M-70 15 Q-95 -10 -66 -28 Q-50 -64 -15 -40 Q10 -70 38 -39 Q75 -43 76 -9 Q99 22 52 24 L-54 24Z","#fffdf4","#dce5e0",3)}</g>`;
const sun = (x,y) => {let s="";for(let i=0;i<12;i++){const a=i*Math.PI/6;s+=line(x+Math.cos(a)*42,y+Math.sin(a)*42,x+Math.cos(a)*64,y+Math.sin(a)*64,"#e9b34a",5);}return s+ellipse(x,y,33,34,"#efc456")+ellipse(x-10,y-4,2,3,"#99734c")+ellipse(x+11,y-4,2,3,"#99734c")+path(`M${x-10} ${y+11} Q${x} ${y+22} ${x+12} ${y+10}`,"none","#b77e4b",3);};
const child = (x,y,s,color,pose="stand",hair=0) => {
 const skin=["#edbc8d","#e4a978","#c99067","#f2cba0"][hair%4],raised=pose==="sing"||pose==="wave";
 let out=line(-12,65,-19,105,"#6b6558",6)+line(14,65,24,104,"#6b6558",6)+line(-22,105,-7,106,"#775747",6)+line(22,105,36,105,"#775747",6);
 out+=path("M-18 20 Q0 12 20 21 L29 68 Q0 77 -28 67Z",color,color,4);
 out+=line(-18,29,-45,raised?-9:53,skin,9)+line(19,29,46,raised?-13:47,skin,9)+ellipse(0,-5,26,29,skin,"#9d785a",2);
 out+=path(hair%2?"M-25 -2 Q-32 -44 0 -39 Q35 -42 27 6 L16 -17 8 -14 -1 -23 -16 -12Z":"M-25 -9 Q-30 -38 -3 -37 Q25 -40 28 -10 L15 -18 7 -12 -2 -22 -13 -13Z","#594638","#594638",3);
 if(hair%3===1)out+=ellipse(-28,2,8,14,"#594638")+ellipse(28,2,8,14,"#594638");
 out+=ellipse(-9,-3,2.3,3,"#56463a")+ellipse(10,-3,2.3,3,"#56463a")+ellipse(-16,7,5,3,"#df927d")+ellipse(16,7,5,3,"#df927d");
 out+=pose==="sing"?ellipse(1,14,5,7,"#99604e"):path("M-8 11 Q1 22 10 10","none","#9c6450",2.5);
 return `<g transform="translate(${x} ${y}) rotate(${jitter(0,8)}) scale(${s})">${out}</g>`;
};
const tree = (x,y,s=1) => `<g transform="translate(${x} ${y}) scale(${s})">${path("M-13 5 L-20 -130 4 -145 21 6Z","#b59567","#9e805a",3)}${line(0,-80,-39,-136,"#9e805a",8)}${ellipse(-47,-155,62,66,"#8dad68")}${ellipse(26,-179,72,73,"#78995e")}${ellipse(64,-132,51,59,"#a0b977")}${ellipse(-8,-120,72,52,"#89a967")}${Array.from({length:20},()=>{const xx=jitter(0,140),yy=jitter(-150,100);return line(xx,yy,xx+12,yy-10,"#608951",2);}).join("")}</g>`;
const grass = (n=80) => Array.from({length:n},()=>{const x=35+random()*930,y=505+random()*205;return line(x,y,x+random()*12-6,y-10-random()*14,"#7d9e69",2);}).join("");
const flower = (x,y,c="#e79a9a") => line(x,y,x+2,y+24,"#72925b",3)+[0,1,2,3,4].map(i=>ellipse(x+Math.cos(i*1.256)*8,y+Math.sin(i*1.256)*8,6,8,c)).join("")+ellipse(x,y,4,4,"#e9bc45");
const marks = (c,n=100,y0=60,y1=700) => Array.from({length:n},()=>{const x=25+random()*950,y=y0+random()*(y1-y0);return line(x,y,x+20+random()*45,y-6+random()*12,c,1.5);}).join("");
function playground(){
 let s=rect(17,18,966,490,"#c5dfe3","none")+marks("#b6d3db",110,35,400)+sun(851,103)+cloud(171,109,.9)+cloud(500,83,.65);
 s+=path("M15 407 Q320 382 560 416 Q790 392 985 415 L985 744 15 744Z","#b7c991","none");
 s+=rect(217,235,543,217,"#edc68b")+rect(201,219,578,30,"#c67657")+rect(433,185,110,60,"#e9be83")+path("M421 188 L491 135 558 190Z","#bc6b51")+rect(449,365,69,87,"#b77f5d");
 for(let row=0;row<2;row++)for(let i=0;i<7;i++)s+=rect(243+i*70,267+row*62,40,42,"#8db7c4","#c79c68")+line(263+i*70,267+row*62,263+i*70,308+row*62,"#f3dfb4",3);
 s+=tree(108,459,.8)+tree(896,435,.73)+path("M41 541 Q506 397 965 562 L970 724 Q503 563 39 723Z","#d9b28b","#d0a77f");
 s+=path("M129 593 Q490 462 878 585 M141 664 Q488 537 879 664","none","#f4e7cf",6);
 s+=child(285,509,1.1,colors[0],"wave",1)+child(457,537,1.18,colors[2],"wave",0)+child(641,511,1.05,colors[1],"stand",2)+child(781,595,.76,colors[3],"wave",3);
 return s+ellipse(537,665,25,24,"#fff8e5","#7f8a85",3)+path("M528 645 L544 649 548 663 535 673 522 660Z","#7e9698")+flower(106,685)+flower(893,706,"#e6bf54");
}
function classroom(){
 let s=rect(16,17,968,727,"#f2dfb6","none")+rect(20,517,960,226,"#d9bd98","none");
 s+=rect(287,102,437,242,"#709784","#b59266")+rect(300,114,410,216,"#6b9080","#eee4bd");
 s+=path("M345 170 Q368 149 391 171 M344 211 L445 207 M474 167 L636 166 M477 205 L614 212 M344 260 Q440 275 525 255","none","#e9eed3",5);
 s+=star(644,266,24,"#e7d28c")+rect(46,98,161,256,"#a9d2d7","#c39b71")+line(123,102,125,352,"#faf0d7",9)+line(48,221,207,220,"#faf0d7",9)+cloud(93,167,.35);
 s+=path("M38 84 L76 81 80 360 39 380Z","#d99070","#cd896a")+path("M180 85 L218 81 222 381 179 359Z","#d99070","#cd896a");
 s+=ellipse(836,161,48,48,"#fff6d9","#ba9a70",5)+line(835,160,835,128,"#7a7669",4)+line(835,160,858,173,"#7a7669",4)+child(782,333,.86,colors[4],"wave",1);
 for(let row=0;row<2;row++)for(let i=0;i<3;i++){let x=207+i*245,y=435+row*171;s+=child(x,y,.86,colors[(row*3+i)%6],i%2?"wave":"stand",i+row);s+=path(`M${x-80} ${y+43} L${x+70} ${y+35} ${x+98} ${y+95} ${x-64} ${y+105}Z`,"#cba477","#aa855d",4)+line(x-53,y+106,x-53,y+156,"#a48c73",7)+line(x+75,y+95,x+75,y+146,"#a48c73",7)+path(`M${x-28} ${y+56} L${x+12} ${y+51} ${x+40} ${y+73} ${x-2} ${y+82}Z`,"#faf5df","#b7b49b",2);}
 return s+marks("#d2b28d",50,530,733);
}
function library(){
 let s=rect(16,17,968,727,"#eee0bd","none")+rect(15,570,970,174,"#c9bb94","none");
 for(let k=0;k<3;k++){let sx=55+k*308;s+=rect(sx,91,271,408,"#b9976c","#a08760");for(let row=0;row<3;row++){s+=rect(sx+9,104+row*128,251,111,"#e5cfa4","none");let x=sx+18;for(let i=0;i<9;i++){let h=57+random()*35,w=15+random()*8;s+=rect(x,210+row*128-h,w,h,colors[(i+row+k)%6],"#a88e6c")+line(x+4,219+row*128-h,x+4,202+row*128,"#ffffff55",2);x+=w+5;}}}
 s+=ellipse(487,651,365,74,"#d59e80")+ellipse(488,649,309,51,"#e1b493");
 for(let i=0;i<4;i++){let x=190+i*203,y=530+(i%2)*35;s+=child(x,y,.96,colors[(i+2)%6],"stand",i)+path(`M${x-47} ${y+28} Q${x-22} ${y+18} ${x} ${y+34} Q${x+26} ${y+14} ${x+52} ${y+27} L${x+45} ${y+73} Q${x+21} ${y+63} ${x} ${y+78} Q${x-26} ${y+61} ${x-44} ${y+70}Z`,["#e7b94c","#7aa5ae","#d88068","#9baa76"][i],"#a48767",3)+line(x,y+36,x,y+76,"#fff0ce",3);}
 return s+star(501,46,19,"#dbac4e")+star(443,51,11,"#d79868")+star(556,53,13,"#d79868");
}
function forest(){
 let s=rect(15,16,970,728,"#d8e6d8","none")+marks("#c5ddcf",130,32,415)+sun(785,101)+cloud(460,115,.8);
 s+=path("M15 389 Q260 317 521 394 Q767 326 985 383 L985 745 15 745Z","#aac18b","none")+path("M496 392 Q345 502 407 590 Q467 665 349 744 L692 744 Q732 637 609 567 Q478 505 561 392Z","#e4cba1","#d9c29b",2);
 s+=tree(145,496,1.6)+tree(323,392,.95)+tree(716,409,1.16)+tree(902,535,1.6)+child(442,526,1.03,colors[1],"wave",1)+child(591,555,1.01,colors[0],"stand",0)+grass(125);
 for(let i=0;i<24;i++)s+=flower(52+random()*889,540+random()*172,["#d88c8a","#e5bd55","#e8e0c1","#ba9cbd"][i%4]);
 for(let i=0;i<5;i++){const x=233+random()*540,y=212+random()*240;s+=ellipse(x-9,y,11,15,"#e9b654")+ellipse(x+10,y,11,15,"#e6a47d")+line(x,y-9,x,y+13,"#847c58",3)+line(x,y-6,x-7,y-19,"#847c58",2);}
 return s;
}
const note=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${ellipse(0,0,10,7,"#817d9a")}${line(8,-2,8,-42,"#817d9a",5)}${path("M8 -42 Q32 -40 28 -23","none","#817d9a",4)}</g>`;
function stage(){
 let s=rect(15,16,970,728,"#ebd7b0","none")+rect(72,73,855,492,"#b4c1be","#b18b62");
 s+=path("M73 73 L245 74 Q174 251 243 520 L73 553Z","#be7870","#ac6c66",4)+path("M927 73 L752 74 Q824 252 754 520 L927 553Z","#be7870","#ac6c66",4);
 for(let i=0;i<6;i++){s+=path(`M${83+i*26} 86 Q${88+i*19} 283 ${84+i*25} 523`,"none","#a96762",3)+path(`M${769+i*26} 86 Q${796+i*19} 283 ${774+i*25} 523`,"none","#a96762",3);}
 s+=path("M76 72 Q285 166 492 99 Q724 156 926 73 L926 36 75 38Z","#c67e71","#ac6c66",3)+path("M337 114 L212 518 516 517Z","#f5e5ac66","none")+path("M664 114 L469 518 777 517Z","#f5e5ac66","none");
 s+=star(490,210,53,"#e9bc62")+star(307,241,23,"#f2d99b")+star(698,250,28,"#e9cb7b")+rect(72,520,855,55,"#ba916d")+line(77,544,924,546,"#d9b58b",3);
 s+=child(356,386,1.07,colors[1],"wave",1)+child(499,376,1.11,colors[2],"sing",0)+child(645,394,1.01,colors[0],"wave",3)+note(433,305)+note(591,288,.9);
 for(let row=0;row<2;row++)for(let i=0;i<8;i++)s+=child(80+i*119+(row?40:0),646+row*61,.59,colors[(i+row)%6],"wave",i);
 return s;
}
function choir(){
 let s=rect(15,16,970,728,"#dad8e6","none")+marks("#c9c8db",150,30,480)+path("M17 22 Q192 142 353 30 M648 28 Q815 139 984 19","none","#c7afc4",29);
 s+=rect(64,520,872,52,"#b89d85")+rect(43,572,915,53,"#c5aa8d")+rect(19,626,963,67,"#d1b899");
 for(let row=0;row<2;row++)for(let i=0;i<5;i++){const x=176+i*162+(row?-8:0),y=359+row*141;s+=child(x,y,.96,row?"#f0e5c8":colors[(i+1)%6],"sing",i+row);if(row)s+=path(`M${x-15} ${y+25} L${x} ${y+45} ${x+16} ${y+24} L${x+13} ${y+56} ${x} ${y+45} ${x-12} ${y+56}Z`,colors[i],colors[i],2);}
 s+=child(503,642,.75,"#728d84","wave",0);
 for(let i=0;i<10;i++){let x=90+i*91,y=107+Math.sin(i*1.8)*44;s+=i%3?note(x,y,.8+random()*.3):star(x,y,18+random()*13,"#e1b55f");}
 return s+note(94,300,1.25)+note(890,273,1.1)+star(346,213,19,"#dca768")+star(660,225,23,"#e0bd6c");
}
function family(){
 let s=rect(10,10,880,880,"#d9ecfa","none")+cloud(164,112,.8)+sun(755,117);
 s+=path("M5 591 Q270 510 489 567 Q697 522 899 573 L899 900 0 900Z","#b4d899","none");
 s+=rect(218,303,455,301,"#f4d29c")+path("M169 315 L442 120 716 316Z","#e77e7b","#ba6b63",6);
 s+=rect(388,429,115,174,"#a7c7cf")+rect(261,357,95,93,"#a8d7ed")+rect(540,357,91,93,"#a8d7ed");
 s+=line(307,360,307,446,"#f9f5dd",7)+line(263,403,355,403,"#f9f5dd",7)+line(586,360,586,445,"#f9f5dd",7)+line(542,403,629,403,"#f9f5dd",7);
 s+=tree(99,603,.83)+tree(794,600,.91);
 s+=child(275,627,1.4,"#7caec9","wave",0)+child(461,660,1.07,"#e89191","wave",1)+child(645,623,1.41,"#c3adce","wave",3);
 s+=ellipse(733,796,42,28,"#d7ad7a","#a18361",3)+ellipse(764,777,27,27,"#d7ad7a","#a18361",3)+path("M746 761 L749 732 765 752 M770 751 L788 732 787 770","#d7ad7a","#a18361",3)+ellipse(759,776,3,3,"#715b4b")+ellipse(775,776,3,3,"#715b4b");
 s+=path("M433 241 C386 208 400 173 430 185 C459 156 499 190 433 241Z","#ee969e","#d8818e",3);
 for(let i=0;i<18;i++)s+=flower(42+random()*815,790+random()*80,colors[i%6]);
 return s;
}
function animals(){
 let s=rect(10,10,740,980,"#d6eefa","none")+cloud(178,115,.9)+sun(626,126);
 s+=path("M0 452 Q231 377 450 449 Q618 400 760 462 L760 1000 0 1000Z","#bce09c","none");
 s+=tree(88,517,.94)+tree(664,537,.98);
 s+=ellipse(390,688,137,126,"#dcb384","#9e7d61",5)+ellipse(395,516,117,108,"#dfb78a","#9e7d61",5);
 s+=ellipse(285,528,47,105,"#a97d5c","#8c6a51",4)+ellipse(505,530,47,102,"#a97d5c","#8c6a51",4);
 s+=ellipse(356,507,8,11,"#55473d")+ellipse(432,507,8,11,"#55473d")+ellipse(394,554,23,16,"#695344");
 s+=path("M363 576 Q393 612 426 575 Q429 636 397 638 Q365 635 363 576Z","#e6a0a4","#9a6c60",3)+line(396,605,397,632,"#c87a85",3);
 s+=ellipse(302,789,49,26,"#e4bd93","#a78a68",3)+ellipse(480,790,49,26,"#e4bd93","#a78a68",3);
 s+=path("M510 675 Q622 583 590 732","none","#a9845e",24);
 s+=ellipse(157,818,65,77,"#f3eee1","#a6a18d",4)+ellipse(159,751,55,49,"#f3eee1","#a6a18d",4)+ellipse(131,689,16,60,"#f3eee1","#a6a18d",3)+ellipse(185,684,16,62,"#f3eee1","#a6a18d",3)+ellipse(132,690,7,39,"#ecc3c6")+ellipse(186,686,7,40,"#ecc3c6")+ellipse(139,750,4,6,"#5d5c55")+ellipse(177,750,4,6,"#5d5c55")+ellipse(157,766,6,4,"#d7a5a5");
 s+=ellipse(624,834,61,64,"#d4c6b5","#968875",4)+ellipse(623,773,54,47,"#d4c6b5","#968875",4)+path("M575 755 L581 706 612 732 M636 732 L668 708 670 760","#d4c6b5","#968875",4)+ellipse(606,772,4,5,"#665a51")+ellipse(643,773,4,5,"#665a51")+ellipse(624,790,6,4,"#dba3a2");
 for(let i=0;i<22;i++)s+=flower(35+random()*690,896+random()*65,colors[i%6]);
 return s+star(321,278,25,"#efcc61")+star(504,322,17,"#eaa1aa");
}
function dream(){
 let s=rect(10,10,740,980,"#dcd9f2","none");
 for(let i=0;i<34;i++)s+=star(35+random()*690,40+random()*890,7+random()*11,["#fae09a","#f8f5dc","#f2b8cd"][i%3]);
 s+=ellipse(156,210,81,80,"#e8ba99","#c49884",3)+path("M44 221 Q169 151 255 211 Q177 283 44 221Z","none","#f5d9ad",15);
 s+=cloud(324,444,1.85)+cloud(608,656,1.1)+cloud(142,749,1.2);
 s+=rect(209,286,218,169,"#a7d2e4")+rect(171,261,62,192,"#b7b0d9")+rect(403,261,64,192,"#b7b0d9")+path("M161 265 L202 199 243 265Z","#ecadba")+path("M393 265 L435 201 475 265Z","#ecadba")+path("M213 291 L321 201 431 292Z","#e5ca8b");
 s+=rect(287,371,59,83,"#f2e3b9")+rect(260,309,30,35,"#f3f4da")+rect(352,309,30,35,"#f3f4da");
 s+=path("M515 254 Q558 127 600 250 L600 375 515 375Z","#f7f4e9","#ad9bbd",4)+ellipse(559,266,25,26,"#a4cfe9","#96aecb",4)+path("M516 320 L480 386 518 370 M600 320 L632 388 600 371","#e5a6b5","#b989a8",4)+path("M528 380 Q552 478 589 381 Q565 434 558 491 Q538 421 528 380Z","#efcb76","#d9a960",3);
 s+=path("M255 763 Q379 664 525 758 L522 809 Q369 877 255 763Z","#9fcfbd","#86afaa",4)+path("M257 764 Q369 906 521 808 Q392 961 257 764Z","#c6b494","#ad9d89",3);
 s+=child(387,704,.85,"#e6bccc","wave",1)+ellipse(385,704,34,41,"none","#f7f5e9",5);
 s+=path("M90 512 Q155 461 214 511 Q187 552 118 540 L77 568 86 528 55 505Z","#8dc1d8","#779fb9",3)+ellipse(177,508,4,4,"#5b7389");
 return s;
}
function neighborhood(){
 let s=rect(10,10,1180,740,"#d5ecf8","none")+sun(1090,103)+cloud(177,108,.85);
 const rainbow=["#e99a9f","#eab886","#f0d278","#a9ce96","#99cbdc","#b8acd7"];
 rainbow.forEach((c,i)=>{s+=path(`M307 ${348+i*10} A294 239 0 0 1 895 ${348+i*10}`,"none",c,12);});
 s+=rect(0,495,1200,265,"#bcdaa3","none");
 for(let i=0;i<5;i++){const x=34+i*237,y=315+(i%2)*40;s+=rect(x,y,192,214,colors[i],"#9d8d7c")+path(`M${x-13} ${y+3} L${x+93} ${y-99} ${x+205} ${y+3}Z`,["#a6bad0","#d9a6a1","#c6adcc","#a9c5b6","#dfb98d"][i],"#a18e82",3)+rect(x+77,y+115,45,99,"#f6edcf")+rect(x+20,y+37,49,51,"#c9e7f0")+rect(x+127,y+37,45,51,"#c9e7f0");}
 s+=path("M0 611 Q592 542 1200 611 L1200 760 0 760Z","#c4cdd1","none")+path("M0 696 Q597 625 1200 696","none","#faf7df",7);
 s+=child(195,587,.77,"#a7bddd","wave",1)+child(435,594,.79,"#e6b673","stand",0)+child(750,580,.76,"#d6adc6","wave",3)+child(994,603,.75,"#98c7ad","wave",2);
 return s+tree(1124,557,.62)+flower(55,576)+flower(592,566,"#ebce65")+flower(872,586);
}
const output = resolve("public/artworks");
mkdirSync(output,{recursive:true});
const illustrations = {
 playground: {draw:playground,width:1000,height:760}, classroom: {draw:classroom,width:1000,height:760},
 library: {draw:library,width:1000,height:760}, forest: {draw:forest,width:1000,height:760},
 stage: {draw:stage,width:1000,height:760}, choir: {draw:choir,width:1000,height:760},
 family: {draw:family,width:900,height:900}, animals: {draw:animals,width:760,height:1000},
 dream: {draw:dream,width:760,height:1000}, neighborhood: {draw:neighborhood,width:1200,height:760},
};
for(const [name,{draw,width,height}] of Object.entries(illustrations)){
 const content=draw();
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="760" viewBox="0 0 1000 760"><defs><filter id="rough" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="8" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="2.3" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".68" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".18"/></feComponentTransfer><feBlend in="SourceGraphic" mode="multiply"/></filter><clipPath id="edge"><path d="M17 18 L984 15 983 743 15 745Z"/></clipPath></defs><path fill="#fffefb" d="M0 0H1000V760H0Z"/><g clip-path="url(#edge)" filter="url(#rough)">${content}</g><path fill="#ffffff" opacity=".06" filter="url(#paper)" d="M0 0H1000V760H0Z"/>${marks("#ffffff35",360,15,745)}</svg>`;
 const sizedSvg = svg.replace('width="1000" height="760" viewBox="0 0 1000 760"', `width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"`)
   .replace('<path d="M17 18 L984 15 983 743 15 745Z"/>', `<rect x="12" y="12" width="${width-24}" height="${height-24}"/>`)
   .replaceAll('d="M0 0H1000V760H0Z"', `d="M0 0H${width}V${height}H0Z"`);
 writeFileSync(resolve(output,`${name}.svg`),sizedSvg,"utf8");
 // Bake grain and displacement once. The browser only decodes a small WebP;
 // SVG turbulence and filters are never evaluated during camera animation.
 await sharp(Buffer.from(sizedSvg)).resize({width:width>=height?1800:undefined,height:height>width?1800:undefined})
   .webp({quality:90,effort:4}).toFile(resolve(output,`${name}.webp`));
 console.log(`Created ${name}.svg + ${name}.webp`);
}

