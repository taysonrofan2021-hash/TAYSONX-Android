// مقهى النيل — browser build. Same assets, logic, scenes and coordinates as
// the Android build (MainActivity.java), so bugs found here map 1:1 to Android.
'use strict';
const cv = document.getElementById('game');
const c = cv.getContext('2d');
const nameEdit = document.getElementById('nameEdit');
let W = 1920; const H = 1080;
const TEAL='#07404a', TEAL2='#0a5c68', CREAM='#fff6e2', BROWN='#4a2c14',
      ORANGE='#f07c16', GOLD='#c9963e', GREEN='#26a654', RED='#d63031', PURPLE='#9646b4';
function rgba(r,g,b,a){return `rgba(${r},${g},${b},${a})`;}
function rgb(r,g,b){return `rgb(${r},${g},${b})`;}

let screen='SETUP', scene='BUFFET'; // NAME SETUP PLAY SHOP / BUFFET OUTSIDE TABLES
let btns=[], counterBtns={};
let toast='', toastUntil=0;
let liveName='';
let pendingBuyId='', pendingBuyName='', pendingBuyPrice=0;
let animSoundStage=0;

// state
let coins=1250, level=1, gov=0, cafeName='مقهى النيل';
let stage=0, paintIdx=0, paintProg=0, rep=0, servedTotal=0, tableSets=1;
let dirt=[0,0,0,0,0,0].map(()=>false);
let furnOwned=[0,0,0,0,0,0,0,0].map(()=>false);
let furnX=[0.40,0.50,0.74,0.17,0.17,0.11,0.18,0.80];
let furnY=[0.88,0.92,0.93,0.20,0.38,0.96,0.50,0.50];
let tableX=[0.34,0.66,0.27,0.73], tableY=[0.94,0.94,0.72,0.72];
let stock={}, shopTab=0, setupTab=0, starter=false, nameSet=false, musicMute=false;
const AREA_NAME=['برا المقهى','جوه القهوة','داخل البوفيه'];
const DRINKS=['tea','coffee','karkadeh','sugarcane','lemon','anise','fenugreek','tamarind','cocoa','nescafe'];
const DRINK_NAME=['شاي','قهوة','كركديه','عصير قصب','عصير ليمون','يانسون','حلبة','تمر هندي','كاكاو','نسكافيه'];
const DRINK_PRICE=[5,10,8,7,8,6,6,8,12,12];
const DRINK_MAIN=['tea','coffee','karkadeh','cane','lemon','anise','fenugreek','tamarind','cocoa','nescafe'];
const DRINK_IMG=['tea','coffee','karkadeh','sugarcane','lemon','tea','tea','tamarind','coffee','coffee'];
const JARS=['tea','sugar','coffee','karkadeh','anise','fenugreek','tamarind','cocoa','nescafe'];
const JAR_NAME=['شاي','سكر','بن','كركديه','يانسون','حلبة','تمر هندي','كاكاو','نسكافيه'];
const STOCK_KEYS=['tea','sugar','coffee','karkadeh','anise','fenugreek','tamarind','cocoa','nescafe','cane','lemon','mint','ice','sweet'];
const STOCK_NAME=['شاي','سكر','بن','كركديه','يانسون','حلبة','تمر هندي','كاكاو','نسكافيه','قصب','ليمون','نعناع','ثلج','حلويات'];
const FURN=['counter','tables','umbrella','sign','lanterns','plants','shelves','tools'];
const FURN_IMG=['furn_counter_long','furn_table','furn_umbrella','furn_sign','furn_lanterns','furn_plants','furn_shelves','furn_toolstand'];
const FURN_NAME=['كاونتر البوفيه','ترابيزات وكراسي','المظلة','اللافتة','الفوانيس','النباتات','رفوف العلب','أدوات البوفيه'];
const FURN_PRICE=[350,300,250,200,200,150,200,150];
const PAINTS=[rgb(20,165,175),rgb(238,220,185),rgb(232,110,80),rgb(35,95,180)];
const PAINT_RGB=[[20,165,175],[238,220,185],[232,110,80],[35,95,180]];
const PAINT_NAME=['فيروزي نوبي','رملي ذهبي','مرجاني','أزرق عميق'];
const CUST_NAMES=['كابتن سامح','أم كريم','الحاج محمود','نورهان النوبية','عم حسن'];
STOCK_KEYS.forEach(k=>stock[k]=0);

function saveAll(){
  const s={coins,level,gov,cafeName,stage,paintIdx,paintProg,rep,servedTotal,tableSets,
    dirt,furnOwned,furnX,furnY,tableX,tableY,stock,starter,nameSet,musicMute};
  try{localStorage.setItem('nilecafe',JSON.stringify(s));}catch(e){}
}
function loadState(){
  let s=null; try{s=JSON.parse(localStorage.getItem('nilecafe'));}catch(e){}
  if(s){Object.assign(window.__st={},s);
    coins=s.coins;level=s.level;gov=s.gov;cafeName=s.cafeName;stage=s.stage;paintIdx=s.paintIdx;
    paintProg=s.paintProg;rep=s.rep;servedTotal=s.servedTotal;tableSets=s.tableSets;dirt=s.dirt;
    furnOwned=s.furnOwned;furnX=s.furnX;furnY=s.furnY;tableX=s.tableX;tableY=s.tableY;stock=s.stock;
    starter=s.starter;nameSet=s.nameSet;musicMute=s.musicMute;
  } else { coins=Math.max(coins,5600); }
  if(stage>=6){furnOwned[6]=true;furnOwned[7]=true;}
  // migration: clamp every item into its own scene zone, umbrella off the edge
  for(let i=0;i<8;i++){const z=furnZone(i);
    furnX[i]=clampF(furnX[i],z[0],z[1]); furnY[i]=clampF(furnY[i],z[2],z[3]);}
  if(furnX[2]>0.86){furnX[2]=0.76;furnY[2]=0.93;}
}

// images
const img={};
const IMG_NAMES=['hero_top','bg_soft','bg_aswan','coin','tea','coffee','karkadeh','sugarcane','tamarind','lemon',
 'basbousa','kunafa','feteer','glass_tea','glass_finjan','glass_tall','ice_bucket','mint_fresh','lemon_fresh',
 'teapot_buffet','kanaka_buffet','karkadeh_buffet','cane_stalks','sweets_tray',
 'scene_buffet','scene_outside','scene_tables','scene_buy','scene_open','scene_terrace_hq','scene_terrace_noboat','boat_felucca','scene_inside_hq','scene_buffet_hq',
 'jar_tea','jar_sugar','jar_coffee','jar_karkadeh','jar_anise','jar_fenugreek','jar_tamarind','jar_cocoa','jar_nescafe',
 'furn_counter','furn_tables','furn_umbrella','furn_sign','furn_lanterns','furn_plants',
 'furn_counter_long','furn_shelves','furn_toolstand','furn_table','furn_chair_left','furn_chair_right','player_hands','hand_spoon','hand_rest','hand_left_empty','hand_right_empty','worker'];
const POSES=['order','take','takeaway','walk','sit','drink','seated','rise','bye'];
for(let i=0;i<5;i++)for(const po of POSES)IMG_NAMES.push('char'+i+'_'+po);
let imgLoaded=0;
const JPG=new Set(['hero_top','bg_soft','bg_aswan','scene_buffet','scene_outside','scene_tables',
 'scene_buy','scene_open','scene_terrace_hq','scene_terrace_noboat','scene_inside_hq','scene_buffet_hq']);
for(const n of IMG_NAMES){
  const im=new Image();
  im.onload=()=>{img[n]=im;imgLoaded++;};
  im.onerror=()=>{imgLoaded++;};
  im.src='assets/img/'+n+(JPG.has(n)?'.jpg':'.png');
}

// audio: music per governorate + interaction sfx (same ogg files as Android)
let musicEl=null; const sfxEls={}; let audioReady=false;
const SFX=['glass_pick','finjan_pick','cup_place','spoon_jar','spoon_cup','stir','pour','pour_kanaka','ice','mint','lemon','cane','sweet','serve'];
function initAudio(){
  if(audioReady)return; audioReady=true;
  for(const n of SFX){const a=new Audio('assets/audio/sfx_'+n+'.ogg');a.preload='auto';sfxEls[n]=a;}
  startMusic();
}
function musicTrack(){return gov===1?'music_luxor':gov>=2?'music_cairo':'music_aswan';}
function startMusic(){
  if(musicMute)return;
  if(musicEl){musicEl.pause();}
  musicEl=new Audio('assets/audio/'+musicTrack()+'.ogg');
  musicEl.loop=true; musicEl.volume=0.72;
  musicEl.play().catch(()=>{});
}
const sfxLast={};
function playSfx(name,vol){
  const a=sfxEls[name]; if(!a)return;
  const now=performance.now();
  if(sfxLast[name]&&now-sfxLast[name]<160)return;
  sfxLast[name]=now;
  try{const cl=a.cloneNode();cl.volume=Math.min(1,vol*1.18);
    cl.playbackRate=0.97+(Math.floor(now)%7)*0.01;cl.play().catch(()=>{});}catch(e){}
}
function beep(ok){ /* tone feedback omitted in browser; sfx carry the feedback */ }

// helpers
function clampF(v,lo,hi){return Math.max(lo,Math.min(hi,v));}
function lerp(a,b,t){return a+(b-a)*t;}
function smooth(t){t=clampF(t,0,1);return t*t*(3-2*t);}
function R(l,t,r,b){return{l,t,r,b,w:r-l,h:b-t,cx:(l+r)/2,cy:(t+b)/2};}
function rr(r,rad,color){c.fillStyle=color;c.beginPath();c.roundRect(r.l,r.t,r.w,r.h,rad);c.fill();}
function rrStroke(r,rad,color,w){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.roundRect(r.l,r.t,r.w,r.h,rad);c.stroke();}
function textFit(s,cx,cy,size,maxW,color){
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
  let sz=size;c.font='bold '+sz+'px sans-serif';
  while(c.measureText(s).width>maxW&&sz>15){sz-=3;c.font='bold '+sz+'px sans-serif';}
  c.fillText(s,cx,cy);
}
function textWrap(s,cx,cy,size,maxW,color){
  c.font='bold '+size+'px sans-serif';
  if(c.measureText(s).width<=maxW){textFit(s,cx,cy,size,maxW,color);return;}
  const words=s.split(' ');let a='',b='';
  for(const w of words){
    if(c.measureText((a+' '+w).trim()).width<=maxW&&!b)a=(a+' '+w).trim();
    else b=(b+' '+w).trim();
  }
  textFit(a,cx,cy-size*0.58,size,maxW,color);
  textFit(b,cx,cy+size*0.58,size,maxW,color);
}
function bmpCover(name,dst){
  const b=img[name]; if(!b){rr(dst,0,TEAL);return;}
  const s=Math.max(dst.w/b.width,dst.h/b.height);
  const w=b.width*s,h=b.height*s;
  c.save();c.beginPath();c.rect(dst.l,dst.t,dst.w,dst.h);c.clip();
  c.drawImage(b,dst.cx-w/2,dst.cy-h/2,w,h);c.restore();
}
function bmpFit(name,cx,cy,size){
  const b=img[name]; if(!b){c.fillStyle=CREAM;c.beginPath();c.arc(cx,cy,size/2,0,7);c.fill();return;}
  const s=Math.min(size/b.width,size/b.height);
  const w=b.width*s,h=b.height*s;
  c.drawImage(b,cx-w/2,cy-h/2,w,h);
}
function bmpWidth(name,cx,bottom,width){
  const b=img[name]; if(!b)return;
  const h=width*b.height/b.width;
  c.drawImage(b,cx-width/2,bottom-h,width,h);
}
function bmpH(name,width){const b=img[name];return b?width*b.height/b.width:width;}
function sprite(name,cx,bottom,height,flip){
  const b=img[name]; if(!b)return;
  const w=height*b.width/b.height;
  c.save();
  if(flip){c.translate(cx,0);c.scale(-1,1);c.translate(-cx,0);}
  c.drawImage(b,cx-w/2,bottom-height,w,height);
  c.restore();
}
function button(id,r,label,color,textSize){
  rr(r,Math.min(40,r.h/2),color);
  rrStroke(r,Math.min(40,r.h/2),rgba(255,230,180,0.67),3);
  textFit(label,r.cx,r.cy,textSize,r.w-36,'#fff');
  btns.push({r,id});
  return r;
}
function coinChip(right,cy){
  const r=R(right-280,cy-40,right,cy+40);
  rr(r,40,TEAL);rrStroke(r,40,GOLD,3);
  bmpFit('coin',r.l+46,cy,72);
  textFit(String(coins),r.l+172,cy,42,190,'#fff');
}
function cleanName(s){if(!s)return'';s=s.trim().replace(/\s+/g,' ');if(s.length>24)s=s.slice(0,24).trim();return s;}
function showToast(s){toast=s;toastUntil=Date.now()+2400;}

// ---------- buy confirmation ----------
function drawBuyConfirm(){
  c.fillStyle=rgba(0,25,32,0.69);c.fillRect(0,0,W,H);
  const r=R(W/2-470,H/2-300,W/2+470,H/2+300);
  rr(r,42,CREAM);rrStroke(r,42,GOLD,6);
  textFit('تأكيد الشراء',r.cx,r.t+72,54,820,BROWN);
  textFit(pendingBuyName,r.cx,r.t+158,46,850,TEAL);
  textFit('السعر: '+pendingBuyPrice+' جنيه',r.cx,r.t+232,42,850,BROWN);
  textFit('سيولتك قبل الشراء: '+coins+' جنيه',r.cx,r.t+302,40,850,BROWN);
  const enough=coins>=pendingBuyPrice;
  textFit(enough?'سيولتك بعد الشراء: '+(coins-pendingBuyPrice)+' جنيه'
                :'سيولتك مش كفاية، ناقصك '+(pendingBuyPrice-coins)+' جنيه',
          r.cx,r.t+372,40,850,enough?GREEN:RED);
  button('buyCancel',R(r.l+55,r.b-145,r.cx-25,r.b-45),'إلغاء / رفض',rgb(150,60,50),42);
  button('buyConfirm',R(r.cx+25,r.b-145,r.r-55,r.b-45),enough?'اشتري':'مش كفاية',
         enough?GREEN:rgb(150,150,150),42);
}
function isPurchase(id){
  return id==='buyPlace'||id==='buyStarter'||id==='buyTableSet'
    ||id.startsWith('buyFurn')||id.startsWith('buyStock')||id.startsWith('repaint');
}
function askBuy(id){
  pendingBuyId=id;
  if(id==='buyPlace'){pendingBuyName='المكان على النيل في أسوان';pendingBuyPrice=3000;}
  else if(id==='buyStarter'){pendingBuyName='بضاعة البداية (20 من كل مكون)';pendingBuyPrice=300;}
  else if(id==='buyTableSet'){pendingBuyName='طقم ترابيزات إضافي';pendingBuyPrice=300;}
  else if(id.startsWith('buyFurn')){const i=+id.slice(7);
    pendingBuyName=FURN_NAME[i]+' - '+AREA_NAME[furnArea(i)];pendingBuyPrice=FURN_PRICE[i];}
  else if(id.startsWith('buyStock')){const i=+id.slice(8);
    pendingBuyName='باقة '+STOCK_NAME[i]+' (20 وحدة)';pendingBuyPrice=40;}
  else{const i=+id.slice(7);
    pendingBuyName='دهان الواجهة '+PAINT_NAME[i];pendingBuyPrice=150;}
}

function wallColor(){
  if(stage<2)return rgb(214,198,170);
  if(stage===2&&paintProg<3){
    const a=[214,198,170],b=PAINT_RGB[paintIdx],t=paintProg/3;
    return rgb(a[0]+(b[0]-a[0])*t|0,a[1]+(b[1]-a[1])*t|0,a[2]+(b[2]-a[2])*t|0);
  }
  return PAINTS[paintIdx];
}
function wallRGBA(a){
  const p=stage<2?[214,198,170]:PAINT_RGB[paintIdx];
  return rgba(p[0],p[1],p[2],a);
}
// ---------- furniture geometry (each item only in its own scene) ----------
function furnArea(i){
  if(i===0)return 1;
  if(i===6||i===7)return 2;
  return 0;
}
function furnDraggable(i){return furnArea(i)!==2;}
function furnZone(i){
  switch(i){
    case 0:return[0.30,0.52,0.84,0.92];
    case 1:return[0.34,0.66,0.86,0.96];
    case 2:return[0.60,0.86,0.80,0.97];
    case 3:return[0.11,0.26,0.15,0.26];
    case 4:return[0.11,0.26,0.31,0.44];
    case 5:return[0.10,0.20,0.90,0.98];
    case 6:return[0.18,0.18,0.50,0.50];
    default:return[0.80,0.80,0.50,0.50];
  }
}
function furnScale(area){return Math.min(1.05,area.w/2100);}
function furnPos(area,i){
  const z=furnZone(i);
  return[area.l+area.w*clampF(furnX[i],z[0],z[1]),area.t+area.h*clampF(furnY[i],z[2],z[3])];
}
function furnRect(area,i){
  const fs=furnScale(area),pp=furnPos(area,i),cx=pp[0],by=pp[1];
  let w,h;
  switch(i){
    case 0:w=620*fs;h=400*fs;break;
    case 1:w=860*fs;h=400*fs;break;
    case 2:w=470*fs;h=560*fs;break;
    case 3:w=470*fs;h=140*fs;return R(cx-w/2,by-h/2,cx+w/2,by+h/2);
    case 4:w=660*fs;h=230*fs;return R(cx-w/2,by-h/2,cx+w/2,by+h/2);
    case 5:w=260*fs;h=290*fs;break;
    case 6:w=370*fs;h=470*fs;break;
    default:w=310*fs;h=340*fs;
  }
  return R(cx-w/2,by-h,cx+w/2,by);
}
function tableSetPos(area,t){
  return[area.l+area.w*clampF(tableX[t],0.18,0.82),area.t+area.h*clampF(tableY[t],0.66,0.98)];
}
function tableScale(area,baseY){
  const depth=0.78+0.30*clampF((baseY-area.t)/Math.max(1,area.h),0,1);
  return Math.min(0.82,area.w/2400)*depth;
}
function tableFootprint(area,t){
  const tp=tableSetPos(area,t),sc=tableScale(area,tp[1]);
  return R(tp[0]-228*sc,tp[1]-58*sc,tp[0]+228*sc,tp[1]+10*sc);
}
function footprint(area,i){
  const out=[],fs=furnScale(area),pp=furnPos(area,i);
  switch(i){
    case 0:out.push(R(pp[0]-288*fs,pp[1]-42*fs,pp[0]+288*fs,pp[1]+6*fs));break;
    case 2:out.push(R(pp[0]-62*fs,pp[1]-34*fs,pp[0]+62*fs,pp[1]+8*fs));break;
    case 3:out.push(R(pp[0]-235*fs,pp[1]-64*fs,pp[0]+235*fs,pp[1]+64*fs));break;
    case 4:
      out.push(R(pp[0]-248*fs-46*fs,pp[1]-92*fs,pp[0]-248*fs+46*fs,pp[1]+92*fs));
      out.push(R(pp[0]+248*fs-46*fs,pp[1]-92*fs,pp[0]+248*fs+46*fs,pp[1]+92*fs));
      break;
    case 5:out.push(R(pp[0]-82*fs,pp[1]-52*fs,pp[0]+82*fs,pp[1]+8*fs));break;
    case 1:for(let t=0;t<tableSets;t++)out.push(tableFootprint(area,t));break;
    default:out.push(furnRect(area,i));
  }
  return out;
}
function intersects(a,b){return a.l<b.r&&b.l<a.r&&a.t<b.b&&b.t<a.b;}
function footprintClash(area,item,tableSet){
  const mine=tableSet>=0?[tableFootprint(area,tableSet)]:footprint(area,item);
  for(let i=0;i<8;i++){
    if(!furnOwned[i]||furnArea(i)!==furnArea(item))continue;
    if(i===item&&tableSet<0)continue;
    if(i===1&&tableSet>=0){
      for(let t=0;t<tableSets;t++){
        if(t===tableSet)continue;
        for(const m of mine)if(intersects(m,tableFootprint(area,t)))return true;
      }
      continue;
    }
    for(const m of mine)for(const o of footprint(area,i))if(intersects(m,o))return true;
  }
  return false;
}
function footprintOutline(r,color){
  c.strokeStyle=color;c.lineWidth=4;c.beginPath();c.roundRect(r.l,r.t,r.w,r.h,18);c.stroke();
}
function drawDragFootprints(area,tab){
  if(dragFurn<0||furnArea(dragFurn)!==tab)return;
  for(let i=0;i<8;i++){
    if(!furnOwned[i]||furnArea(i)!==tab)continue;
    if(i===1){
      for(let t=0;t<tableSets;t++){
        if(t===dragTable)continue;
        footprintOutline(tableFootprint(area,t),rgba(255,255,255,0.35));
      }
      continue;
    }
    if(i===dragFurn)continue;
    for(const r of footprint(area,i))footprintOutline(r,rgba(255,255,255,0.35));
  }
  const clash=footprintClash(area,dragFurn,dragTable);
  const mine=dragTable>=0?[tableFootprint(area,dragTable)]:footprint(area,dragFurn);
  for(const r of mine){
    rr(r,18,clash?rgba(230,40,40,0.27):rgba(40,210,90,0.27));
    footprintOutline(r,clash?RED:GREEN);
  }
}
function gradRect(r,top,bottom){
  const g=c.createLinearGradient(0,r.t,0,r.b);
  g.addColorStop(0,top);g.addColorStop(1,bottom);
  c.fillStyle=g;c.fillRect(r.l,r.t,r.w,r.h);
}
function drawBackdrop(area){
  bmpCover('scene_terrace_hq',area);
  c.fillStyle=rgba(255,190,110,0.10);c.fillRect(area.l,area.t,area.w,area.h);
}
function drawFacade(area,facadeRatio){
  const aw=area.w,ah=area.h;
  const p=stage<2?[214,198,170]:PAINT_RGB[paintIdx];
  c.save();
  if(facadeRatio>0.5&&facadeRatio<0.63){
    // feathered paint wash on the wall only: no hard slab edge, no floor tint
    const x0=area.l+aw*0.52;
    const g=c.createLinearGradient(x0,0,area.r,0);
    g.addColorStop(0,rgba(p[0],p[1],p[2],0));
    g.addColorStop(0.25,rgba(p[0],p[1],p[2],0.34));
    g.addColorStop(1,rgba(p[0],p[1],p[2],0.34));
    c.beginPath();c.rect(x0,area.t,aw*0.48,ah*0.62);c.clip();
    c.fillStyle=g;c.fillRect(x0,area.t,aw*0.48,ah*0.62);
    c.restore();
    return R(area.l+aw*0.52,area.t+ah*0.18,area.r-aw*0.04,area.t+ah*0.86);
  }
  const x1=area.l+aw*0.44;
  const g=c.createLinearGradient(area.l,0,x1,0);
  g.addColorStop(0,rgba(p[0],p[1],p[2],0.34));
  g.addColorStop(0.72,rgba(p[0],p[1],p[2],0.34));
  g.addColorStop(1,rgba(p[0],p[1],p[2],0));
  c.beginPath();c.rect(area.l,area.t,aw*0.44,ah*0.62);c.clip();
  c.fillStyle=g;c.fillRect(area.l,area.t,aw*0.44,ah*0.62);
  c.restore();
  return R(area.l+aw*0.06,area.t+ah*0.16,area.l+aw*0.40,area.t+ah*0.84);
}
function drawSign(cx,cy,w,name){
  const h=w*0.27,r=R(cx-w/2,cy-h/2,cx+w/2,cy+h/2);
  c.fillStyle=rgba(40,24,10,0.27);
  c.beginPath();c.roundRect(r.l+8,r.t+12,r.w,r.h,20);c.fill();
  c.fillStyle=rgb(70,44,24);
  c.fillRect(cx-w*0.34,r.t-14,16,20);
  c.fillRect(cx+w*0.34-16,r.t-14,16,20);
  gradRect(r,rgb(146,94,50),rgb(110,68,34));
  c.save();c.beginPath();c.roundRect(r.l,r.t,r.w,r.h,20);c.clip();
  const cols=[rgb(30,160,190),ORANGE,rgb(20,170,140),RED],n=18;
  for(let i=0;i<n;i++){
    c.fillStyle=cols[i%cols.length];
    const x=r.l+14+i*(r.w-28)/n;
    c.fillRect(x,r.t+8,(r.w-28)/n-4,12);
    c.fillRect(x,r.b-20,(r.w-28)/n-4,12);
  }
  c.restore();
  rrStroke(r,20,rgb(84,52,26),5);
  textFit(name,cx,cy,h*0.52,w-70,rgb(255,240,205));
}
function drawLanterns(cx,cy,fs,spread){
  const armY=cy-132*fs;
  for(const k of[-1,1]){
    const x=cx+k*spread,mountX=x-k*78*fs;
    c.fillStyle=rgb(70,44,24);
    c.beginPath();c.roundRect(Math.min(mountX,x)-3,armY-4,Math.abs(x-mountX)+6,8,4);c.fill();
    c.strokeStyle=rgb(70,44,24);c.lineWidth=Math.max(4,7*fs);
    c.beginPath();c.moveTo(mountX,armY+54*fs);c.lineTo(x-k*18*fs,armY+4);c.stroke();
    c.fillStyle=rgb(70,44,24);
    c.beginPath();c.roundRect(mountX-11*fs,armY-20*fs,22*fs,82*fs,8);c.fill();
    c.fillStyle=rgb(52,36,22);
    c.fillRect(x-3,armY+4,6,cy-82*fs-(armY+4));
    bmpFit('furn_lanterns',x,cy,208*fs);
  }
}
function shadow(cx,cy,w){
  for(let i=3;i>=1;i--){
    c.fillStyle=rgba(30,18,8,0.08);
    const ww=w*(0.70+i*0.15),hh=12+i*6;
    c.beginPath();c.ellipse(cx,cy,ww/2,hh/2,0,0,7);c.fill();
  }
  c.fillStyle=rgba(30,18,8,0.18);
  c.beginPath();c.ellipse(cx,cy,w*0.30,9,0,0,7);c.fill();
}
function dirtPos(area,i){
  const f=[[0.16,0.84],[0.34,0.92],[0.52,0.82],[0.68,0.94],[0.85,0.86],[0.44,0.76]];
  return[area.l+area.w*f[i][0],area.t+area.h*f[i][1]];
}
function drawAreaPreview(area,tab){drawAreaScene(area,tab);drawDragFootprints(area,tab);}
function drawAreaScene(area,tab){
  if(tab===1){
    bmpCover('scene_inside_hq',area);
    c.fillStyle=rgba(255,190,110,0.07);c.fillRect(area.l,area.t,area.w,area.h);
    drawInFurniture(area);
  }else if(tab===2){
    drawBuffetPreview(area);
  }else{
    drawNile(area);
    drawFacade(area,0.34);
    drawOutFurniture(area);
    if(screen==='SETUP'&&stage===1){
      for(let i=0;i<6;i++)if(!dirt[i]){
        const dp=dirtPos(area,i);
        shadow(dp[0],dp[1]+30,200);
        c.fillStyle=rgb(130,105,75);
        c.beginPath();c.ellipse(dp[0],dp[1],92,40,0,0,7);c.fill();
        c.fillStyle=rgb(105,84,58);
        c.beginPath();c.ellipse(dp[0],dp[1]-23,58,41,0,0,7);c.fill();
        c.fillStyle=rgb(90,70,48);
        c.beginPath();c.arc(dp[0]-38,dp[1]-28,16,0,7);c.arc(dp[0]+32,dp[1]-42,12,0,7);c.fill();
        const lab=R(dp[0]-70,dp[1]-128,dp[0]+70,dp[1]-82);
        rr(lab,23,rgba(7,64,74,0.88));
        textFit('نضّف',dp[0],dp[1]-105,31,128,'#fff');
        btns.push({r:R(dp[0]-108,dp[1]-132,dp[0]+108,dp[1]+48),id:'dirt'+i});
      }
    }
    if(screen==='SETUP'&&stage===0){
      const bx=area.l+area.w*0.62,by=area.t+area.h*0.66;
      shadow(bx,by+132,400);
      c.fillStyle=rgb(110,74,40);
      c.fillRect(bx-140,by-24,26,156);c.fillRect(bx+114,by-24,26,156);
      rr(R(bx-230,by-160,bx+230,by-20),18,rgb(160,112,62));
      rrStroke(R(bx-230,by-160,bx+230,by-20),18,rgb(110,74,40),6);
      textFit('للبيع',bx,by-90,82,400,rgb(60,38,18));
    }
  }
}
function drawBuffetPreview(area){
  c.save();c.beginPath();c.rect(area.l,area.t,area.w,area.h);c.clip();
  bmpCover('scene_buffet_hq',area);
  c.fillStyle=rgba(74,46,26,0.47);c.fillRect(area.l,area.t,area.w,area.h);
  const aw=area.w,ah=area.h;
  gradRect(R(area.l,area.t,area.r,area.t+ah*0.78),rgb(226,198,158),rgb(196,160,118));
  gradRect(R(area.l,area.t+ah*0.78,area.r,area.b),rgb(176,132,92),rgb(138,100,66));
  c.fillStyle=rgba(120,80,45,0.27);
  for(let i=0;i<7;i++)c.fillRect(area.l,area.t+ah*(0.80+i*0.03),aw,3);
  const arch=R(area.l+aw*0.58,area.t+ah*0.08,area.r-aw*0.05,area.t+ah*0.78);
  const ap=new Path2D();
  ap.moveTo(arch.l,arch.b);ap.lineTo(arch.l,arch.t+arch.w*0.32);
  ap.quadraticCurveTo(arch.cx,arch.t-arch.w*0.18,arch.r,arch.t+arch.w*0.32);
  ap.lineTo(arch.r,arch.b);ap.closePath();
  c.save();c.clip(ap);
  bmpCover('scene_terrace_noboat',arch);
  c.fillStyle=rgba(255,190,110,0.10);c.fillRect(arch.l,arch.t,arch.w,arch.h);
  c.restore();
  c.strokeStyle=rgb(110,70,38);c.lineWidth=14;c.stroke(ap);
  if(furnOwned[6]){
    const shelfW=aw*0.34,shelfX=area.l+aw*0.03,shelfTop=area.t+ah*0.06,shelfH=ah*0.82;
    shadow(shelfX+shelfW/2,shelfTop+shelfH+4,shelfW);
    rr(R(shelfX,shelfTop,shelfX+shelfW,shelfTop+shelfH),18,rgb(110,70,38));
    rr(R(shelfX+12,shelfTop+12,shelfX+shelfW-12,shelfTop+shelfH-12),14,rgb(84,52,30));
    for(let row=0;row<3;row++){
      const boardY=shelfTop+shelfH*(row+1)/3;
      c.fillStyle=rgb(150,98,54);
      c.fillRect(shelfX+8,boardY-14,shelfW-16,18);
      for(let col=0;col<3;col++){
        const cx=shelfX+shelfW*(0.20+col*0.30);
        const cy=shelfTop+shelfH*(row+0.5)/3;
        bmpFit('jar_'+JARS[row*3+col],cx,cy,shelfH*0.24);
      }
    }
  }
  const counterTop=area.t+ah*0.74,counterX=area.l+aw*0.66,counterHalf=aw*0.33;
  shadow(counterX,area.b-4,counterHalf*2);
  const counter=R(counterX-counterHalf,counterTop,counterX+counterHalf,area.b);
  gradRect(counter,rgb(238,222,196),rgb(205,182,148));
  // counter front panels + tile trim so it is not a blank slab
  for(let i=0;i<3;i++){
    const px=counter.l+counter.w*(0.08+i*0.32),pw=counter.w*0.24;
    rr(R(px,counter.t+34,px+pw,area.b-26),14,rgba(255,250,238,0.28));
    rrStroke(R(px,counter.t+34,px+pw,area.b-26),14,rgba(150,105,60,0.65),4);
  }
  const tileCols=[rgb(30,160,190),ORANGE,rgb(20,170,140),RED];
  for(let i=0;i<14;i++){
    c.fillStyle=tileCols[i%tileCols.length];
    const x=counter.l+16+i*(counter.w-32)/14;
    c.beginPath();c.moveTo(x,area.b-8);c.lineTo(x+(counter.w-32)/14,area.b-8);
    c.lineTo(x+(counter.w-32)/28,area.b-34);c.closePath();c.fill();
  }
  const top=R(counter.l-24,counterTop-30,counter.r+24,counterTop+14);
  const g=c.createLinearGradient(0,top.t,0,top.b);
  g.addColorStop(0,rgb(186,124,68));g.addColorStop(1,rgb(132,84,44));
  c.fillStyle=g;c.beginPath();c.roundRect(top.l,top.t,top.w,top.h,14);c.fill();
  if(furnOwned[7]){
    const vx=counter.l+aw*0.07,vy=counterTop-30;
    shadow(vx,vy+4,200);
    bmpFit('teapot_buffet',vx,vy-52,128);
    bmpFit('kanaka_buffet',vx+aw*0.09,vy-48,116);
    bmpFit('karkadeh_buffet',vx+aw*0.18,vy-48,116);
  }
  c.restore();
}
function drawTableSet(area,t){
  const tp=tableSetPos(area,t),sc=tableScale(area,tp[1]);
  shadow(tp[0],tp[1]+6,470*sc);
  bmpWidth('furn_chair_left',tp[0]-140*sc,tp[1],175*sc);
  bmpWidth('furn_chair_right',tp[0]+140*sc,tp[1],175*sc);
  bmpWidth('furn_table',tp[0],tp[1],235*sc);
}
function drawOutFurniture(area){
  const fs=furnScale(area);
  if(furnOwned[4]){const pp=furnPos(area,4);drawLanterns(pp[0],pp[1],fs,248*fs);}
  if(furnOwned[3]){const pp=furnPos(area,3);drawSign(pp[0],pp[1],470*fs,cafeName);}
  if(furnOwned[2]){const pp=furnPos(area,2);
    shadow(pp[0],pp[1]+5,240*fs);bmpWidth('furn_umbrella',pp[0],pp[1],470*fs);}
  if(furnOwned[1])for(let t=tableSets-1;t>=0;t--)drawTableSet(area,t);
  if(furnOwned[5]){const pp=furnPos(area,5);
    shadow(pp[0],pp[1]+5,190*fs);bmpWidth('furn_plants',pp[0],pp[1],260*fs);}
}
function drawInFurniture(area){
  if(!furnOwned[0])return;
  const fs=furnScale(area),pp=furnPos(area,0);
  shadow(pp[0]+90*fs,pp[1]+4,240*fs);
  sprite('worker',pp[0]+90*fs,pp[1]-8*fs,660*fs,false);
  shadow(pp[0],pp[1]+6,620*fs);
  bmpWidth('furn_counter_long',pp[0],pp[1],620*fs);
}
function drawCheck(cx,cy,s,color){
  c.strokeStyle=color;c.lineWidth=7;c.lineCap='round';
  c.beginPath();c.moveTo(cx-s,cy);c.lineTo(cx-s*0.25,cy+s*0.75);c.lineTo(cx+s,cy-s*0.8);c.stroke();
}

// ---------- name ----------
function drawName(){
  drawBackdrop(R(0,0,W,H));drawFacade(R(0,0,W,H),0.665);
  c.fillStyle=rgba(0,40,50,0.37);c.fillRect(0,0,W,H);
  const title=R(W/2-560,60,W/2+560,230);
  rr(title,44,TEAL);rrStroke(title,44,GOLD,4);
  textFit('سمّي مقهاك',W/2,128,68,1000,CREAM);
  textFit('اختار الاسم اللي يعجبك وهيظهر على اللافتة',W/2,190,38,1000,rgb(170,225,230));
  let shown=cleanName(liveName);if(!shown)shown='مقهى النيل';
  drawSign(W/2,356,760,shown);
  textFit('معاينة اللافتة',W/2,505,36,500,'#fff');
  button('saveName',R(W/2-320,700,W/2+320,812),'ابدأ المشروع',ORANGE,52);
  button('defaultName',R(W/2-280,836,W/2+280,932),'خليه مقهى النيل',TEAL2,42);
  textFit('تقدر تغيّر الاسم بعدين من المتجر',W/2,992,34,800,'#fff');
}
function saveName(){
  const n=cleanName(nameEdit.value||liveName);
  cafeName=n||'مقهى النيل';nameSet=true;saveAll();
  showToast('أهلًا بيك في '+cafeName);
  if(stage>=6&&!working)startWork();
  go(stage>=6?'PLAY':'SETUP');
}
function go(s){screen=s;layoutNameEdit();}
function layoutNameEdit(){
  const rect=cv.getBoundingClientRect();
  const sx=rect.width/W,sy=rect.height/H;
  nameEdit.style.display=screen==='NAME'?'block':'none';
  nameEdit.style.width=(720*sx-40)+'px';
  nameEdit.style.height=(104*sy)+'px';
  nameEdit.style.left=(rect.left+(W/2-360)*sx)+'px';
  nameEdit.style.top=(rect.top+560*sy)+'px';
  nameEdit.style.fontSize=(34*sy)+'px';
}
nameEdit.addEventListener('input',()=>{liveName=nameEdit.value;});
nameEdit.addEventListener('keydown',e=>{if(e.key==='Enter')saveName();});

// ---------- setup ----------
const STAGE_TITLES=['اشتري المكان','نضّف المكان','ادهن المكان','افرش المكان','اشتري البضاعة','جاهز للافتتاح'];
function drawSetup(){
  const area=R(0,0,W-520,H);
  drawAreaPreview(area,stage===3?setupTab:stage===4?2:0);
  const panel=R(W-520,0,W,H);
  rr(panel,0,rgba(7,64,74,0.96));
  textWrap(cafeName,panel.cx,74,50,470,CREAM);
  textFit('مشروعك على النيل، أسوان',panel.cx,132,33,470,rgb(170,225,230));
  coinChip(W-36,212);
  textFit('السيولة',W-430,212,36,170,CREAM);
  for(let i=0;i<6;i++){
    const cx=W-82-i*72;
    c.fillStyle=i<stage?GREEN:i===stage?ORANGE:rgb(90,120,130);
    c.beginPath();c.arc(cx,292,27,0,7);c.fill();
    if(i<stage)drawCheck(cx,292,15,'#fff');
    else textFit(String(i+1),cx,292,32,50,'#fff');
  }
  textFit(STAGE_TITLES[Math.min(stage,5)],panel.cx,368,52,470,rgb(255,220,150));
  let y=440;
  if(stage===0){
    textFit('مكان فاضي على النيل في أسوان',panel.cx,y,37,470,'#fff');y+=58;
    textFit('سعر المكان 3000 جنيه',panel.cx,y,40,470,'#fff');y+=58;
    textWrap('وبعد الشراء تنضفه وتدهنه وتفرشه',panel.cx,y,34,450,rgb(190,225,230));y+=90;
    button('buyPlace',R(W-480,y,W-40,y+116),'اشتري المكان بـ3000',coins>=3000?GREEN:rgb(140,140,140),46);
  }else if(stage===1){
    const done=dirt.filter(Boolean).length;
    textFit('اضغط على أكوام التراب والمخلفات',panel.cx,y,36,520,'#fff');y+=58;
    textFit('نضّفت '+done+' من 6',panel.cx,y,44,520,rgb(255,220,150));y+=70;
    const bar=R(W-480,y,W-40,y+34);
    rr(bar,17,rgb(30,90,100));
    rr(R(bar.l,bar.t,bar.l+bar.w*done/6,bar.b),17,GREEN);
    y+=90;
    if(done>=6)button('nextStage',R(W-480,y,W-40,y+116),'المكان نضيف - ادهن',GREEN,46);
  }else if(stage===2){
    textFit('اختار لون الدهان اللي يعجبك',panel.cx,y,38,520,'#fff');y+=66;
    for(let i=0;i<4;i++){
      const r=R(W-490+(i%2)*228,y+((i/2)|0)*134,W-490+(i%2)*228+212,y+((i/2)|0)*134+118);
      rr(r,26,PAINTS[i]);
      if(paintIdx===i)rrStroke(r,26,'#fff',8);
      textFit(PAINT_NAME[i],r.cx,r.b-30,32,196,i===1?BROWN:'#fff');
      btns.push({r,id:'paint'+i});
    }
    y+=282;
    textFit('تقدر تغيّر اللون بعدين من المتجر',panel.cx,y,32,520,rgb(190,225,230));y+=52;
    if(paintProg<3)button('doPaint',R(W-480,y,W-40,y+100),'ادهن الحيطة ('+paintProg+' من 3)',ORANGE,44);
    else button('nextStage',R(W-480,y,W-40,y+116),'الدهان خلص - افرش',GREEN,46);
  }else if(stage===3){
    for(let i=0;i<3;i++){
      const r=R(panel.l+12+i*168,404,panel.l+12+i*168+156,472);
      button('setupTab'+i,r,AREA_NAME[i],setupTab===i?ORANGE:TEAL2,27);
    }
    y=furnRows(panel,484,setupTab,72);
    textFit(setupTab===2?'رفوف وأدوات البوفيه مكانها ثابت جوه البوفيه'
                        :'اسحب فرش '+AREA_NAME[setupTab]+' ورتبه في مشهده بس',
            panel.cx,y+6,30,520,rgb(190,225,230));
    y+=44;
    const ready=furnOwned[0]&&furnOwned[1]&&furnOwned[3]&&furnOwned[6]&&furnOwned[7];
    button('nextStage',R(W-480,y,W-40,y+88),
           ready?'الفرش جاهز - البضاعة':'لازم كاونتر وترابيزات ولافتة ورفوف وأدوات',
           ready?GREEN:rgb(140,140,140),40);
  }else if(stage===4){
    textFit('بضاعة البداية: 20 من كل مكون',panel.cx,y,38,520,'#fff');y+=58;
    textFit('شاي وسكر وبن وكركديه ويانسون وحلبة',panel.cx,y,33,520,rgb(190,225,230));y+=50;
    textFit('وتمر هندي وكاكاو ونسكافيه وغيرها',panel.cx,y,33,520,rgb(190,225,230));y+=84;
    if(!starter)button('buyStarter',R(W-480,y,W-40,y+116),'اشتري البضاعة بـ300',coins>=300?GREEN:rgb(140,140,140),44);
    else button('nextStage',R(W-480,y,W-40,y+116),'البضاعة جاهزة',GREEN,46);
  }else{
    textFit('المكان نضيف ومدهون ومفروش',panel.cx,y,38,520,'#fff');y+=58;
    textFit('والبضاعة على رفوف البوفيه',panel.cx,y,38,520,'#fff');y+=96;
    button('openCafe',R(W-480,y,W-40,y+128),'افتح '+cafeName,GREEN,48);
  }
  button('rename',R(W-460,H-96,W-100,H-24),'غيّر اسم المقهى',rgb(122,79,42),34);
}
function furnRows(panel,y,tab,rowH){
  let row=0;
  for(let i=0;i<8;i++){
    if(furnArea(i)!==tab)continue;
    const r=R(panel.l+14,y+row*rowH,panel.r-14,y+row*rowH+rowH-10);
    rr(r,22,CREAM);
    bmpFit(FURN_IMG[i],r.r-56,r.cy,rowH-24);
    textFit(FURN_NAME[i],r.cx+40,r.t+rowH*0.32,34,r.w-260,BROWN);
    textFit(furnDraggable(i)?'اسحبها ورتبها في '+AREA_NAME[tab]:'مكانها ثابت في '+AREA_NAME[tab],
            r.cx+40,r.b-rowH*0.24,27,r.w-260,TEAL);
    const pr=R(r.l+12,r.t+18,r.l+152,r.b-18);
    if(furnOwned[i]){
      rr(pr,20,GREEN);
      textFit('موجود',pr.cx,pr.cy,30,130,'#fff');
    }else{
      rr(pr,20,coins>=FURN_PRICE[i]?ORANGE:rgb(160,150,140));
      textFit(FURN_PRICE[i]+' جنيه',pr.cx,pr.cy,30,130,'#fff');
      btns.push({r,id:'buyFurn'+i});
    }
    row++;
  }
  return y+row*rowH;
}

// ---------- customers & recipes ----------
let customers=[null,null,null],working=false;
let selCust=0,chain=0,mistakes=0;
let steps=[],stepIdx=0,sugarDone=0,fillLevel=0,fillColor=null,sweetDone=false;
let animKind='',animItem='',animT=0,animFromX=0,animFromY=0;
function sugarText(n){return n===0?'من غير سكر':n===1?'معلقة سكر':n===2?'معلقتين سكر':n+' معالق سكر';}
function orderText(cu){
  let t=DRINK_NAME[cu.drink]+' '+sugarText(cu.sugar);
  if(cu.extra==='mint')t+=' ونعناع';
  if(cu.extra==='lemon')t+=' وليمون';
  if(cu.extra==='ice')t+=' وثلج';
  if(cu.sweet)t+=' و'+cu.sweet;
  return t;
}
function startWork(){
  for(let i=0;i<3;i++)customers[i]={portrait:-1,active:false,mode:0,seat:-1,animT:0,respawn:0,bubble:''};
  for(let i=0;i<3;i++)newCustomer(i);
  selCust=0;buildSteps();working=true;
}
function newCustomer(slot){
  const cu=customers[slot];
  let free=[0,1,2,3,4];
  for(let i=0;i<3;i++)if(i!==slot&&customers[i]&&customers[i].active)
    free=free.filter(p=>p!==customers[i].portrait);
  cu.portrait=free[Math.floor(Math.random()*free.length)];
  cu.name=CUST_NAMES[cu.portrait];
  let pick=Math.floor(Math.random()*DRINKS.length);
  for(let t=0;t<12;t++){
    const cand=Math.floor(Math.random()*DRINKS.length);
    let dup=false;
    for(let i=0;i<3;i++)if(i!==slot&&customers[i]&&customers[i].active
        &&customers[i].mode===0&&customers[i].drink===cand)dup=true;
    if(!dup&&stock[DRINK_MAIN[cand]]>0){pick=cand;break;}
    if(!dup)pick=cand;
  }
  cu.drink=pick;
  const d=DRINKS[pick];
  cu.sugar=d==='sugarcane'?0:Math.floor(Math.random()*4);
  cu.extra='none';
  if((d==='tea'||d==='anise')&&Math.random()<0.5)cu.extra='mint';
  if(d==='karkadeh'||d==='tamarind')cu.extra=Math.random()<0.5?'ice':'lemon';
  if(d==='lemon'||d==='sugarcane')cu.extra='ice';
  cu.sweet=Math.random()<0.3?['بسبوسة','كنافة','فطير'][Math.floor(Math.random()*3)]:null;
  cu.patienceMax=75;cu.patience=75;
  cu.active=true;cu.mode=0;cu.seat=-1;cu.bubble='';cu.animT=0;
  cu.orderStart=Date.now();
}
function buildSteps(){
  steps=[];stepIdx=0;sugarDone=0;fillLevel=0;sweetDone=false;animKind='';
  const cu=customers[selCust];
  if(!cu||!cu.active||cu.mode!==0)return;
  const d=DRINKS[cu.drink];
  const cup=(d==='coffee'||d==='cocoa'||d==='nescafe')?'cup_finjan'
          :(d==='tea'||d==='anise'||d==='fenugreek')?'cup_tea':'cup_tall';
  steps.push({kind:cup,label:cup==='cup_finjan'?'خد فنجان':'خد كوباية'});
  if(d==='sugarcane'){
    steps.push({kind:'cane',label:'اعصر قصب'});
    steps.push({kind:'ice',label:'حط ثلج'});
  }else if(d==='lemon'){
    steps.push({kind:'lemon',label:'اعصر ليمون'});
    for(let i=0;i<cu.sugar;i++)steps.push({kind:'sugar',label:'معلقة سكر'});
    steps.push({kind:'ice',label:'حط ثلج ومية'});
  }else{
    const jarKind='jar_'+DRINK_MAIN[cu.drink];
    const jarLabel='معلقة '+JAR_NAME[JARS.indexOf(DRINK_MAIN[cu.drink])]+' من العلبة';
    if(d==='tea'){
      for(let i=0;i<cu.sugar;i++)steps.push({kind:'sugar',label:'معلقة سكر'});
      steps.push({kind:jarKind,label:jarLabel});
    }else{
      steps.push({kind:jarKind,label:jarLabel});
      for(let i=0;i<cu.sugar;i++)steps.push({kind:'sugar',label:'معلقة سكر'});
    }
    if(d==='coffee')steps.push({kind:'pour_kanaka',label:'صب القهوة من الكنكة'});
    else if(d==='karkadeh'||d==='tamarind')steps.push({kind:'pour_jug',label:'صب من الإبريق'});
    else if(d==='cocoa')steps.push({kind:'pour_teapot',label:'صب لبن سخن من البراد'});
    else steps.push({kind:'pour_teapot',label:'صب مية سخنة من البراد'});
    if(cu.extra==='mint')steps.push({kind:'mint',label:'حط نعناع'});
    if(cu.extra==='ice')steps.push({kind:'ice',label:'حط ثلج'});
    if(cu.extra==='lemon')steps.push({kind:'lemon',label:'حط ليمون'});
  }
  if(cu.sweet)steps.push({kind:'sweet',label:'حط '+cu.sweet+' من الصينية'});
}
function prepDone(){return stepIdx>=steps.length&&steps.length>0;}
function stockKeyFor(kind){
  if(kind.startsWith('jar_'))return kind.slice(4);
  if(['sugar','cane','lemon','mint','ice','sweet'].includes(kind))return kind;
  return null;
}
function buffetScene(){return R(332,100,W-412,762);}
function prepCupPos(){const sc=buffetScene();return[sc.l+sc.w*0.60,sc.b-205];}
function tapCounter(kind,x,y){
  if(animKind){showToast('استنى الإيد تخلص الخطوة');return;}
  const cu=customers[selCust];
  if(!cu||!cu.active||cu.mode!==0){showToast('اختار زبون الأول');return;}
  if(prepDone()){showToast('الطلب جاهز - اضغط قدّم الطلب');return;}
  const st=steps[stepIdx];
  const want=st.kind==='jar_sugar'?'sugar':st.kind;
  let got=kind==='jar_sugar'?'sugar':kind;
  if(want.startsWith('jar_')&&got===want.slice(4))got=want;
  if(want!==got){
    mistakes++;chain=0;
    cu.patience=Math.max(4,cu.patience-3);
    showToast('غلط! الخطوة دلوقتي: '+st.label);
    return;
  }
  const sk=stockKeyFor(kind);
  if(sk&&stock[sk]<=0){
    showToast('خلصت بضاعة '+STOCK_NAME[STOCK_KEYS.indexOf(sk)]+' - اشتري من المتجر');
    return;
  }
  const src=counterBtns[kind];
  animFromX=src?src.cx:x;animFromY=src?src.cy:y;
  if(want.startsWith('pour')){
    const sc=buffetScene();
    const counterLeft=sc.l+sc.w*0.69-Math.min(380,sc.w*0.27);
    animFromX=counterLeft+92+(want==='pour_teapot'?0:want==='pour_kanaka'?96:188);
    animFromY=sc.b-235-34-50;
  }
  toast='';toastUntil=0;
  animItem=want;animT=0;animSoundStage=0;
  animKind=want.startsWith('pour')?'pour':want.startsWith('cup')?'cup'
    :['mint','lemon','ice','sweet','cane'].includes(want)?'extra':'spoon';
  if(animKind==='cup')playSfx(want==='cup_finjan'?'finjan_pick':'glass_pick',0.75);
}
function finishStepAnim(){
  const st=steps[stepIdx],sk=stockKeyFor(st.kind);
  if(sk)stock[sk]=Math.max(0,stock[sk]-1);
  if(st.kind==='sugar')sugarDone++;
  const cu=customers[selCust];
  if(st.kind.startsWith('pour')||st.kind==='cane'){
    fillLevel=1;
    const d=DRINKS[cu.drink];
    fillColor=(d==='coffee'||d==='cocoa'||d==='nescafe')?rgb(80,45,22)
      :d==='karkadeh'?rgb(150,10,40):d==='tamarind'?rgb(120,60,25)
      :d==='sugarcane'?rgb(190,215,110)
      :(d==='anise'||d==='fenugreek')?rgb(215,180,90):rgb(176,84,20);
  }
  if(st.kind==='lemon'&&DRINKS[cu.drink]==='lemon'){fillLevel=0.75;fillColor=rgb(240,225,120);}
  if(st.kind==='sweet')sweetDone=true;
  stepIdx++;animKind='';
  saveAll();
  if(prepDone())showToast('الطلب جاهز! قدّمه لـ'+cu.name);
}
function freeSeat(){
  const seats=tableSets*2;
  for(let i=0;i<seats;i++){
    let taken=false;
    for(const cu of customers)if(cu&&cu.seat===i&&cu.mode>=2&&cu.mode<=4)taken=true;
    if(!taken)return i;
  }
  return -1;
}
function serveOrder(){
  const cu=customers[selCust];
  if(!cu||!cu.active||cu.mode!==0||!prepDone())return;
  chain++;servedTotal++;
  const secs=(Date.now()-cu.orderStart)/1000;
  const quality=mistakes===0?3:mistakes<=2?2:1;
  const gain=DRINK_PRICE[cu.drink]+quality*4+Math.min(chain,8)+(secs<30?5:0)+(cu.sweet?6:0);
  coins+=gain;rep+=quality;
  if(servedTotal%10===0&&level<30)level++;
  saveAll();playSfx('serve',0.85);
  cu.animT=0;
  const wantsSeat=Math.random()<0.65;
  const seat=wantsSeat?freeSeat():-1;
  if(wantsSeat&&seat>=0){cu.mode=2;cu.seat=seat;cu.bubble='هيشربه في المكان';}
  else{cu.mode=1;cu.bubble=wantsSeat?'مفيش مكان.. تيك أواي':'تيك أواي';}
  showToast((quality===3?'إتقان كامل!':quality===2?'شغل حلو!':'تمام!')
    +' كسبت '+gain+' جنيه - '+cu.bubble);
  mistakes=0;
  for(let i=0;i<3;i++)if(customers[i].active&&customers[i].mode===0){selCust=i;break;}
  buildSteps();
}
function updateCustomers(dt){
  for(let i=0;i<3;i++){
    const cu=customers[i];if(!cu)continue;
    if(!cu.active){
      cu.respawn-=dt;
      if(cu.respawn<=0){
        newCustomer(i);
        if(!customers[selCust]||!customers[selCust].active||customers[selCust].mode!==0){
          selCust=i;buildSteps();
        }
      }
      continue;
    }
    if(cu.mode===0){
      if(screen==='PLAY'){
        cu.patience-=dt;
        if(cu.patience<=0){
          chain=0;rep=Math.max(0,rep-2);
          showToast(cu.name+' مشي زعلان من التأخير!');
          cu.mode=1;cu.bubble='اتأخرتوا عليا!';cu.animT=0;
          if(i===selCust){
            for(let j=0;j<3;j++)if(customers[j].active&&customers[j].mode===0){selCust=j;break;}
            buildSteps();
          }
          saveAll();
        }
      }
    }else{
      cu.animT+=dt;
      if(cu.mode===2&&cu.animT>3.4){cu.mode=3;cu.animT=0;}
      else if(cu.mode===3&&cu.animT>7){cu.mode=4;cu.animT=0;}
      else if((cu.mode===1&&cu.animT>2.8)||(cu.mode===4&&cu.animT>3.2)){
        cu.active=false;cu.seat=-1;cu.respawn=1.2;
      }
    }
  }
}
function sceneHeader(title){
  rr(R(0,0,W,96),0,rgba(7,64,74,0.93));
  textFit(title,W/2+290,48,44,Math.min(500,W*0.26),CREAM);
  coinChip(W-28,48);
  textFit('سمعة '+rep+'  طلبات '+servedTotal,250,48,36,460,rgb(255,220,150));
  button('musicMute',R(560,14,860,82),musicMute?'الموسيقى مقفولة':'الموسيقى شغالة',
         musicMute?rgb(130,130,130):PURPLE,28);
}
function sceneButtons(){
  const y=H-108;
  if(scene==='BUFFET'){
    button('sceneOutside',R(36,y,360,y+80),'جوه القهوة',TEAL2,40);
    button('sceneTables',R(384,y,708,y+80),'برا المقهى',PURPLE,40);
  }else if(scene==='OUTSIDE'){
    button('sceneBuffet',R(36,y,400,y+80),'ادخل البوفيه',GREEN,40);
    button('sceneTables',R(424,y,748,y+80),'برا المقهى',PURPLE,40);
  }else{
    button('sceneBuffet',R(36,y,420,y+80),'ارجع البوفيه',GREEN,40);
    button('sceneOutside',R(444,y,800,y+80),'جوه القهوة',TEAL2,40);
  }
  button('shop',R(W-356,y,W-36,y+80),'المتجر والتطوير',ORANGE,38);
}

// ---------- buffet ----------
function heapColor(kind){
  if(kind==='sugar')return rgb(252,252,250);
  if(kind==='jar_tea')return rgb(60,42,26);
  if(kind==='jar_coffee'||kind==='jar_cocoa'||kind==='jar_nescafe')return rgb(95,58,32);
  if(kind==='jar_karkadeh')return rgb(150,18,46);
  if(kind==='jar_anise')return rgb(170,165,105);
  if(kind==='jar_fenugreek')return rgb(205,160,55);
  if(kind==='jar_tamarind')return rgb(110,62,30);
  return null;
}
function drawAnimatedHand(bowlX,bowlY,angle,heap,handW){
  const b=img['hand_spoon'];
  c.save();c.translate(bowlX,bowlY);c.rotate(angle*Math.PI/180);
  if(b){
    const h=handW*b.height/b.width;
    const left=-handW*365/420,top=-h*55/666;
    c.drawImage(b,left,top,handW,h);
  }
  if(heap){
    c.fillStyle=heap;
    c.beginPath();c.ellipse(0,-4,26,13,0,0,7);c.fill();
    c.beginPath();c.arc(-11,-13,10,0,7);c.arc(9,-15,11,0,7);c.arc(0,-7,11,0,7);c.fill();
    c.strokeStyle=rgba(120,90,60,0.45);c.lineWidth=2;
    c.beginPath();c.ellipse(0,-4,26,13,0,0,7);c.stroke();
  }
  c.restore();
}
function drawEmptyHand(left,cx,bottom,width,angle){
  const b=img[left?'hand_left_empty':'hand_right_empty'];
  if(!b)return;
  const h=width*b.height/b.width;
  c.save();c.translate(cx,bottom);c.rotate(angle*Math.PI/180);
  c.drawImage(b,-width/2,-h,width,h);
  c.restore();
}
function drawBuffet(){
  counterBtns={};
  rr(R(0,0,W,H),0,TEAL);
  const sc=buffetScene(),sw=sc.w;
  rr(R(sc.l-8,sc.t-8,sc.r+8,sc.b+8),26,rgb(92,58,32));
  c.save();
  c.beginPath();c.roundRect(sc.l,sc.t,sc.w,sc.h,22);c.clip();
  bmpCover('scene_buffet_hq',sc);
  c.fillStyle=rgba(90,55,25,0.11);c.fillRect(sc.l,sc.t,sc.w,sc.h);
  const opening=R(sc.l+sw*0.56,sc.t+40,sc.r-sw*0.06,sc.b-190);
  const cu=customers[selCust];
  const counterX=sc.l+sw*0.69,counterTop=sc.b-235;
  if(cu&&cu.active&&cu.mode===0){
    const custX=opening.cx+118;
    shadow(custX,counterTop+128,220);
    sprite('char'+cu.portrait+'_order',custX,counterTop+132,398,false);
  }
  const shelfX=sc.l+26,shelfW=470,shelfTop=sc.t+30;
  if(furnOwned[6]){
    shadow(shelfX+shelfW/2,shelfTop+604,shelfW);
    rr(R(shelfX,shelfTop,shelfX+shelfW,shelfTop+600),18,rgb(110,70,38));
    rr(R(shelfX+12,shelfTop+12,shelfX+shelfW-12,shelfTop+588),14,rgb(84,52,30));
    for(let row=0;row<3;row++){
      const boardY=shelfTop+196+row*196;
      const g=c.createLinearGradient(0,boardY-16,0,boardY+6);
      g.addColorStop(0,rgb(170,112,62));g.addColorStop(1,rgb(120,76,40));
      c.fillStyle=g;c.fillRect(shelfX+8,boardY-16,shelfW-16,22);
    }
  }
  const counterHalf=Math.min(380,sw*0.27);
  shadow(counterX,sc.b-4,counterHalf*2);
  const counter=R(counterX-counterHalf,counterTop,counterX+counterHalf,sc.b);
  gradRect(counter,rgb(238,222,196),rgb(205,182,148));
  const ctop=R(counter.l-26,counterTop-34,counter.r+26,counterTop+16);
  const g2=c.createLinearGradient(0,ctop.t,0,ctop.b);
  g2.addColorStop(0,rgb(186,124,68));g2.addColorStop(1,rgb(132,84,44));
  c.fillStyle=g2;c.beginPath();c.roundRect(ctop.l,ctop.t,ctop.w,ctop.h,14);c.fill();
  const cols=[rgb(30,160,190),ORANGE,rgb(20,170,140),RED];
  for(let i=0;i<16;i++){
    c.fillStyle=cols[i%cols.length];
    const x=counter.l+20+i*(counter.w-40)/16;
    c.beginPath();
    c.moveTo(x,counter.b-52);
    c.lineTo(x+(counter.w-40)/16,counter.b-52);
    c.lineTo(x+(counter.w-40)/32,counter.b-16);
    c.closePath();c.fill();
  }
  if(furnOwned[7]){
    const vx=counter.l+58,vy=counterTop-34;
    shadow(vx+72,vy+4,210);
    bmpFit('teapot_buffet',vx,vy-44,96);
    bmpFit('kanaka_buffet',vx+80,vy-40,88);
    bmpFit('karkadeh_buffet',vx+156,vy-40,88);
  }
  c.restore();
  // queue
  for(let i=0;i<3;i++){
    const cc=customers[i];
    const r=R(16,100+i*164,316,100+i*164+150);
    rr(r,26,CREAM);
    const sel=i===selCust&&cc.active&&cc.mode===0;
    rrStroke(r,26,sel?ORANGE:GOLD,sel?7:3);
    if(!cc.active){textFit('زبون جاي...',r.cx,r.cy,34,270,BROWN);continue;}
    sprite('char'+cc.portrait+'_order',r.l+56,r.b-10,136,false);
    textFit(cc.name,r.l+194,r.t+34,28,196,BROWN);
    if(cc.mode===0){
      bmpFit(DRINK_IMG[cc.drink],r.l+138,r.t+86,52);
      textFit(DRINK_NAME[cc.drink],r.l+226,r.t+86,29,140,TEAL);
      const bar=R(r.l+116,r.b-28,r.r-16,r.b-13);
      rr(bar,8,rgb(225,215,195));
      const f=Math.max(0,cc.patience/cc.patienceMax);
      rr(R(bar.l,bar.t,bar.l+bar.w*f,bar.b),8,f>0.5?GREEN:f>0.25?ORANGE:RED);
      btns.push({r,id:'cust'+i});
    }else{
      textWrap(cc.bubble,r.l+202,r.t+92,28,196,rgb(20,120,90));
    }
  }
  const ready=prepDone()&&cu&&cu.active&&cu.mode===0;
  button('serve',R(16,604,316,684),'قدّم الطلب',ready?GREEN:rgb(130,135,130),42);
  button('redo',R(16,696,316,762),'ابدأ من جديد',TEAL2,34);
  // jars
  if(furnOwned[6]){
    for(let i=0;i<9;i++){
      const row=(i/3)|0,col=i%3;
      const cx=shelfX+85+col*150,cy=shelfTop+98+row*196;
      const cell=R(cx-74,cy-96,cx+74,cy+96);
      shadow(cx,cy+88,118);
      if(starter||stock[JARS[i]]>0)bmpFit('jar_'+JARS[i],cx,cy-6,178);
      const sel=steps.length&&stepIdx<steps.length
        &&(steps[stepIdx].kind==='jar_'+JARS[i]
          ||(JARS[i]==='sugar'&&steps[stepIdx].kind==='sugar'));
      if(sel)rrStroke(cell,24,ORANGE,7);
      const st=stock[JARS[i]];
      c.fillStyle=st>0?TEAL:RED;
      c.beginPath();c.arc(cell.l+26,cell.b-26,23,0,7);c.fill();
      rrStroke(R(cell.l+3,cell.b-49,cell.l+49,cell.b-3),23,'#fff',3);
      textFit(String(st),cell.l+26,cell.b-26,25,42,'#fff');
      counterBtns['jar_'+JARS[i]]=cell;
    }
    counterBtns['sugar']=counterBtns['jar_sugar'];
  }
  if(cu&&cu.active&&cu.mode===0){
    const bub=R(sc.l+sw*0.52,118,sc.r-40,212);
    rr(bub,38,'#fff');rrStroke(bub,38,GOLD,4);
    textWrap(cu.name+'، '+orderText(cu),bub.cx,bub.cy,34,bub.w-56,BROWN);
  }
  const cup=prepCupPos();
  drawPrepCup(cu,cup[0],cup[1]);
  // recipe panel
  const panel=R(W-396,100,W-16,762);
  rr(panel,28,rgba(255,246,226,0.96));rrStroke(panel,28,GOLD,4);
  if(cu&&cu.active&&cu.mode===0){
    sprite('char'+cu.portrait+'_order',panel.cx,panel.t+132,124,false);
    textFit(cu.name,panel.cx,panel.t+162,36,348,BROWN);
    textWrap(orderText(cu),panel.cx,panel.t+214,33,348,TEAL);
    c.fillStyle=rgba(150,110,60,0.27);
    c.fillRect(panel.l+28,panel.t+258,panel.w-56,4);
    const ly=panel.t+296;
    const from=Math.max(0,Math.min(stepIdx-2,Math.max(0,steps.length-6)));
    for(let i=from;i<steps.length&&i<from+6;i++){
      const done=i<stepIdx,cur=i===stepIdx;
      const cy=ly+(i-from)*44;
      c.fillStyle=done?GREEN:cur?ORANGE:rgb(180,165,140);
      c.beginPath();c.arc(panel.r-42,cy,17,0,7);c.fill();
      if(done)drawCheck(panel.r-42,cy,10,'#fff');
      else textFit(String(i+1),panel.r-42,cy,26,32,'#fff');
      textFit(steps[i].label,panel.cx-24,cy,30,292,done?rgb(90,150,100):BROWN);
    }
    if(cu.sugar>0){
      const chip=R(panel.l+58,panel.b-72,panel.r-58,panel.b-18);
      rr(chip,27,rgb(255,236,200));rrStroke(chip,27,ORANGE,3);
      textFit('سكر '+sugarDone+' من '+cu.sugar,chip.cx,chip.cy,36,300,rgb(190,100,10));
    }
  }else{
    textWrap('اختار زبون من الشمال',panel.cx,panel.cy,38,340,BROWN);
  }
  // tools row
  const tools=[['cup_tea','glass_tea','كوباية شاي'],['cup_finjan','glass_finjan','فنجان'],
    ['cup_tall','glass_tall','كوباية'],['pour_teapot','teapot_buffet','البراد'],
    ['pour_kanaka','kanaka_buffet','الكنكة'],['pour_jug','karkadeh_buffet','الإبريق'],
    ['ice','ice_bucket','ثلج'],['mint','mint_fresh','نعناع'],
    ['lemon','lemon_fresh','ليمون'],['cane','cane_stalks','قصب'],['sweet','sweets_tray','حلويات']];
  const tw=sc.w/11;
  for(let i=0;i<tools.length;i++){
    const cx=sc.r-tw*i-tw/2;
    const r=R(cx-tw/2+4,778,cx+tw/2-4,916);
    const sel=steps.length&&stepIdx<steps.length&&steps[stepIdx].kind===tools[i][0];
    rr(r,22,sel?rgb(255,236,200):CREAM);
    if(sel)rrStroke(r,22,ORANGE,6);
    bmpFit(tools[i][1],cx,830,82);
    textFit(tools[i][2],cx,892,25,tw-12,BROWN);
    const sk=stockKeyFor(tools[i][0]);
    if(sk){
      const st=stock[sk];
      c.fillStyle=st>0?TEAL:RED;
      c.beginPath();c.arc(r.r-20,r.t+22,21,0,7);c.fill();
      textFit(String(st),r.r-20,r.t+22,24,38,'#fff');
    }
    counterBtns[tools[i][0]]=r;
  }
  const restX=cup[0]-330,restY=counterTop+96;
  if(animKind!=='spoon')drawEmptyHand(true,cup[0]-360,sc.b+18,212,-4);
  if(!animKind){
    drawEmptyHand(false,cup[0]+360,sc.b+18,212,4);
  }else{
    const dur=animKind==='pour'?1.6:animKind==='spoon'?1.35:1.15;
    const t=clampF(animT/dur,0,1);
    const sx=animFromX,sy=animFromY,tx=cup[0],ty=cup[1]-96;
    let hx,hy,angle=-8,heap=null;
    if(animKind==='spoon'){
      if(t<0.34){const u=smooth(t/0.34);
        hx=lerp(restX,sx,u);hy=lerp(restY,sy-40,u)-Math.sin(u*Math.PI)*60;angle=lerp(-8,18,u);
      }else if(t<0.50){const u=(t-0.34)/0.16;
        hx=sx;hy=sy-40+Math.sin(u*Math.PI)*46;angle=18-u*30;
        if(u>0.55)heap=heapColor(animItem);
      }else if(t<0.80){const u=smooth((t-0.50)/0.30);
        hx=lerp(sx,tx,u);hy=lerp(sy-40,ty,u)-Math.sin(u*Math.PI)*80;angle=lerp(-12,-6,u);
        heap=heapColor(animItem);
      }else if(t<0.92){const u=(t-0.80)/0.12;
        hx=tx;hy=ty;angle=-6+Math.sin(u*Math.PI)*58;
        heap=u<0.45?heapColor(animItem):null;
        if(u>=0.45){
          c.fillStyle=heapColor(animItem)||'#fff';
          for(let i=0;i<7;i++){c.beginPath();
            c.arc(tx-24+i*8,ty+18+(u-0.45)*130+(i%3)*12,4,0,7);c.fill();}
        }
      }else{const u=smooth((t-0.92)/0.08);
        hx=lerp(tx,restX,u);hy=lerp(ty,restY,u);angle=lerp(-6,-8,u);
      }
      drawAnimatedHand(hx,hy,angle,heap,244);
    }else if(animKind==='pour'){
      const tool=animItem==='pour_teapot'?'teapot_buffet'
        :animItem==='pour_kanaka'?'kanaka_buffet':'karkadeh_buffet';
      let vx,vy,tilt=0;
      if(t<0.30){const u=smooth(t/0.30);
        hx=lerp(cup[0]+390,sx+70,u);hy=lerp(sc.b+18,sy+150,u);vx=sx;vy=sy;
      }else if(t<0.55){const u=smooth((t-0.30)/0.25);
        vx=lerp(sx,tx+130,u);vy=lerp(sy,ty-30,u)-Math.sin(u*Math.PI)*50;
        hx=vx+70;hy=vy+170;
      }else if(t<0.86){const u=(t-0.55)/0.31;
        vx=tx+130;vy=ty-30;tilt=-42*Math.sin(Math.min(1,u*1.15)*Math.PI);
        hx=vx+70;hy=vy+170;
        if(u>0.12&&u<0.92){
          c.fillStyle=rgba(190,120,55,0.84);
          c.beginPath();c.roundRect(tx-7,ty+6,14,cup[1]+40-(ty+6),7);c.fill();
          c.fillStyle=rgba(255,255,255,0.47);
          for(let i=0;i<3;i++){
            const stx=tx-42+i*42,sty=cup[1]-60-((animT*90+i*34)%84);
            c.beginPath();c.arc(stx,sty,14+i*4,0,7);c.fill();
          }
        }
      }else{const u=smooth((t-0.86)/0.14);
        vx=lerp(tx+130,sx,u);vy=lerp(ty-30,sy,u);
        hx=lerp(tx+200,cup[0]+390,u);hy=lerp(ty+140,sc.b+18,u);
      }
      drawEmptyHand(false,hx,hy,206,tilt*0.35);
      c.save();c.translate(vx,vy);c.rotate(tilt*Math.PI/180);bmpFit(tool,0,0,192);c.restore();
    }else{
      const itemImg=animItem==='cup_tea'?'glass_tea'
        :animItem==='cup_finjan'?'glass_finjan'
        :animItem==='cup_tall'?'glass_tall'
        :animItem==='mint'?'mint_fresh'
        :animItem==='lemon'?'lemon_fresh'
        :animItem==='ice'?'ice_bucket'
        :animItem==='cane'?'cane_stalks':'sweets_tray';
      const destX=animKind==='cup'?cup[0]:animItem==='sweet'?cup[0]+168:cup[0];
      const destY=animKind==='cup'?cup[1]:animItem==='sweet'?cup[1]+62:cup[1]-54;
      let ix,iy;const carried=t>=0.22&&t<0.92;
      if(t<0.22){const u=smooth(t/0.22);
        hx=lerp(cup[0]+390,sx+60,u);hy=lerp(sc.b+18,sy+150,u)-Math.sin(u*Math.PI)*40;
        ix=sx;iy=sy;
      }else if(t<0.80){const u=smooth((t-0.22)/0.58);
        ix=lerp(sx,destX,u);iy=lerp(sy,destY,u)-Math.sin(u*Math.PI)*70;
        hx=ix+64;hy=iy+150;
      }else if(t<0.92){
        ix=destX;iy=destY;hx=ix+64;hy=iy+150;
      }else{const u=smooth((t-0.92)/0.08);
        ix=destX;iy=destY;
        hx=lerp(ix+64,cup[0]+390,u);hy=lerp(iy+150,sc.b+18,u);
      }
      drawEmptyHand(false,hx,hy,204,-5);
      if(carried)bmpFit(itemImg,ix,iy,animKind==='cup'?168:animItem==='sweet'?104:82);
    }
  }
  sceneHeader('بوفيه '+cafeName+'، اصنع الطلب بنفسك');
  sceneButtons();
}
function drawPrepCup(cu,cx,cy){
  c.fillStyle=rgba(0,0,0,0.35);
  c.beginPath();c.ellipse(cx,cy+103,118,19,0,0,7);c.fill();
  c.fillStyle=rgb(255,250,238);
  c.beginPath();c.ellipse(cx,cy+90,124,22,0,0,7);c.fill();
  rrStroke(R(cx-124,cy+68,cx+124,cy+112),24,GOLD,3);
  const started=stepIdx>0||animKind;
  if(!started||!cu||!cu.active||cu.mode!==0){
    const lab=R(cx-130,cy-34,cx+130,cy+34);
    rr(lab,34,rgba(7,64,74,0.84));
    textFit('مكان التحضير',cx,cy,38,240,rgb(255,238,200));
    return;
  }
  const d=DRINKS[cu.drink];
  const finjan=d==='coffee'||d==='cocoa'||d==='nescafe';
  const cupImg=finjan?'glass_finjan'
    :(d==='tea'||d==='anise'||d==='fenugreek')?'glass_tea':'glass_tall';
  const topY=cy-(finjan?58:82),botY=cy+66;
  const topHalf=finjan?58:48,botHalf=finjan?34:40;
  const vessel=new Path2D();
  vessel.moveTo(cx-topHalf,topY);vessel.lineTo(cx+topHalf,topY);
  vessel.lineTo(cx+botHalf,botY);vessel.quadraticCurveTo(cx,botY+14,cx-botHalf,botY);
  vessel.closePath();
  let fill=fillLevel;
  if(animKind==='pour')fill=clampF((animT/1.6-0.55)/0.31,0,1);
  if(animItem==='cane'&&animKind==='extra')fill=Math.max(fill,clampF((animT/1.15-0.45)/0.4,0,1));
  bmpFit(cupImg,cx,cy,190);
  c.save();c.clip(vessel);
  let dryKind='',hasMint=false,hasLemon=false,hasIce=false;
  for(let i=0;i<Math.min(stepIdx,steps.length);i++){
    const k=steps[i].kind;
    if(k.startsWith('jar_'))dryKind=k;
    if(k==='mint')hasMint=true;
    if(k==='lemon'&&d!=='lemon')hasLemon=true;
    if(k==='ice')hasIce=true;
  }
  if(dryKind){
    c.fillStyle=heapColor(dryKind);
    c.beginPath();c.ellipse(cx,botY-11,42,19,0,0,7);c.fill();
    for(let i=0;i<14;i++){c.beginPath();
      c.arc(cx-34+(i*17)%68,botY-12-(i%4)*6,4,0,7);c.fill();}
  }
  if(fill>0){
    const lh=(botY-topY-12)*fill,surfY=botY-lh;
    c.fillStyle=fillColor||rgb(176,84,20);
    c.fillRect(cx-topHalf-4,surfY,topHalf*2+8,botY+4-surfY);
    c.fillStyle=rgba(255,255,255,0.35);
    c.beginPath();c.ellipse(cx,surfY,topHalf-6,7,0,0,7);c.fill();
    if(sugarDone>0){
      c.fillStyle=rgba(255,255,255,0.37);
      for(let i=0;i<sugarDone;i++){
        c.beginPath();c.ellipse(cx-3+i*2,surfY+22+i*18,34-i*10,8,0,0,7);c.fill();}
      c.fillStyle=rgba(255,255,255,0.75);
      for(let i=0;i<sugarDone*7;i++){c.beginPath();
        c.arc(cx-36+(i*23)%72,surfY+12+(i*19)%Math.max(20,lh-16),2.6,0,7);c.fill();}
    }
  }else if(sugarDone>0){
    c.fillStyle=rgb(252,252,248);
    c.beginPath();c.ellipse(cx,botY-9,38,15,0,0,7);c.fill();
    for(let i=0;i<sugarDone*9;i++){c.beginPath();
      c.arc(cx-34+(i*15)%68,botY-14-(i%5)*5,3.2,0,7);c.fill();}
  }
  if(hasIce){
    c.fillStyle=rgba(220,242,255,0.80);
    const iy=fill>0?botY-(botY-topY-12)*fill+8:botY-42;
    c.beginPath();c.roundRect(cx-38,iy,32,30,8);c.fill();
    c.beginPath();c.roundRect(cx+4,iy+12,32,30,8);c.fill();
    c.fillStyle=rgba(255,255,255,0.59);
    c.beginPath();c.roundRect(cx-32,iy+5,18,11,5);c.fill();
  }
  if(hasMint){
    c.fillStyle=rgb(28,150,70);
    for(let i=0;i<5;i++){
      const mx=cx-30+i*15,my=topY+18+(i%2)*14;
      c.save();c.translate(mx,my);c.rotate((-35+i*18)*Math.PI/180);
      c.beginPath();c.ellipse(0,0,8,20,0,0,7);c.fill();c.restore();
    }
  }
  if(hasLemon){
    c.fillStyle=rgb(250,220,70);
    c.beginPath();c.arc(cx+34,topY+22,24,0,7);c.fill();
    c.fillStyle=rgb(255,245,170);
    c.beginPath();c.arc(cx+34,topY+22,17,0,7);c.fill();
    c.strokeStyle=rgb(240,200,60);c.lineWidth=3;
    for(let i=0;i<4;i++){
      c.beginPath();c.moveTo(cx+34,topY+22);
      c.lineTo(cx+34+Math.cos(i*Math.PI/2)*16,topY+22+Math.sin(i*Math.PI/2)*16);c.stroke();
    }
  }
  c.restore();
  c.strokeStyle=rgba(255,255,255,0.67);c.lineWidth=4;
  c.beginPath();c.ellipse(cx,topY,topHalf,9,0,0,7);c.stroke();
  c.stroke(vessel);
  if(sweetDone)bmpFit('sweets_tray',cx+168,cy+62,118);
  if(prepDone()){
    const chip=R(cx-118,cy-196,cx+118,cy-140);
    rr(chip,28,rgba(18,90,48,0.92));rrStroke(chip,28,rgb(140,255,170),3);
    textFit('جاهز',cx-24,chip.cy,42,170,rgb(210,255,220));
    drawCheck(cx+62,chip.cy,22,rgb(140,255,170));
  }
}

// ---------- inside cafe / outside terrace ----------
function walkPoint(pts,t){
  let total=0;const seg=[];
  for(let i=0;i<pts.length-1;i++){
    seg[i]=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);total+=seg[i];
  }
  let d=clampF(t,0,1)*total;
  for(let i=0;i<seg.length;i++){
    if(d<=seg[i]||i===seg.length-1){
      const u=seg[i]===0?0:clampF(d/seg[i],0,1);
      return[lerp(pts[i][0],pts[i+1][0],u),lerp(pts[i][1],pts[i+1][1],u),pts[i+1][0]-pts[i][0]];
    }
    d-=seg[i];
  }
  return[pts[pts.length-1][0],pts[pts.length-1][1],1];
}
function drawWalker(cu,pts,t,pose,baseH){
  const wp=walkPoint(pts,t);
  const bob=Math.abs(Math.sin(cu.animT*9))*9;
  const sc=0.82+0.28*clampF(wp[1]/H,0,1);
  shadow(wp[0],wp[1]+6,210*sc);
  sprite('char'+cu.portrait+pose,wp[0],wp[1]-bob,baseH*sc,wp[2]<0);
}
function queueX(slot){return W*[0.15,0.57,0.80][Math.min(slot,2)];}
function drawOutside(){
  const area=R(0,84,W,H);
  bmpCover('scene_inside_hq',area);
  c.fillStyle=rgba(255,190,110,0.07);c.fillRect(area.l,area.t,area.w,area.h);
  const menu=R(W*0.63,140,W*0.85,420);
  rr(menu,18,rgb(58,40,26));rrStroke(menu,18,GOLD,5);
  textFit('قائمة المشروبات',menu.cx,menu.t+42,38,400,rgb(255,238,200));
  const menuLines=['شاي 5    قهوة 10','كركديه 8    قصب 7','ليمون 8    يانسون 6','حلبة 6    تمر هندي 8','كاكاو 12    نسكافيه 12'];
  for(let i=0;i<menuLines.length;i++)
    textFit(menuLines[i],menu.cx,menu.t+94+i*36,32,400,rgb(245,230,205));
  for(let i=0;i<3;i++){
    const lx=W*(0.20+i*0.17);
    c.fillStyle=rgb(70,44,24);c.fillRect(lx-3,84,6,112);
    c.fillStyle=rgba(255,205,120,0.20);
    c.beginPath();c.arc(lx,238,74,0,7);c.fill();
    bmpFit('furn_lanterns',lx,240,104);
  }
  c.fillStyle=rgba(150,52,44,0.47);
  c.beginPath();c.ellipse(W*0.50,H-173,W*0.26,77,0,0,7);c.fill();
  c.fillStyle=rgba(210,160,90,0.35);
  c.beginPath();c.ellipse(W*0.50,H-173,W*0.20,53,0,0,7);c.fill();
  drawInFurniture(area);
  const queueBase=area.t+area.h*0.92;
  let slot=0;
  for(let i=0;i<3;i++){
    const cu=customers[i];
    if(!cu.active)continue;
    if(cu.mode===0){
      const sl=Math.min(slot,2),x=queueX(sl);
      shadow(x,queueBase+6,210);
      sprite('char'+cu.portrait+'_order',x,queueBase,385,false);
      const bub=R(x-142,queueBase-530,x+142,queueBase-426);
      rr(bub,36,'#fff');rrStroke(bub,36,GOLD,3);
      textWrap(cu.name+'، '+orderText(cu),x,bub.cy,28,258,BROWN);
      btns.push({r:R(x-125,queueBase-430,x+125,queueBase),id:'cust'+i});
      slot++;
    }else if(cu.mode===1){
      const startX=queueX(i);
      if(cu.animT<0.5){
        shadow(startX,queueBase+6,210);
        sprite('char'+cu.portrait+'_take',startX,queueBase,430,false);
      }else{
        drawWalker(cu,[[startX,queueBase],[startX,H-64],[-190,H-64]],
                   (cu.animT-0.5)/2.3,'_takeaway',430);
      }
      if(cu.animT<1.7){
        const bx=Math.max(230,Math.min(startX,W-300));
        const bub=R(bx-195,queueBase-530,bx+195,queueBase-434);
        rr(bub,36,'#fff');rrStroke(bub,36,GOLD,3);
        textWrap(cu.bubble,bub.cx,bub.cy,34,366,BROWN);
      }
    }
  }
  sceneHeader('جوه القهوة، '+cafeName);
  sceneButtons();
}
function drawNile(area){
  const bg=img['scene_terrace_noboat'];
  if(!bg){drawBackdrop(area);return;}
  const s=Math.max(area.w/2560,area.h/1440);
  const dw=2560*s,dh=1440*s;
  const left=area.cx-dw/2,top=area.cy-dh/2;
  c.save();c.beginPath();c.rect(area.l,area.t,area.w,area.h);c.clip();
  c.drawImage(bg,left,top,dw,dh);
  const t=performance.now()/1000;
  const river=[[0.660,0.278],[0.730,0.272],[0.800,0.278],[0.880,0.286],
    [0.960,0.294],[1.000,0.300],[1.000,0.605],[0.880,0.560],[0.800,0.528],
    [0.725,0.502],[0.660,0.470],[0.620,0.410],[0.632,0.340]];
  const clip=new Path2D();
  river.forEach((p,i)=>{
    const x=left+p[0]*dw,y=top+p[1]*dh;
    if(i===0)clip.moveTo(x,y);else clip.lineTo(x,y);
  });
  clip.closePath();
  c.save();c.clip(clip);
  for(let i=0;i<5;i++){
    const yy=top+dh*(0.30+i*0.062);
    const off=((t*9+i*130)%260)-130;
    const g=c.createLinearGradient(left+dw*0.62+off,yy,left+dw+off,yy);
    g.addColorStop(0,rgba(190,225,245,0));g.addColorStop(1,rgba(190,225,245,0.13));
    c.fillStyle=g;c.fillRect(left+dw*0.60,yy,dw*0.40,dh*0.030);
  }
  c.lineCap='round';
  for(let i=0;i<110;i++){
    const h1=((i*2654435761)%1000)/1000;
    const h2=((i*40503+7717)%1000)/1000;
    const depth=0.285+h2*0.30;
    const speed=0.006+(depth-0.285)*0.030;
    const nx=0.625+((h1+t*speed)%0.375);
    const ny=depth+Math.sin(t*0.9+i*1.7)*0.0016;
    const len=dw*(0.008+(depth-0.285)*0.075);
    const x=left+nx*dw,y=top+ny*dh;
    const alpha=(46+70*(0.5+0.5*Math.sin(t*1.6+i*2.39)))/255;
    c.strokeStyle=rgba(235,248,255,alpha);
    c.lineWidth=1.4+(depth-0.285)*7;
    c.beginPath();
    c.moveTo(x-len/2,y);
    c.quadraticCurveTo(x-len/6,y-len*0.07,x+len/6,y);
    c.quadraticCurveTo(x+len/3,y+len*0.05,x+len/2,y-len*0.02);
    c.stroke();
  }
  for(let i=0;i<80;i++){
    const h1=((i*2246822519)%1000)/1000;
    const h2=((i*3266489917+12345)%1000)/1000;
    const nx=0.83+h1*0.17,ny=0.315+h2*0.27;
    const tw=0.5+0.5*Math.sin(t*3.4+i*4.7);
    if(tw<0.55)continue;
    const x=left+nx*dw,y=top+ny*dh;
    const r=1.6+(ny-0.315)*9;
    c.fillStyle=rgba(255,244,200,0.59*tw);
    c.beginPath();c.ellipse(x,y,r*2.2,r*0.5,0,0,7);c.fill();
  }
  for(let i=0;i<34;i++){
    const h1=((i*1566083941)%1000)/1000;
    const nx=0.66+h1*0.33;
    const x=left+nx*dw+Math.sin(t*1.8+i*2.1)*5;
    const y0=top+dh*0.292,y1=y0+dh*(0.03+h1*0.05);
    c.strokeStyle=rgba(255,226,170,0.15);c.lineWidth=2.4;
    c.beginPath();c.moveTo(x,y0);
    c.lineTo(x+Math.sin(t*2.2+i)*4,y1);c.stroke();
  }
  c.restore();
  const boat=img['boat_felucca'];
  const drift=Math.sin(t*2*Math.PI/52)*dw*0.0022;
  const bob=Math.sin(t*2*Math.PI/5.4)*dh*0.0022;
  const bx=left+0.7805*dw+drift,by=top+0.0014*dh+bob;
  const bw=(0.8730-0.7805)*dw,bh=(0.4674-0.0014)*dh;
  const hullY=by+bh*0.985,hullCx=bx+bw*0.52;
  for(let i=0;i<5;i++){
    const ph=((t*0.22+i*0.2)%1);
    const rw=bw*(0.34+ph*0.55),rh=dh*(0.006+ph*0.016);
    c.strokeStyle=rgba(240,250,255,0.20*(1-ph));c.lineWidth=2.2;
    c.beginPath();c.ellipse(hullCx,hullY,rw,rh,0,18*Math.PI/180,162*Math.PI/180);c.stroke();
  }
  for(let i=0;i<16;i++){
    const fx=hullCx-bw*0.34+bw*0.68*i/15+Math.sin(t*2.4+i*1.9)*4;
    c.strokeStyle=rgba(255,238,205,0.09);c.lineWidth=2;
    c.beginPath();c.moveTo(fx,hullY+4);
    c.lineTo(fx+Math.sin(t*3+i)*3,hullY+dh*0.028);c.stroke();
  }
  if(boat){
    c.save();
    c.translate(hullCx,hullY);
    c.rotate(Math.sin(t*2*Math.PI/7.5)*0.28*Math.PI/180);
    c.translate(-hullCx,-hullY);
    c.drawImage(boat,bx,by,bw,bh);
    c.restore();
  }
  const mx=left+0.940*dw,my=top+0.386*dh;
  for(let i=0;i<3;i++){
    const ph=((t*0.3+i*0.33)%1);
    const rw=dw*(0.018+ph*0.030),rh=dh*(0.004+ph*0.009);
    c.strokeStyle=rgba(240,250,255,0.19*(1-ph));c.lineWidth=1.8;
    c.beginPath();c.ellipse(mx,my,rw,rh,0,15*Math.PI/180,165*Math.PI/180);c.stroke();
  }
  c.fillStyle=rgba(255,190,110,0.10);c.fillRect(area.l,area.t,area.w,area.h);
  c.restore();
}
function drawTables(){
  const area=R(0,84,W,H);
  drawNile(area);
  drawFacade(area,0.34);
  const fs=furnScale(area);
  if(furnOwned[4]){const pp=furnPos(area,4);drawLanterns(pp[0],pp[1],fs,248*fs);}
  if(furnOwned[3]){const pp=furnPos(area,3);drawSign(pp[0],pp[1],470*fs,cafeName);}
  if(furnOwned[2]){const pp=furnPos(area,2);
    shadow(pp[0],pp[1]+5,240*fs);bmpWidth('furn_umbrella',pp[0],pp[1],470*fs);}
  if(furnOwned[5]){const pp=furnPos(area,5);
    shadow(pp[0],pp[1]+5,190*fs);bmpWidth('furn_plants',pp[0],pp[1],260*fs);}
  let seated=0;
  const order=[2,3,0,1];
  for(const t of order){
    if(t>=tableSets||!furnOwned[1])continue;
    const tp=tableSetPos(area,t),sc=tableScale(area,tp[1]);
    shadow(tp[0],tp[1]+6,470*sc);
    bmpWidth('furn_chair_left',tp[0]-140*sc,tp[1],175*sc);
    bmpWidth('furn_chair_right',tp[0]+140*sc,tp[1],175*sc);
    for(let i=0;i<3;i++){
      const cu=customers[i];
      if(!cu.active||cu.seat<0||((cu.seat/2)|0)!==t||cu.mode!==3)continue;
      const side=cu.seat%2;
      const chairX=tp[0]+(side===0?-140*sc:140*sc);
      shadow(chairX,tp[1]+4,210*sc);
      const phase=((Date.now()/1800|0)+cu.seat)%3;
      sprite('char'+cu.portrait+(phase===0?'_drink':'_seated'),chairX,tp[1],360*sc,side===1);
      seated++;
    }
    bmpWidth('furn_table',tp[0],tp[1],235*sc);
    for(let i=0;i<3;i++){
      const cu=customers[i];
      if(!cu.active||cu.seat<0||((cu.seat/2)|0)!==t||cu.mode!==3)continue;
      const side=cu.seat%2;
      const chairX=tp[0]+(side===0?-140*sc:140*sc);
      const tableTopY=tp[1]-bmpH('furn_table',235*sc)+42*sc;
      const drinkX=tp[0]+(side===0?-42*sc:42*sc);
      c.fillStyle=rgba(0,0,0,0.10);
      c.beginPath();c.ellipse(drinkX,tableTopY+sc,34*sc,9*sc,0,0,7);c.fill();
      bmpFit(DRINK_IMG[cu.drink],drinkX,tableTopY-36*sc,62*sc);
      const chipX=Math.max(142,Math.min(chairX+(side===0?-38*sc:38*sc),W-142));
      let chipLift=0;
      if(side===0&&t>0)for(let j=0;j<3;j++){
        const oc=customers[j];
        if(oc.active&&oc.mode===3&&oc.seat===(t-1)*2+1)chipLift=58;
      }
      const chip=R(chipX-132,tp[1]-360*sc-64-chipLift,chipX+132,tp[1]-360*sc-10-chipLift);
      rr(chip,27,rgba(255,246,226,0.91));rrStroke(chip,27,GOLD,3);
      textFit(cu.name+'، '+DRINK_NAME[cu.drink],chipX,chip.cy,25,244,BROWN);
      let companion=false;
      for(let j=0;j<3;j++){const oc=customers[j];
        if(oc.active&&oc.mode===3&&((oc.seat/2)|0)===t&&oc.seat!==cu.seat)companion=true;}
      if(companion&&(((Date.now()/2600|0)+cu.seat)%2===0)){
        const chat=['الجو حلو على النيل','المشروب مظبوط','أسوان جميلة النهاردة','قعدة ترد الروح'];
        const talk=R(chipX-118,chip.t-62,chipX+118,chip.t-8);
        rr(talk,27,'#fff');rrStroke(talk,27,GOLD,3);
        textFit(chat[(cu.portrait+((Date.now()/5200)|0))%chat.length],chipX,talk.cy,25,222,BROWN);
      }
    }
  }
  for(let i=0;i<3;i++){
    const cu=customers[i];
    if(!cu.active||cu.seat<0||(cu.mode!==2&&cu.mode!==4))continue;
    const set=Math.max(0,Math.min(tableSets-1,(cu.seat/2)|0));
    const side=cu.seat%2;
    const tp=tableSetPos(area,set),sc=tableScale(area,tp[1]);
    const chairX=tp[0]+(side===0?-140*sc:140*sc);
    const approachX=chairX+(side===0?-105*sc:105*sc);
    const laneY=H-152,startX=W*0.30;
    if(cu.mode===2){
      if(cu.animT<0.45){
        shadow(startX,laneY+6,210);
        sprite('char'+cu.portrait+'_take',startX,laneY,420,false);
      }else{
        drawWalker(cu,[[startX,laneY],[approachX,laneY],[approachX,tp[1]],[chairX,tp[1]]],
                   (cu.animT-0.45)/2.95,'_walk',420);
      }
    }else{
      if(cu.animT<0.65){
        shadow(chairX,tp[1]+4,210*sc);
        sprite('char'+cu.portrait+'_rise',chairX,tp[1],400*sc,side===1);
      }else{
        drawWalker(cu,[[chairX,tp[1]],[approachX,tp[1]],[approachX,laneY],[-190,laneY]],
                   (cu.animT-0.65)/2.55,'_bye',420);
      }
    }
    if(cu.animT<1.5){
      const bx=Math.max(660,Math.min(approachX,W-320));
      const by=Math.max(300,tp[1]-560);
      const bub=R(bx-205,by,bx+205,by+96);
      rr(bub,36,'#fff');rrStroke(bub,36,GOLD,3);
      textWrap(cu.name+'، '+cu.bubble,bx,bub.cy,33,386,BROWN);
    }
  }
  const chip=R(W/2-430,104,W/2+430,168);
  rr(chip,32,rgba(7,64,74,0.89));rrStroke(chip,32,GOLD,3);
  textFit('قاعدين بيشربوا '+seated+'، كراسي فاضية '+Math.max(0,tableSets*2-seated),
          W/2,136,37,820,'#fff');
  sceneHeader('برا المقهى، '+cafeName);
  sceneButtons();
}

// ---------- shop ----------
function drawShop(){
  const area=R(0,96,W-640,H-118);
  drawAreaPreview(area,shopTab===3?2:shopTab===4?0:shopTab);
  const hint=shopTab<3
    ?(shopTab===2?'أنت تفرش: داخل البوفيه - الرفوف والأدوات مكانها ثابت'
                 :'أنت تفرش: '+AREA_NAME[shopTab]+' - اسحب الفرش ورتبه هنا بس')
    :shopTab===3?'بضاعة البوفيه':'دهان واجهة المقهى';
  rr(R(area.cx-250,118,area.cx+570,182),32,rgba(7,64,74,0.84));
  textFit(hint,area.cx+160,150,35,780,'#fff');
  const panel=R(W-640,96,W,H-118);
  rr(panel,0,rgba(7,64,74,0.96));
  for(let i=0;i<3;i++){
    const r=R(W-624+i*208,112,W-624+i*208+196,188);
    button('tab'+i,r,AREA_NAME[i],shopTab===i?ORANGE:TEAL2,31);
  }
  button('tab3',R(W-624,200,W-624+304,272),'البضاعة',shopTab===3?ORANGE:TEAL2,36);
  button('tab4',R(W-304,200,W-16,272),'الدهان',shopTab===4?ORANGE:TEAL2,36);
  let y=292;
  if(shopTab<3){
    y=furnRows(panel,y,shopTab,104);
    if(shopTab===0){
      const r=R(W-626,y+6,W-14,y+100);
      rr(r,24,CREAM);
      bmpFit('furn_table',W-70,y+53,82);
      textFit('طقم ترابيزات إضافي',W-300,y+36,34,300,BROWN);
      textFit('عندك '+tableSets+' من 4 - كراسي أكتر برا',W-300,y+74,28,330,TEAL);
      if(tableSets<4)btns.push({r,id:'buyTableSet'});
      rr(R(W-614,y+24,W-486,y+82),20,tableSets<4?ORANGE:GREEN);
      textFit(tableSets<4?'300 جنيه':'كامل',W-550,y+53,30,122,'#fff');
    }else if(shopTab===1){
      textWrap('الكاونتر جوه القهوة، والزباين بيطلبوا قدامه. رفوف العلب وأدوات التحضير في تبويب داخل البوفيه.',
               panel.cx,y+70,32,560,rgb(190,225,230));
    }else{
      textWrap('الرفوف عليها علب المكونات، والأدوات على كاونتر البوفيه. مكانهم ثابت عشان إيدك توصل لكل حاجة.',
               panel.cx,y+70,32,560,rgb(190,225,230));
    }
  }else if(shopTab===3){
    textFit('كل باقة 20 وحدة بـ40 جنيه',panel.cx,y+8,34,580,rgb(190,225,230));
    y+=44;
    for(let i=0;i<STOCK_KEYS.length;i++){
      const col=i%2,row=(i/2)|0;
      const r=R(W-620+col*300,y+row*82,W-620+col*300+288,y+row*82+73);
      rr(r,22,CREAM);
      textFit(STOCK_NAME[i],r.cx+44,r.cy-15,33,190,BROWN);
      const st=stock[STOCK_KEYS[i]];
      textFit('عندك '+st,r.cx+44,r.cy+19,28,190,st>0?rgb(20,120,90):RED);
      rr(R(r.l+10,r.t+11,r.l+92,r.b-11),20,coins>=40?ORANGE:rgb(160,150,140));
      textFit('زود 20',r.l+51,r.cy,27,76,'#fff');
      btns.push({r,id:'buyStock'+i});
    }
  }else{
    textFit('غيّر لون دهان الواجهة بـ150 جنيه',panel.cx,y+16,38,580,'#fff');
    y+=64;
    for(let i=0;i<4;i++){
      const r=R(W-600+(i%2)*268,y+((i/2)|0)*196,W-600+(i%2)*268+252,y+((i/2)|0)*196+180);
      rr(r,28,PAINTS[i]);
      if(paintIdx===i)rrStroke(r,28,'#fff',8);
      textFit(PAINT_NAME[i],r.cx,r.b-36,36,236,i===1?BROWN:'#fff');
      btns.push({r,id:'repaint'+i});
    }
    button('rename',R(W-560,y+440,W-120,y+528),'غيّر اسم المقهى',rgb(122,79,42),38);
  }
  sceneHeader('متجر وتطوير '+cafeName);
  button('backShop',R(36,H-108,420,H-28),stage>=6?'ارجع الشغل':'ارجع المشروع',GREEN,40);
}

// ---------- input & actions ----------
let downX=0,downY=0,moved=false,dragStartX=0,dragStartY=0;
let dragFurn=-1,dragTable=-1,dragX=0,dragY=0;
function placeArea(){
  if(screen==='SETUP')return R(0,0,W-520,H);
  return R(0,96,W-640,H-118);
}
function toGame(e){
  const rect=cv.getBoundingClientRect();
  const px=(e.clientX-rect.left)/rect.width*W;
  const py=(e.clientY-rect.top)/rect.height*H;
  return[px,py];
}
cv.addEventListener('pointerdown',e=>{
  initAudio();
  const[x,y]=toGame(e);
  downX=x;downY=y;moved=false;
  if(pendingBuyId)return;
  if(screen==='PLAY'&&scene==='BUFFET'){
    for(const k in counterBtns){
      const r=counterBtns[k];
      if(x>=r.l&&x<=r.r&&y>=r.t&&y<=r.b){tapCounter(k,x,y);break;}
    }
  }
  if((screen==='SETUP'&&stage===3)||(screen==='SHOP'&&shopTab<3)){
    const area=placeArea();
    const tab=screen==='SETUP'?setupTab:shopTab;
    let best=-1,bestTable=-1,bd=1e9;
    for(let i=0;i<8;i++)if(furnOwned[i]&&furnArea(i)===tab&&furnDraggable(i)){
      if(i===1){
        for(let t=0;t<tableSets;t++){
          const tp=tableSetPos(area,t),sc=tableScale(area,tp[1]);
          const hit=R(tp[0]-240*sc,tp[1]-300*sc,tp[0]+240*sc,tp[1]+26);
          if(x<hit.l||x>hit.r||y<hit.t||y>hit.b)continue;
          const dist=Math.hypot(tp[0]-x,tp[1]-120*sc-y);
          if(dist<bd){bd=dist;best=1;bestTable=t;}
        }
        continue;
      }
      const r=furnRect(area,i);
      const hit=R(r.l-26,r.t-26,r.r+26,r.b+26);
      if(x<hit.l||x>hit.r||y<hit.t||y>hit.b)continue;
      const dist=Math.hypot(r.cx-x,r.cy-y);
      if(dist<bd){bd=dist;best=i;bestTable=-1;}
    }
    if(best>=0){
      dragFurn=best;dragTable=bestTable;dragX=x;dragY=y;
      dragStartX=bestTable>=0?tableX[bestTable]:furnX[best];
      dragStartY=bestTable>=0?tableY[bestTable]:furnY[best];
    }
  }
});
cv.addEventListener('pointermove',e=>{
  const[x,y]=toGame(e);
  if(Math.hypot(x-downX,y-downY)>16)moved=true;
  if(dragFurn>=0){
    dragX=x;dragY=y;
    const area=placeArea();
    if(dragTable>=0){
      tableX[dragTable]=clampF((x-area.l)/area.w,0.18,0.82);
      tableY[dragTable]=clampF((y-area.t)/area.h+0.06,0.66,0.98);
    }else{
      const z=furnZone(dragFurn);
      furnX[dragFurn]=clampF((x-area.l)/area.w,z[0],z[1]);
      const yOff=(dragFurn===3||dragFurn===4)?0:0.10;
      furnY[dragFurn]=clampF((y-area.t)/area.h+yOff,z[2],z[3]);
    }
  }
});
cv.addEventListener('pointerup',e=>{
  const[x,y]=toGame(e);
  if(dragFurn>=0&&moved){
    const area=placeArea();
    if(footprintClash(area,dragFurn,dragTable)){
      if(dragTable>=0){tableX[dragTable]=dragStartX;tableY[dragTable]=dragStartY;}
      else{furnX[dragFurn]=dragStartX;furnY[dragFurn]=dragStartY;}
      showToast('المساحة دي مشغولة - حطها جنبها على طول');
    }else{
      saveAll();
      showToast((dragTable>=0?'الترابيزة':FURN_NAME[dragFurn])+' اتحطت في مكانها');
    }
    dragFurn=-1;dragTable=-1;return;
  }
  dragFurn=-1;dragTable=-1;
  if(!moved){
    for(let i=btns.length-1;i>=0;i--){
      const r=btns[i].r;
      if(x>=r.l&&x<=r.r&&y>=r.t&&y<=r.b){action(btns[i].id);return;}
    }
  }
});
function executePurchase(id){
  pendingBuyId='__executing__';
  action(id);
  if(pendingBuyId==='__executing__')pendingBuyId='';
}
function action(id){
  initAudio();
  if(pendingBuyId&&pendingBuyId!=='__executing__'){
    if(id==='buyCancel'){
      pendingBuyId='';showToast('اتلغى الشراء، ما اتخصمش حاجة');
    }else if(id==='buyConfirm'){
      if(coins<pendingBuyPrice){showToast('سيولتك مش كفاية للشراء ده');return;}
      const buyId=pendingBuyId;pendingBuyId='';
      executePurchase(buyId);
    }
    return;
  }
  if(isPurchase(id)&&!pendingBuyId){
    if(id.startsWith('repaint')&&+id.slice(7)===paintIdx){
      showToast('ده لون المكان الحالي');return;
    }
    if(id==='buyTableSet'&&tableSets>=4){showToast('عندك أقصى عدد ترابيزات');return;}
    askBuy(id);return;
  }
  if(id.startsWith('cust')){
    if(animKind){showToast('استنى الإيد تخلص الخطوة');return;}
    const ci=+id.slice(4);
    if(!customers[ci]||!customers[ci].active||customers[ci].mode!==0)return;
    selCust=ci;mistakes=0;buildSteps();
    if(screen==='PLAY'&&scene!=='BUFFET')scene='BUFFET';
    return;
  }
  if(id.startsWith('dirt')){
    const i=+id.slice(4);
    dirt[i]=true;saveAll();
    const done=dirt.filter(Boolean).length;
    showToast(done>=6?'المكان بقى نضيف!':'نضّفت كوم - فاضل '+(6-done));
    return;
  }
  if(id.startsWith('paint')){
    paintIdx=+id.slice(5);paintProg=0;saveAll();
    showToast('اخترت دهان '+PAINT_NAME[paintIdx]);return;
  }
  if(id.startsWith('repaint')){
    const i=+id.slice(7);
    if(i===paintIdx){showToast('ده لون المكان الحالي');return;}
    if(coins<150){showToast('جنيهاتك مش كفاية للدهان');return;}
    coins-=150;paintIdx=i;saveAll();
    showToast('اتدهن المكان '+PAINT_NAME[i]);return;
  }
  if(id.startsWith('buyFurn')){
    const i=+id.slice(7);
    if(coins<FURN_PRICE[i]){showToast('سيولتك مش كفاية - اشتغل واكسب');return;}
    coins-=FURN_PRICE[i];furnOwned[i]=true;saveAll();
    showToast(FURN_NAME[i]+' ظهرت في '+AREA_NAME[furnArea(i)]
      +(furnDraggable(i)?' - اسحبها ورتبها':' في مكانها'));
    return;
  }
  if(id.startsWith('buyStock')){
    const i=+id.slice(8);
    if(coins<40){showToast('جنيهاتك مش كفاية للبضاعة');return;}
    coins-=40;stock[STOCK_KEYS[i]]+=20;saveAll();
    showToast('اشتريت 20 '+STOCK_NAME[i]);return;
  }
  if(id.startsWith('setupTab')){setupTab=+id.slice(8);return;}
  if(id.startsWith('tab')){shopTab=+id.slice(3);return;}
  switch(id){
    case 'buyPlace':
      if(coins<3000){showToast('سيولتك مش كفاية لشراء المكان');break;}
      coins-=3000;stage=1;saveAll();
      showToast('مبروك! المكان بقى بتاعك - نضّفه الأول');break;
    case 'doPaint':
      paintProg++;saveAll();
      showToast(paintProg>=3?'الدهان خلص وبقى '+PAINT_NAME[paintIdx]
                            :'بتدهن الحيطة... '+paintProg+' من 3');
      break;
    case 'nextStage':
      if(stage===1&&!dirt.every(Boolean)){showToast('نضّف كل الأكوام الأول');break;}
      if(stage===2&&paintProg<3){showToast('ادهن الحيطة 3 مرات الأول');break;}
      if(stage===4&&!starter){showToast('اشتري البضاعة الأول');break;}
      if(stage===3&&!(furnOwned[0]&&furnOwned[1]&&furnOwned[3]&&furnOwned[6]&&furnOwned[7])){
        showToast('لازم كاونتر وترابيزات ولافتة ورفوف وأدوات قبل الافتتاح');break;
      }
      stage=Math.min(stage+1,5);saveAll();break;
    case 'buyStarter':
      if(coins<300){showToast('سيولتك مش كفاية للبضاعة');break;}
      coins-=300;
      for(const k of STOCK_KEYS)stock[k]+=20;
      starter=true;saveAll();
      showToast('البضاعة وصلت واتحطت في العلب');break;
    case 'openCafe':
      stage=6;saveAll();startWork();scene='BUFFET';
      go('PLAY');showToast('افتتحت '+cafeName+'! الزباين جايين');
      break;
    case 'musicMute':
      musicMute=!musicMute;saveAll();
      if(musicMute){if(musicEl)musicEl.pause();}
      else startMusic();
      showToast(musicMute?'اتقفلت الموسيقى':'اشتغلت الموسيقى');break;
    case 'sceneBuffet':scene='BUFFET';break;
    case 'sceneOutside':scene='OUTSIDE';break;
    case 'sceneTables':scene='TABLES';break;
    case 'serve':serveOrder();break;
    case 'redo':
      if(animKind){showToast('استنى الإيد تخلص الخطوة');break;}
      mistakes++;buildSteps();showToast('ابدأ التحضير من جديد');break;
    case 'shop':
      shopTab=scene==='BUFFET'?2:scene==='OUTSIDE'?1:0;go('SHOP');break;
    case 'backShop':go(stage>=6?'PLAY':'SETUP');break;
    case 'buyTableSet':{
      if(tableSets>=4){showToast('عندك أقصى عدد ترابيزات');break;}
      if(coins<300){showToast('جنيهاتك مش كفاية لطقم ترابيزات');break;}
      coins-=300;furnOwned[1]=true;
      const nt=tableSets;tableSets=Math.min(4,tableSets+1);
      const sarea=placeArea();
      if(footprintClash(sarea,1,nt)){
        let placed=false;
        for(let fy=0.70;fy<=0.97&&!placed;fy+=0.09)
          for(let fx=0.22;fx<=0.80&&!placed;fx+=0.08){
            tableX[nt]=fx;tableY[nt]=fy;
            if(!footprintClash(sarea,1,nt))placed=true;
          }
      }
      saveAll();showToast('زودت ترابيزة برا - اسحبها ورتبها');break;}
    case 'rename':
      liveName=cafeName;nameEdit.value=cafeName;go('NAME');break;
    case 'saveName':saveName();break;
    case 'defaultName':
      nameEdit.value='مقهى النيل';liveName='مقهى النيل';saveName();break;
  }
}

// ---------- main loop ----------
let lastTick=performance.now();
function frame(now){
  const dt=Math.min(0.05,(now-lastTick)/1000);
  lastTick=now;
  if(working){
    if(animKind){
      animT+=dt;
      const dur=animKind==='pour'?1.6:animKind==='spoon'?1.35:1.15;
      const u=animT/dur;
      if(animKind==='cup'&&animSoundStage===0&&u>=0.82){
        animSoundStage=1;playSfx('cup_place',0.8);
      }else if(animKind==='spoon'&&animSoundStage===0&&u>=0.20){
        animSoundStage=1;playSfx('spoon_jar',0.8);
      }else if(animKind==='spoon'&&animSoundStage===1&&u>=0.76){
        animSoundStage=2;playSfx('spoon_cup',0.75);
      }else if(animKind==='pour'&&animSoundStage===0&&u>=0.48){
        animSoundStage=1;
        playSfx(animItem==='pour_kanaka'?'pour_kanaka':'pour',0.85);
      }else if(animKind==='pour'&&animSoundStage===1&&u>=0.94){
        animSoundStage=2;playSfx('stir',0.7);
      }else if(animKind==='extra'&&animSoundStage===0&&u>=0.68){
        animSoundStage=1;
        playSfx(animItem==='ice'?'ice':animItem==='mint'?'mint'
          :animItem==='lemon'?'lemon':animItem==='cane'?'cane':'sweet',0.8);
      }
      if(animT>=dur)finishStepAnim();
    }
    updateCustomers(dt);
  }
  draw();
  requestAnimationFrame(frame);
}
function draw(){
  c.fillStyle=TEAL;c.fillRect(0,0,W,H);
  btns=[];
  if(screen==='NAME')drawName();
  else if(screen==='SETUP')drawSetup();
  else if(screen==='PLAY'){
    if(scene==='BUFFET')drawBuffet();
    else if(scene==='OUTSIDE')drawOutside();
    else drawTables();
  }
  else if(screen==='SHOP')drawShop();
  if(pendingBuyId&&pendingBuyId!=='__executing__')drawBuyConfirm();
  else if(Date.now()<toastUntil&&toast){
    const r=R(W/2-430,H-156,W/2+430,H-110);
    rr(r,23,rgba(40,30,20,0.94));
    textFit(toast,W/2,H-133,31,820,'#fff');
  }
}
function resize(){
  const ar=window.innerWidth/window.innerHeight;
  W=Math.max(1600,Math.min(2400,Math.round(1080*ar)));
  cv.width=W;cv.height=H;
  const s=Math.min(window.innerWidth/W,window.innerHeight/H);
  cv.style.width=(W*s)+'px';cv.style.height=(H*s)+'px';
  layoutNameEdit();
}
window.addEventListener('resize',resize);
window.addEventListener('beforeunload',saveAll);

// debug/test hooks (used by the automated browser play-test)
window.__game={
  get state(){return{screen,scene,stage,coins,rep,servedTotal,tableSets,shopTab,setupTab,
    selCust,stepIdx,steps:steps.map(s=>s.kind),animKind,pendingBuyId,toast,
    furnOwned:[...furnOwned],furnX:[...furnX],furnY:[...furnY],
    tableX:[...tableX],tableY:[...tableY],stock:{...stock},paintIdx,paintProg,
    customers:customers.map(cu=>cu?{name:cu.name,drink:DRINKS[cu.drink],sugar:cu.sugar,
      extra:cu.extra,sweet:cu.sweet,active:cu.active,mode:cu.mode,seat:cu.seat}:null)};},
  btns:()=>btns.map(b=>({id:b.id,cx:b.r.cx,cy:b.r.cy,l:b.r.l,t:b.r.t,r:b.r.r,b:b.r.b})),
  counter:()=>{const o={};for(const k in counterBtns){const r=counterBtns[k];
    o[k]={cx:r.cx,cy:r.cy,l:r.l,t:r.t,r:r.r,b:r.b};}return o;},
  action, tapCounter:(k)=>{const r=counterBtns[k];if(r)tapCounter(k,r.cx,r.cy);},
  setState:(s)=>{Object.assign(window,s);},
  reset:()=>{localStorage.removeItem('nilecafe');location.reload();},
  seedOpen:()=>{ // jump straight to an open cafe for testing
    coins=2000;stage=6;starter=true;nameSet=true;cafeName='مقهى تايسون';
    furnOwned=[true,true,true,true,true,true,true,true];
    for(const k of STOCK_KEYS)stock[k]=20;
    saveAll();startWork();scene='BUFFET';go('PLAY');
  },
  W:()=>W,
  audioState:()=>({musicPlaying:!!(musicEl&&!musicEl.paused),musicMute,
    track:musicTrack(),sfx:Object.keys(sfxEls).length}),
  forceSeated:()=>{ // visual test: seat two customers at the first table
    tableSets=Math.max(tableSets,2);
    for(let i=0;i<2;i++){const cu=customers[i];
      cu.active=true;cu.mode=3;cu.seat=i;cu.animT=0;cu.bubble='هيشربه في المكان';}
    scene='TABLES';go('PLAY');
  }
};

loadState();
if(!nameSet){screen='NAME';liveName=cafeName;nameEdit.value=cafeName==='مقهى النيل'?'':cafeName;}
else if(stage>=6){screen='PLAY';startWork();}
resize();
requestAnimationFrame(frame);
