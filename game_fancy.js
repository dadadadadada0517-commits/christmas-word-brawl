// ============ 聖誕英語大亂鬥：主程式 ============
'use strict';
const W=480,H=270,FY0=140,FY1=212,X0=16,X1=464,ROUND_TIME=40;
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];

const DIFF={
  easy:{wins:1,time:30,qTime:0,need:3,foes:1,name:'簡單',grade:'低年級',hp:.8,atk:1.25,cd:1.6,react:.55,minEvery:9,minMax:2,minSpd:62,presP:.15,presAt:[14,20],hints:3,opts:3,dashEvery:6},
  mid:{qTime:10,need:4,foes:2,name:'中等',grade:'中年級',hp:1,atk:1.05,cd:1.3,react:.35,minEvery:6.5,minMax:2,minSpd:74,presP:.45,hints:2,opts:3,dashEvery:4.8},
  hard:{qTime:6,need:5,foes:3,name:'困難',grade:'高年級',hp:1.1,atk:1.05,cd:1.05,react:.18,minEvery:4.2,minMax:2,minSpd:88,presP:.8,hints:1,opts:4,dashEvery:3.8},
};

const HEROES=[
  {id:'blue',name:'山頂小政',spr:'blue',hp:100,spd:68,melee:12,beam:{type:'laser',dmg:8,cd:.45,col:'#4aa8ff',col2:'#e0f4ff'},desc:'均衡型男生。藍色電漿三連發，又快又準！'},
  {id:'red',name:'山頂小薇',spr:'red',hp:92,spd:74,melee:10,beam:{type:'shot',kind:'heart',dmg:9,cd:.36,spd:270,col:'#ff5a8a'},desc:'速度最快的女生。扇形愛心三連射！'},
  {id:'moon',name:'月餅英雄',spr:'moon',hp:130,spd:54,melee:14,beam:{type:'shot',kind:'disc',dmg:12,cd:.6,spd:220,col:'#f6b440',pierce:true},desc:'耐打型。旋轉月餅迴力鏢，去回都會打到！'},
  {id:'syringe',name:'針筒英雄',spr:'syringe',hp:95,spd:64,melee:11,beam:{type:'shot',kind:'needle',dmg:6,cd:.22,spd:380,col:'#9ae6e6'},desc:'狙擊型。疫苗針射最遠、可穿透，打中還會讓敵人變慢！'},
  {id:'mountain',name:'中央山脈超人',spr:'mountain',hp:145,spd:50,melee:17,beam:{type:'shot',kind:'rock',dmg:15,cd:1.7,spd:190,col:'#9a9ca8'},desc:'力量型。慢慢舉起超大巨石丟出去，落地震動全場、範圍攻擊！'},
  {id:'bunny',name:'長耳族老師',spr:'bunny',hp:100,spd:66,melee:11,beam:{type:'shot',kind:'egg',dmg:10,cd:.45,spd:230,col:'#ffd0e8',splash:true},desc:'彈跳彩蛋！打中會爆開，再彈到下一個敵人（最多 3 個）！'},
  {id:'chief',name:'校長',spr:'chief',hp:115,spd:60,melee:13,beam:{type:'laser',dmg:10,cd:.55,col:'#ff3a5a',col2:'#ffe0ea',heart:true},desc:'雷射眼！雙眼射出雷射，一整排的敵人都會被打到！'},
];
// 隱藏夥伴：贏過一場就解鎖
const SECRET_WITCH={id:'witch',name:'豪鬼主任',spr:'witch',hp:105,spd:66,melee:10,beam:{type:'shot',kind:'star',dmg:10,cd:.42,spd:240,col:'#ffe04a'},desc:'隱藏夥伴！絕招「流星雨」：答對就砸全場敵人！只是腰不太好…'};
const witchUnlocked=()=>true; // 一開始就能選，連點五次加入
const ENEMIES=[
  {id:'virus',name:'病毒怪人',spr:'virus',hp:230,spd:46,ai:'spread',melee:10,range:110,beam:{kind:'spore',dmg:7,spd:150,col:'#a060d0'},lines:['病毒擴散～嘿嘿嘿！','你逃不掉的！','咳咳！感冒光線！']},
  {id:'rhino',name:'裝甲犀牛',spr:'rhino',hp:270,spd:44,ai:'dash',melee:13,range:40,beam:{kind:'horn',dmg:8,spd:210,col:'#e8dcc0'},lines:['衝撞！衝撞！','誰都擋不住我！','走廊是我的跑道！']},
  {id:'typhoon',name:'颱風怪人',spr:'typhoon',hp:250,spd:44,ai:'tornado',melee:11,range:130,beam:{kind:'tornado',dmg:12,spd:95,col:'#c8ccd4'},lines:['颱風來囉～','把你吹飛！','呼呼呼～']},
  {id:'witch',name:'豪鬼主任',spr:'witch',hp:210,spd:62,ai:'magic',melee:9,range:120,beam:{kind:'star',dmg:8,spd:220,col:'#ffe04a'},lines:['作業交了嗎？','上課不准吵！','魔法星星，發射！']},
];
const SUPS=[
  {id:'cat',name:'巨型貓咪',cost:1,cd:7,spr:'cat',tag:'範圍撲擊',desc:'跳出來撲向一個敵人，落地範圍內全部打到'},
  {id:'editor',name:'山頂小編',cost:1,cd:7,spr:'editor',tag:'衝撞一排',desc:'哭著衝過整個場地，撞飛同一排的敵人'},
  {id:'bean',name:'小紅豆',cost:1,cd:6,spr:'bean',tag:'全隊補血',desc:'幫我方三位英雄各補 25% 血量'},
  {id:'truck',name:'棒球伯',cost:2,cd:8,spr:'coach',tag:'貨車輾過',desc:'叫小貨車衝過一排，傷害很高（小心撞到自己人）'},
  {id:'robot',name:'號誌機器人',cost:4,cd:14,spr:'robot',tag:'全場大招',desc:'最強支援！紅黃綠燈雷射打全場所有敵人'},
];
const MINION_LINES=['我最愛走廊奔跑了！','走廊衝刺～！','跑起來就停不下來！','老師說不能跑…可是好好玩！','衝啊衝啊～'];
const PRES_LINES=['怪人們，變大吧！','社長命令：全力進攻！','哼哼…讓你見識社長的力量！'];

// ---------- 畫布與縮放 ----------
const cv=$('cv'),ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
const RES=cv.width/W; // 畫布用 2 倍解析度，像素角色細節更清楚
let SCALE=1;
function fit(){SCALE=Math.min(innerWidth/960,innerHeight/540);$('stage').style.transform='scale('+SCALE+')';}
addEventListener('resize',fit);fit();
function toLocal(e){const r=$('stage').getBoundingClientRect();return {x:(e.clientX-r.left)/SCALE,y:(e.clientY-r.top)/SCALE};}

// ---------- 背景（聖誕夜校園，預先繪製） ----------
let BG;
function buildBG(){
  BG=document.createElement('canvas');BG.width=W;BG.height=H;const g=BG.getContext('2d');
  const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w|0,h|0);};
  const sky=['#0c1030','#10163c','#141c48','#1a2356','#212b64','#2a3472'];
  for(let i=0;i<6;i++)R(0,i*16,W,16,sky[i]);
  for(let i=0;i<60;i++){const x=(i*97)%W,y=(i*53)%80;R(x,y,1,1,i%5?'#8a94c8':'#ffffff');}
  g.fillStyle='#fff6d0';g.beginPath();g.arc(400,26,12,0,7);g.fill();g.fillStyle='#2a3472';g.beginPath();g.arc(406,22,10,0,7);g.fill();
  // 遠山
  for(let x=0;x<W;x++){const h=8+Math.sin(x*.03)*5+Math.sin(x*.011)*7;R(x,88-h,1,h+10,'#1c2450');}
  // 校舍
  R(90,46,300,70,'#d8c49a');R(90,46,300,4,'#b8a47a');R(84,38,312,10,'#8a2a2a');R(84,46,312,2,'#5a1a1a');
  for(let i=0;i<9;i++)for(let j=0;j<2;j++){const x=104+i*32,y=58+j*26;R(x,y,20,16,'#3a2a20');R(x+1,y+1,18,14,(i+j)%3?'#ffe08a':'#ffc860');R(x+9,y+1,2,14,'#7a5a30');R(x+1,y+7,18,2,'#7a5a30');}
  R(226,84,28,32,'#5a3a24');R(228,86,24,30,'#7a4a2a');R(239,86,2,30,'#5a3a24');
  // 花圈與燈串
  [[150,92],[330,92]].forEach(([x,y])=>{g.fillStyle='#1e7a34';g.beginPath();g.arc(x,y,8,0,7);g.fill();g.fillStyle='#d8c49a';g.beginPath();g.arc(x,y,4,0,7);g.fill();R(x-2,y+6,4,3,'#e0202c');});
  const lc=['#ff4a4a','#4aff7a','#ffe04a','#4ab0ff'];
  for(let x=88;x<392;x+=6){const y=48+Math.round(Math.sin((x-88)/300*Math.PI*6)*2+2);R(x,y,2,2,lc[(x/6)%4|0]);}
  // 大聖誕樹
  const tree=(cx,base,s)=>{R(cx-3*s,base-6*s,6*s,8*s,'#5a3a20');
    for(let k=0;k<4;k++){const top=base-(18+k*14)*s,wd=(36-k*7)*s;for(let i=0;i<16*s;i++){const ww=wd*(i/(16*s));R(cx-ww/2,top+i,ww,1,i%4===0?'#1a6a2c':'#227a34');}}
    g.fillStyle='#ffe04a';R(cx-2*s,base-68*s,4*s,4*s,'#ffe04a');R(cx-1*s,base-70*s,2*s,8*s,'#ffe04a');R(cx-4*s,base-67*s,8*s,2*s,'#ffe04a');
    for(let i=0;i<14;i++){const yy=base-10*s-((i*13)%52)*s,ww=(36-((base-yy)/s-10)/2)*s*0.4;R(cx+((i*7)%9-4)*ww/4,yy,2,2,lc[i%4]);}
  };
  tree(46,128,1.4);tree(440,124,1);
  // 圍牆、雪堆
  R(0,112,W,18,'#7a5a42');for(let x=0;x<W;x+=12)R(x,112,2,18,'#5e4432');R(0,112,W,2,'#9a7a5a');
  for(let x=0;x<W;x+=3){const h=3+Math.round(Math.sin(x*.07)*2+Math.sin(x*.19)*1.5);R(x,110-h+2,3,h,'#eef4ff');}
  // 地板：透視磁磚（雪白校園廣場）
  const d=g.getImageData(0,0,W,H),a=d.data;
  for(let y=130;y<H;y++){const u=1800/(y-96);const row=Math.floor(u/9);
    for(let x=0;x<W;x++){const xw=(x-240)*u/60;const ck=(Math.floor(xw/2.2)+row)&1;
      let c=ck?[214,224,240]:[190,204,228];if(y<134)c=[170,186,214];
      const i=(y*W+x)*4;a[i]=c[0];a[i+1]=c[1];a[i+2]=c[2];a[i+3]=255;}}
  g.putImageData(d,0,0);
  for(let i=0;i<40;i++){R((i*131)%W,140+(i*37)%120,3,1,'#ffffff');}
  R(0,130,W,2,'#8a9ab8');
}

// ---------- 小像素字（傷害數字） ----------
const DIG={'0':'111101101101111','1':'010110010010111','2':'111001111100111','3':'111001111001111','4':'101101111001001','5':'111100111001111','6':'111100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001111','+':'000010111010000'};
function drawNum(str,x,y,col,s){s=s||2;const w=str.length*4*s;let ox=Math.round(x-w/2);
  for(const ch of str){const m=DIG[ch];if(!m){ox+=4*s;continue;}
    for(let i=0;i<15;i++)if(m[i]==='1'){const px=ox+(i%3)*s,py=Math.round(y)+Math.floor(i/3)*s;ctx.fillStyle='#000';ctx.fillRect(px-1,py-1,s+2,s+2);}
    for(let i=0;i<15;i++)if(m[i]==='1'){ctx.fillStyle=col;ctx.fillRect(ox+(i%3)*s,Math.round(y)+Math.floor(i/3)*s,s,s);}
    ox+=4*s;}}

// ---------- 狀態 ----------
let MODE='title',SEL={hero:null,partners:[],diff:'easy',mode:'team'},B=null,lastT=0;
const isDuel=()=>SEL.mode==='duel';
let STARTING=false; // 按了「出發／再來一次」到戰鬥開始之間，不接受第二次
// 單挑模式：一位英雄對一個怪人，沒有小怪；英雄比較耐打、怪人攻擊變弱
const DUEL={heroHp:1.3,enAtk:.55};
const KEYS={};

// ---------- 開場、選角 ----------
function show(id){document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));MODE=id;try{hdLayers();}catch(e){}$('stage').classList.toggle('inBattle',id==='battle');}
const heroById=id=>id==='witch'?SECRET_WITCH:HEROES.find(h=>h.id===id);
const ROLE={blue:'均衡型・雷射',red:'速度型・愛心彈',moon:'耐打型・穿透月餅',syringe:'連射型・疫苗針',mountain:'力量型・巨石砲',bunny:'範圍型・爆炸彩蛋',chief:'穩重型・比心雷射',
  virus:'散射・病毒孢子',rhino:'衝撞・犀牛角',typhoon:'追蹤・龍捲風',witch:'瞬移・魔法星星'};
let titleTimer=null;
function setupMenus(){
  // 標題：左右大頭像輪播＋角色跑馬燈
  const strip=$('titleStrip'),all=[...HEROES.map(h=>h.spr),...ENEMIES.map(e=>e.spr),'coach','bean','cat','robot','hint','president','minion'];
  for(let k=0;k<2;k++)all.forEach(s=>{const i=new Image();i.src=portraitURL(s);strip.appendChild(i);});
  let ti=0;const rollTitle=()=>{const h=HEROES[ti%HEROES.length],e=ENEMIES[ti%ENEMIES.length];ti++;
    $('tpLimg').src=portraitURL(h.spr);$('tnLb').textContent=h.name;$('tnLs').textContent=ROLE[h.id]||'';
    $('tpRimg').src=portraitURL(e.spr);$('tnRb').textContent=e.name;$('tnRs').textContent=ROLE[e.id]||'';};
  rollTitle();titleTimer=setInterval(()=>{if(MODE==='title')rollTitle();},2600);
  const go=()=>{if(MODE!=='title')return;AUDIO.play('click');show('select');refreshSel();AUDIO.bgm('select');};
  $('startBtn').onclick=go;addEventListener('keydown',e=>{if(MODE==='title'&&!e.repeat)go();});$('title').addEventListener('pointerdown',e=>{if(e.target.id!=='muteBtn')go();});
  // 選角：格鬥遊戲式名單
  const grid=$('rosterGrid');
  const order=['blue','red','moon','syringe','mountain','bunny','chief'];
  order.forEach(id=>{const h=heroById(id);const d=document.createElement('div');d.className='rc'+(id==='blue'?' boy':id==='red'?' girl':'');d.dataset.id=id;
    d.innerHTML=`<img src="${portraitURL(h.spr)}"><div class="nm">${h.name}</div>`;
    d.onclick=()=>pickHero(id);grid.appendChild(d);});
  const wc=document.createElement('div');wc.className='rc';wc.id='witchCard';wc.dataset.id='witch';wc.onclick=()=>{if(!witchUnlocked()){AUDIO.play('wrong');flashInfo('隱藏角色！贏一場比賽就能解鎖喔～');return;}if(SEL.partners.includes('witch')||(isDuel()&&SEL.hero==='witch')){pickHero('witch');return;}witchTap();};grid.appendChild(wc);
  $('cfYes').onclick=()=>{$('confirm').classList.remove('on');AUDIO.play('summon');if(SEL.partners.length>=2)SEL.partners.shift();SEL.partners.push('witch');refreshSel();flashInfo('豪鬼主任：「哼…好吧，我的老腰就借你們用一次！」');};
  $('cfNo').onclick=()=>{$('confirm').classList.remove('on');AUDIO.play('click');flashInfo('豪鬼主任：「哼，不選我也好，我的腰正好休息。」');};
  const rnd=document.createElement('div');rnd.className='rc';rnd.id='rndCard';rnd.innerHTML='<div style="height:68px;display:flex;align-items:center;justify-content:center;font-family:Lilita One;font-size:44px;color:#c8d0ff">?</div><div class="nm">隨機夥伴</div>';
  rnd.onclick=()=>{const pool=order.filter(x=>x!==SEL.hero&&!SEL.partners.includes(x));
    if(isDuel()){const id=pool[Math.floor(Math.random()*pool.length)];SEL.hero=id;SEL.partners=[];refreshSel();pickSay(id,true);return;}
    if(!SEL.hero)return;while(SEL.partners.length<2&&pool.length)SEL.partners.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);AUDIO.play('click');refreshSel();};
  grid.appendChild(rnd);
  document.querySelectorAll('.dbtn').forEach(b=>b.onclick=()=>{SEL.diff=b.dataset.d;AUDIO.play('click');refreshSel();});
  // 模式切換：3 VS 3 團體戰／1 VS 1 單挑（換模式就重選角色）
  document.querySelectorAll('.mbtn').forEach(b=>b.onclick=()=>{if(SEL.mode===b.dataset.m)return;SEL.mode=b.dataset.m;SEL.hero=null;SEL.partners=[];witchTaps=0;AUDIO.play('charge',.5);refreshSel();
    flashInfo(isDuel()?'單挑模式！選一位英雄，跟怪人一對一決鬥！':'團體戰！選隊長和兩位夥伴，三人一起上！');});
  $('backBtn').onclick=()=>{AUDIO.play('click');show('title');AUDIO.bgm('title');};
  // 防連點：按下「出發」就先記住隊伍，0.9 秒等待中再點角色或連按都不會出錯
  $('goBtn').onclick=()=>{if(!teamReady()||STARTING)return;STARTING=true;const snap={hero:SEL.hero,partners:[...SEL.partners],mode:SEL.mode,diff:SEL.diff};AUDIO.play('charge');const r=$('ready');r.style.display='block';
    setTimeout(()=>{r.style.display='none';Object.assign(SEL,snap);try{startVS();}catch(e){STARTING=false;logErr('startVS',e);show('select');refreshSel();}},900);};
  $('againBtn').onclick=()=>{if(STARTING)return;STARTING=true;AUDIO.play('click');try{startVS();}catch(e){STARTING=false;logErr('again',e);show('select');refreshSel();}};
  $('menuBtn').onclick=()=>{AUDIO.play('click');show('select');refreshSel();AUDIO.bgm('select');};
  $('muteBtn').onclick=e=>{e.stopPropagation();AUDIO.setMuted(!AUDIO.muted);$('muteBtn').textContent=AUDIO.muted?'🔇':'🔊';};
  // 支援：左下鍵帽
  const bar=$('supBar'),keys={cat:'Z',editor:'X',bean:'C',truck:'V',robot:'B'};
  SUPS.forEach(s=>{const b=document.createElement('button');b.className='sup';b.id='sup_'+s.id;
    const icon=`<img src="${iconURL(s.spr,'idle')}">`;
    b.innerHTML=`<div class="cap"><span class="key">${keys[s.id]}</span><span class="c">${'★'.repeat(s.cost)}</span>${icon}<div class="cd"></div></div><div class="n">${s.name}</div><div class="tg">${s.tag}</div><div class="tip"><b>${s.name}</b>（${s.cost} 顆星）<br>${s.desc}</div>`;
    b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();useSupport(s.id);};bar.appendChild(b);});
  $('hintImg').src=portraitURL('hint');
  $('hintBtn').onpointerdown=e=>{e.preventDefault();useHint();};
}
// 第一個選男生／女生當隊長，接著選兩位夥伴；再點一次可取消
const teamReady=()=>!!SEL.hero&&(isDuel()||SEL.partners.length===2);
function pickHero(id){
  if(STARTING)return;
  AUDIO.play('click');
  if(isDuel()){SEL.partners=[];SEL.hero=id===SEL.hero?null:id;refreshSel();if(SEL.hero)pickSay(id,true);return;}
  if(id===SEL.hero){SEL.hero=null;SEL.partners=[];}
  else if(SEL.partners.includes(id))SEL.partners=SEL.partners.filter(x=>x!==id);
  else if(!SEL.hero){if(id==='blue'||id==='red')SEL.hero=id;else{flashInfo('隊長要先選男生（山頂小政）或女生（山頂小薇）喔！');return;}}
  else if(SEL.partners.length<2)SEL.partners.push(id);
  else{SEL.partners.shift();SEL.partners.push(id);}
  refreshSel();
  if(id===SEL.hero||SEL.partners.includes(id))pickSay(id,id===SEL.hero);
}
// 每選一個角色，他都會跳出來講一句話
const PICK_LINES={
  blue:{lead:['隊長交給我！大家跟我衝！','山頂小政，出發！英文我最拿手！'],mate:['好，我來幫忙！']},
  red:{lead:['隊長是我？眼鏡擦亮了，走吧！','山頂小薇準備完畢！速度第一！'],mate:['我來支援，跑最快的就是我！']},
  moon:{mate:['月餅英雄來了！中秋過了也很能打！','圓圓的身體，硬硬的拳頭！','聖誕節也可以吃月餅吧？']},
  syringe:{mate:['打針時間到！病毒退散！','乖，不會痛的～我負責遠程狙擊！','記得要勤洗手喔！']},
  mountain:{mate:['中央山脈超人，屹立不搖！','我有三千公尺高，交給我！','巨石準備好了！']},
  bunny:{mate:['長耳族老師來了～同學們上課囉！','我的長耳朵什麼都聽得到喔～','彩蛋準備好了！一起加油！']},
  chief:{mate:['校長來了！不過…計畫還沒寫完…','比心！校長愛大家！等一下還要開會…','這場打完要寫成果報告…好啦出發！']},
};
function pickSay(id,lead){
  const L=PICK_LINES[id];if(!L)return;const h=heroById(id);
  const arr=(lead&&L.lead)||L.mate||L.lead;const text=pick(arr);
  pickBubble(h.spr,text,h.name+(isDuel()?' 單挑出戰！':lead?' 成為隊長！':' 加入隊伍！'),2000);
}
// 選角時的小對話框：只蓋在左邊大頭像下方，不擋住角色清單
function pickBubble(spr,text,sub,ms){
  let el=$('pickBub');if(!el){el=document.createElement('div');el.id='pickBub';$('select').appendChild(el);}
  el.innerHTML=`<img src="${portraitURL(spr)}"><div><b>${text}</b>${sub?`<small>${sub}</small>`:''}</div>`;
  el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),ms||1600);
}
// 豪鬼主任要連點五次才肯加入，每次講的話都不一樣
const WITCH_TAPS=['我考卷還沒改完…','這題不是教過了？','我計畫還在寫…','我好想吃雞排…','好啦，就幫你吧！'];
let witchTaps=0;
function witchTap(){
  if(!SEL.hero&&!isDuel()){flashInfo('隊長要先選男生（山頂小政）或女生（山頂小薇）喔！');return;}
  const i=Math.min(witchTaps,WITCH_TAPS.length-1);witchTaps++;
  pickBubble('witch',WITCH_TAPS[i],i<WITCH_TAPS.length-1?'':isDuel()?'豪鬼主任單挑出戰！':'豪鬼主任加入隊伍！',i<WITCH_TAPS.length-1?1300:1800);
  AUDIO.play(i<WITCH_TAPS.length-1?'click':'summon');
  if(i===WITCH_TAPS.length-1&&isDuel()){witchTaps=0;SEL.hero='witch';SEL.partners=[];refreshSel();return;}
  if(i===WITCH_TAPS.length-1){witchTaps=0;if(SEL.partners.length>=2)SEL.partners.shift();SEL.partners.push('witch');refreshSel();}
}
function askWitch(){
  if(!SEL.hero){flashInfo('隊長要先選男生（山頂小政）或女生（山頂小薇）喔！');return;}
  AUDIO.play('hint');$('cfImg').src=portraitURL('witch');$('confirm').classList.add('on');
}
function flashInfo(t){const el=$('heroInfo');el.textContent=t;el.style.color='#ffd23f';clearTimeout(el._t);el._t=setTimeout(()=>{el.style.color='';refreshSel();},1600);}
function refreshSel(){
  document.querySelectorAll('#rosterGrid .rc[data-id]').forEach(c=>{const id=c.dataset.id;c.classList.toggle('lead',id===SEL.hero);c.classList.toggle('pick',SEL.partners.includes(id));
    const old=c.querySelector('.badge');if(old)old.remove();
    if(id===SEL.hero||SEL.partners.includes(id)){const b=document.createElement('div');b.className='badge'+(id===SEL.hero?'':' p');b.textContent=id===SEL.hero?(isDuel()?'出戰':'隊長'):'夥伴'+(SEL.partners.indexOf(id)+1);c.appendChild(b);}});
  const wc=$('witchCard');if(wc){const un=witchUnlocked();wc.classList.toggle('locked',!un);
    wc.innerHTML=un?`<img src="${portraitURL('witch')}"><div class="nm">豪鬼主任</div><div class="secret">隱藏</div>`:'<div class="lk">🔒</div><div class="nm">？？？</div><div class="secret">贏一場解鎖</div>';
    if(SEL.partners.includes('witch')){const b=document.createElement('div');b.className='badge p';b.textContent='夥伴'+(SEL.partners.indexOf('witch')+1);wc.appendChild(b);wc.classList.add('pick');}else wc.classList.remove('pick');
    const wl=isDuel()&&SEL.hero==='witch';wc.classList.toggle('lead',wl);if(wl){const b=document.createElement('div');b.className='badge';b.textContent='出戰';wc.appendChild(b);}}
  const duel=isDuel();
  // 團體戰分兩步：還沒選隊長時只出現男生、女生；選好隊長，其他夥伴才一個個跳出來
  {const g=$('rosterGrid'),s1=!duel&&!SEL.hero,was=g.classList.contains('stage1');g.classList.toggle('stage1',s1);
    if(was&&!s1){let k=0;g.querySelectorAll('.rc').forEach(c=>{if(c.dataset.id===SEL.hero)return;c.classList.remove('reveal');void c.offsetWidth;c.style.animationDelay=(k++*.06)+'s';c.classList.add('reveal');});}
    const st=$('selStep');if(st)st.innerHTML=duel?'':s1?'<b>第一步</b>選隊長：你要當男生還是女生？':teamReady()?'<b>完成</b>隊伍組好了！按「出發！」':'<b>第二步</b>再選 '+(2-SEL.partners.length)+' 位夥伴（點隊長可以換人）';}
  document.querySelectorAll('.mbtn').forEach(b=>b.classList.toggle('sel',b.dataset.m===SEL.mode));
  $('select').querySelector('.hd').textContent=duel?'選擇單挑英雄':'選擇你的隊伍';
  $('select').querySelector('.sub').textContent=duel?'1 對 1 單挑！任何英雄都可以上場，選一位跟怪人決鬥！':'第一步選隊長（男生或女生），第二步再選兩位夥伴！';
  $('p1Panel').querySelector('.lead').textContent=duel?'單挑':'隊長';
  {const rc=$('rndCard');if(rc)rc.querySelector('.nm').textContent=duel?'隨機英雄':'隨機夥伴';}
  const lead=SEL.hero?heroById(SEL.hero):null;
  $('p1Img').src=lead?portraitURL(lead.spr):'';$('p1Img').style.visibility=lead?'visible':'hidden';
  const gtag=SEL.hero==='blue'?'男生':SEL.hero==='red'?'女生':duel?'單挑':'';
  $('p1Name').innerHTML=lead?`${lead.name}${gtag?`<span class="tag">${gtag}</span>`:''}`:(duel?'請選英雄':'請選隊長');
  $('p1Desc').textContent=lead?lead.desc:(duel?'點任何一位英雄出戰':'先點「山頂小政」或「山頂小薇」');
  const sl=$('p1Slots');sl.classList.toggle('duel',duel);sl.innerHTML='';[0,1].forEach(i=>{const id=SEL.partners[i];const d=document.createElement('div');d.className='sl'+(id?' f':'');d.innerHTML=id?`<img src="${portraitURL(heroById(id).spr)}">`:'夥伴'+(i+1);sl.appendChild(d);});
  document.querySelectorAll('.dbtn').forEach(b=>b.classList.toggle('sel',b.dataset.d===SEL.diff));
  const d=DIFF[SEL.diff];$('modeDiff').textContent=d.name;$('cpuDiffName').textContent=d.name;
  $('cpuDesc').innerHTML=duel?`1 個怪人・一對一單挑（沒有小怪）<br>${d.grade}單字・最後要靠答題絕招或支援打倒（約 ${d.need} 題）`:`${d.foes} 個怪人＋2 個小怪<br>${d.grade}單字・小怪用普攻打倒，怪人最後要靠答題絕招或支援（約 ${d.need} 題）`;
  $('goBtn').disabled=!teamReady();
  $('heroInfo').textContent=duel?(SEL.hero?'準備好了！按「出發！」開始單挑':'點一位英雄出戰'):teamReady()?'隊伍完成！按「出發！」開始戰鬥':(SEL.hero?`再選 ${2-SEL.partners.length} 位夥伴`:'先選隊長：男生或女生');
}
function startVS(){
  const duel=isDuel();
  show('vs');const team=(duel?[SEL.hero]:[SEL.hero,...SEL.partners]).map(heroById),n=duel?1:DIFF[SEL.diff].foes;
  $('vsLimg').src=portraitURL(team[0].spr);$('vsLnm').textContent=team[0].name+(duel?'':' 隊');
  const L=$('vsLteam');L.innerHTML='';team.forEach(h=>{const d=document.createElement('div');d.innerHTML=`<img src="${portraitURL(h.spr)}"><span>${h.name}</span>`;L.appendChild(d);});
  $('vsMsg').textContent='電腦正在挑選對手…';$('vsRteam').innerHTML='';
  const pool=ENEMIES.filter(e=>!team.some(h=>h.spr===e.spr)).sort(()=>Math.random()-.5),foes=pool.slice(0,n);
  let k=0;const spin=setInterval(()=>{const e=ENEMIES[k++%ENEMIES.length];$('vsRimg').src=portraitURL(e.spr);$('vsRnm').textContent=e.name;AUDIO.play('click',.4);
    if(k>14){clearInterval(spin);$('vsRimg').src=portraitURL(foes[0].spr);$('vsRnm').textContent=foes.map(f=>f.name).join('・');
      const R=$('vsRteam');[...foes,...(duel?[]:[{name:'小小犀牛戰鬥員 x2',spr:'minion'}])].forEach(f=>{const d=document.createElement('div');d.innerHTML=`<img src="${portraitURL(f.spr)}"><span>${f.name}</span>`;R.appendChild(d);});
      $('vsMsg').textContent=duel?'一對一單挑：'+team[0].name+' VS '+foes[0].name+'！':'電腦選擇了：'+foes.map(f=>f.name).join('、')+'！';AUDIO.play('charge');
      setTimeout(()=>startMatch(team,foes),1600);}},100);
}

// ---------- 戰鬥 ----------
function newEnt(kind,def,sprKey,x,y,face,base){
  return {kind,def,set:SETS[sprKey],x,y,winT:0,atkDur:.2,atkKind:'shoot',z:0,vz:0,vx:0,vy:0,kb:0,face,hp:def.hp,maxhp:def.hp,cd:1,spc:3,mcd:0,atkT:0,hurtT:0,flash:0,inv:0,anim:Math.random()*2,moving:false,size:1,base:base||1,dead:false,think:0,jx:0,jy:0,tele:0,dash:0};
}
// 要贏幾回合才算整場獲勝：簡單 1（一回合定勝負），中等、困難 2（三戰兩勝）
const winsNeed=()=>B.D.wins||2;
const battleTrack=()=>B&&B.diff==='hard'?'battle_hard':'battle';
function startMatch(team,e){
  STARTING=false;
  const D=DIFF[SEL.diff];
  const foes=Array.isArray(e)?e:[e];
  B={diff:SEL.diff,D,duel:isDuel(),team,heroDef:team[0],enemyDefs:foes,enemyDef:foes[0],round:1,wins:[0,0],results:[],stars:0,combo:0,stats:{ok:0,bad:0,words:new Set()},supCd:{}};
  show('battle');
  const card=(id,spr,name,who,foe)=>`<div class="card${foe?' foe':''}${who==='隊長'?' lead':''}" id="${id}"><img src="${portraitURL(spr)}"><span class="who">${who}</span><div class="nm">${name}</div><div class="hpb"><i id="${id}b"></i>${foe?Array.from({length:D.need-1},(_,k)=>`<span class="seg" style="left:${(k+1)/D.need*100}%"></span>`).join(''):''}</div><div class="num" id="${id}n"></div></div>`;
  $('leadNm').textContent=team[0].name;$('leadImg').dataset.m='';
  $('team').innerHTML=team.map((h,i)=>card('tm'+i,h.spr,h.name,i===0?'隊長':'夥伴',false)).join('');
  $('foes').innerHTML=foes.map((f,i)=>card('fo'+i,f.spr,f.name,'CPU',true)).join('');
  const sb=$('stageBanner');sb.classList.remove('on');void sb.offsetWidth;sb.classList.add('on');
  AUDIO.bgm(battleTrack());
  startRound();
}
function startRound(){
  const D=B.D;

  const pos=B.duel?[[130,176]]:[[112,170],[76,200],[76,146]];
  B.heroes=B.team.map((d,i)=>{const e=newEnt('hero',Object.assign({},d,{hp:Math.round(d.hp*(B.duel?DUEL.heroHp:.75))}),d.spr,pos[i][0],pos[i][1],1,1);e.cd=rnd(.2,.8);e.slot=i;return e;});
  B.hero=B.heroes[0];
  const n=B.enemyDefs.length,bpos=B.duel?[[350,176]]:n===1?[[372,170]]:n===2?[[364,148],[392,194]]:[[356,144],[402,172],[356,202]];
  B.bosses=B.enemyDefs.map((d,i)=>{const ed=Object.assign({},d,{hp:Math.round(d.hp*D.hp)});const b=newEnt('boss',ed,ed.spr,bpos[i][0],bpos[i][1],-1,1.12);b.spc=D.dashEvery+i*1.3;b.cd=1+i*.5;b.slot=i;return b;});
  B.boss=B.bosses[0];
  B.ents=[...B.heroes,...B.bosses];
  (B.duel?[]:[[440,152],[440,194]]).forEach(([x,y])=>{const m=newEnt('minion',{hp:30,melee:5,spd:B.D.minSpd},'minion',x,y,-1,.95);m.spc=rnd(.5,2);B.ents.push(m);});B.projs=[];B.lasers=[];B.parts=[];B.nums=[];B.sums=[];B.pres=null;
  B.meteors=[];B.brokeShown=false;B.shieldFx=0;B.need=D.need;B.segDone=0;B.time=D.time||ROUND_TIME;/* 簡單組一回合 30 秒，其他 40 秒 */B.minT=D.minEvery*.7;B.presT=!B.duel&&Math.random()<D.presP?rnd(...(D.presAt||[4,8])):1e9;/* 怪獸社長：每回合抽一次（簡單 15%、中等 45%、困難 80%），抽中就在開打後 4～8 秒出現（簡單 14～20 秒） */warmUp();if(B.presT<1e8)presPrep();B.atkBuff=0;B.hintsLeft=D.hints;B.shake=0;B.flashA=0;B.flashC='#fff';
  B.phase='intro';B.phaseT=0;B.input={x:0,y:0,fire:false,melee:false};B.freeze=false;$('cv').classList.remove('lose');$('endCard').classList.remove('on');$('battle').classList.remove('ended');
  clearBubbles();clearDlg();B.lastWin=null;fzClear();if(window.VFX)VFX.clear();
  AUDIO.bgm(battleTrack());
  banner('ROUND '+B.round,'準備開始！');B.chatT=4;B.clashT=null;enterLines();AUDIO.play('round_start');
  assignRivals();if(!B.duel)setTimeout(()=>{if(B&&B.phase==='intro')duelCut();},350);
  renderRounds();nextQ();
}
function banner(t,s,dur){const b=$('banner');b.innerHTML=t+(s?'<small>'+s+'</small>':'');b.style.display='block';clearTimeout(b._t);b._t=setTimeout(()=>b.style.display='none',dur||1100);}
function renderRounds(){const r=$('rounds');r.innerHTML='';for(let i=0;i<winsNeed()*2-1;i++){const s=document.createElement('span');const res=B.results[i];if(res==='w')s.className='w';if(res==='l')s.className='l';r.appendChild(s);}}

// 回合結束字卡：主角大頭像＋標題
function endCard(win,title,sub){
  const c=$('endCard'),lead=B.team[0],mood=win===true?'cheer':win===false?'sad':'idle';
  $('ecImg').src=(typeof PORTRAITS!=='undefined'&&PORTRAITS[lead.spr+'_'+mood])||portraitURL(lead.spr);
  $('ecT').textContent=title;$('ecT').dataset.t=title;$('ecS').textContent=sub;
  c.className='on '+(win===true?'win':win===false?'lose':'win');$('battle').classList.add('ended');void c.offsetWidth;
  clearTimeout(c._t);const tp=$('ecTap');tp.classList.remove('on');c._t=setTimeout(()=>tp.classList.add('on'),900);
}
// 回合結束後，點畫面或按 Enter／空白鍵才繼續
function tryContinue(){if(B&&B.waitNext&&performance.now()>=B.waitNext.at){AUDIO.play('click');B.waitNext.go();return true;}return false;}
addEventListener('pointerdown',e=>{if(MODE==='battle'&&B&&B.waitNext){if(e.target&&e.target.id==='muteBtn')return;tryContinue();e.preventDefault();e.stopPropagation();}},true);
addEventListener('keydown',e=>{if(MODE==='battle'&&B&&B.waitNext&&(e.code==='Enter'||e.code==='Space'||e.code==='NumpadEnter')){e.preventDefault();tryContinue();}},true);
function roundEnd(win,why){
  if(B.phase!=='fight')return;
  B.phase='end';B.phaseT=0;B.lastWin=win;B.meteors=[];coachSay(win===true?'cheer':win===false?'sad':'idle',win===true?'贏了！大家好厲害！':win===false?B.wins[1]+1>=winsNeed()?'沒關係，再挑戰一次一定可以！':'沒關係，下一回合一定可以！':'平手！再來一次！',2600);
  if(win===true){B.wins[0]++;B.results.push('w');}else if(win===false){B.wins[1]++;B.results.push('l');}else B.results.push('d');
  renderRounds();
  AUDIO.play(why==='time'?'timeup':'ko');
  const lead=B.team[0];
  if(win===true){
    // 贏：全隊歡呼、彩帶金光、勝利字卡
    B.heroes.forEach(h=>{if(h.dead){h.dead=false;h.hp=1;}h.winT=99;h.hurtT=0;h.stunT=0;h.vx=h.vy=0;h.vz=140;});
    bossesAlive().forEach(b=>{b.hurtT=99;});
    for(let i=0;i<60;i++)B.parts.push({x:rnd(40,440),y:rnd(FY0,FY1),z:rnd(60,140),vx:rnd(-40,40),vy:0,vz:rnd(-20,40),life:2.4,max:2.4,col:pick(['#ffd23f','#ff4d7a','#38d6ff','#3fe07a','#ffffff']),sz:3,grav:40});
    heroesAlive().forEach(h=>fx('gold',h.x,h.y-40,{scale:.7}));fzParty(9000);
    AUDIO.play('win',.8);
    say(lead.spr,lead.name,pick(['耶！我們贏了！','太棒了！聖誕校園守住了！','贏了！大家的英文好厲害！']));
    endCard(true,'勝利！',B.wins[0]>=winsNeed()?'整場勝利！好厲害！':'這回合我們贏了！');
  }else if(win===false){
    // 輸：畫面定格、變灰，英雄維持被打中的動作
    B.freeze=true;$('cv').classList.add('lose');
    B.heroes.forEach(h=>{h.koShow=h.dead;h.dead=false;h.hurtT=99;h.flash=0;h.vx=h.vy=0;});
    bossesAlive().forEach(b=>b.winT=99);
    AUDIO.play('lose',.8);
    say(lead.spr,lead.name,pick(['嗚…輸了…','差一點點…再來一次！','沒關係，下次一定贏！']));
    endCard(false,why==='time'?'時間到…':'輸了…',B.wins[1]>=winsNeed()?'下次多答對幾題就能贏！':'下一回合再加油！');
  }else endCard(null,'平手！','再來一回合！');
  // 停在勝利／輸了的畫面，按一下才繼續
  const last=B.wins[0]>=winsNeed()||B.wins[1]>=winsNeed()||B.round>=5;$('ecTap').textContent=last?'▶ 點一下看結果':'▶ 點一下進入下一回合';
  B.waitNext={at:performance.now()+900,go:()=>{if(!B||MODE!=='battle')return;B.waitNext=null;$('endCard').classList.remove('on');if(last){matchEnd();return;}B.round++;startRound();}};
}
function matchEnd(){
  const win=B.wins[0]>B.wins[1];const newUnlock=false;if(win){try{localStorage.setItem('xmasWitch','1');}catch(e){}}
  $('cv').classList.remove('lose');$('endCard').classList.remove('on');show('result');clearBubbles();clearDlg();if(window.VFX)VFX.clear();
  $('result').classList.toggle('win',win);if(win)fzParty(14000);AUDIO.bgm(win?'victory':'defeat');AUDIO.play(win?'win':'lose');
  $('resTitle').innerHTML=win?'<div class="t3d gold" data-t="勝利！">勝利！</div><div class="t3sub">VICTORY</div>':'<div class="t3d blue" data-t="再接再厲！">再接再厲！</div><div class="t3sub">TRY AGAIN</div>';
  const s=B.stats,tot=s.ok+s.bad,acc=tot?Math.round(s.ok/tot*100):0;
  $('resBody').innerHTML=`${B.team.map(h=>h.name).join('・')} VS ${B.enemyDefs.map(e=>e.name).join('・')}（${B.duel?'1 VS 1 單挑・':''}${B.D.name}・${B.D.grade}）${winsNeed()>1?`<br>回合比分 ${B.wins[0]} : ${B.wins[1]}`:''}<br>答對 ${s.ok} 題　答錯 ${s.bad} 題　正確率 ${acc}%${newUnlock?'<div style="color:#ffd23f;font-size:22px;margin-top:6px">🔓 隱藏夥伴「豪鬼主任」解鎖了！</div>':''}<div id="resWords">這次學會的單字：${[...s.words].join('、')||'（下次多答幾題吧！）'}</div>`;
}

// ---------- 題目 ----------
function nextQ(){
  const list=WORDS[B.diff];B.recent=B.recent||[];
  let w;do{w=pick(list);}while(B.recent.includes(w[0])&&B.recent.length<list.length-2);
  B.recent.push(w[0]);if(B.recent.length>8)B.recent.shift();
  const n=B.D.opts,opts=[w];
  while(opts.length<n){const o=pick(list);if(!opts.includes(o))opts.push(o);}
  opts.sort(()=>Math.random()-.5);
  B.q={w,opts,answered:false,tries:0,lock:0,hinted:false,tLeft:B.D.qTime};let qb=$('qbar');if(!qb){qb=document.createElement('div');qb.id='qbar';qb.innerHTML='<i></i>';$('quiz').appendChild(qb);}qb.style.display=B.D.qTime?'block':'none';
  const qt=$('qText');
  qt.innerHTML=(w[2]?`<span class="emo">${w[2]}</span>`:'')+`<span class="zh">${w[1]}</span><span class="lv">${B.D.grade}<br>選出正確的英文</span>`;
  const box=$('opts');box.innerHTML='';{const o=!B._qo;B._qo=o;[qt,box].forEach(el=>{el.classList.toggle('qin',o);el.classList.toggle('qin2',!o);});} /* 兩個一樣的動畫輪流用，不必強制重排 */
  // 4 個選項（困難）排成 2x2，每個按鈕比較寬、字比較大
  $('battle').classList.toggle('q4',n>3);
  opts.forEach((o,i)=>{const b=document.createElement('button');b.className='opt';const two=n<4&&o[0].length>12&&o[0].includes(' ');b.innerHTML='<span class="k">'+(i+1)+'</span>'+(two?'<span class="ft" style="display:inline-block;line-height:.95;text-align:center">'+o[0].replace(' ','<br>')+'</span>':o[0]); /* 太長的（gingerbread man）排成兩行，字才夠大 */
    b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();answer(i);};box.appendChild(b);});
  // 字自動縮到剛好一行放得下（中文題目最大 36px、英文選項最大 30px），不會斷行、不會被擋住
  const zh=qt.querySelector('.zh');fitAll([...(zh?[[zh,n>3?34:36,18,w[2]?0:36]]:[]),...[...box.children].map(b=>[b,n>3?30:b.querySelector('.ft br')?25:28,13,0])],()=>{ /* 順便記下頭像、選項的位置，答對噴星星時就不用再量 */
    const at=(el,ky)=>{let x=el.offsetWidth/2,y=el.offsetHeight*ky;for(let e=el;e&&e.id!=='battle';e=e.offsetParent){x+=e.offsetLeft;y+=e.offsetTop;}return [x,y];};B._pos={pt:at($('leadPt'),.35),op:[...box.children].map(b=>at(b,.5))};});
  $('combo').textContent=B.combo>=2?'連續答對 x'+B.combo:'';
}
// 把文字包進 span 量實際寬度（置中的文字往兩邊溢出時 scrollWidth 量不到），超過就一點一點縮小字
// 一次處理好幾個：先全部設成最大、再一起量、再一起改（原本量一個改一個，瀏覽器要重排十幾次）
function fitAll(L,read){
  const T=L.map(([el,max])=>{let t=el.querySelector(':scope>.ft');if(!t){t=document.createElement('span');t.className='ft';[...el.childNodes].forEach(n=>{if(n.nodeType===3)t.appendChild(n);});el.appendChild(t);}el.style.fontSize=max+'px';return t;});
  const M=L.map(([el,max,min,extra],i)=>{const cs=getComputedStyle(el);return [el.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)-(extra||0)-2,T[i].offsetWidth];});if(read)read();
  const S=L.map(([el,max,min],i)=>{const [a,w]=M[i],s=w>a?Math.max(min,Math.floor(max*a/w)):max;if(s!==max)el.style.fontSize=s+'px';return s;});
  L.forEach(([el,max,min,extra],i)=>{if(S[i]!==max&&S[i]>min&&T[i].offsetWidth>M[i][0])fitText(el,S[i]-1,min,extra);}); // 四捨五入差一點點時再縮
}
function fitText(el,max,min,extra){
  let t=el.querySelector(':scope>.ft');if(!t){t=document.createElement('span');t.className='ft';[...el.childNodes].forEach(n=>{if(n.nodeType===3)t.appendChild(n);});el.appendChild(t);}
  const cs=getComputedStyle(el),avail=el.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)-(extra||0)-2;
  let s=max;el.style.fontSize=s+'px';while(s>min&&t.offsetWidth>avail){s-=1;el.style.fontSize=s+'px';}
}
function answer(i){
  const q=B.q;if(!q||q.answered||q.lock>0)return;
  const btn=$('opts').children[i];if(!btn||btn.classList.contains('bad'))return;
  const o=q.opts[i];
  if(o===q.w){
    q.answered=true;btn.classList.add('good');AUDIO.play('correct');stageShake('L');B.shake=Math.max(B.shake,6);setTimeout(()=>AUDIO.play('star',.5),120);setTimeout(()=>AUDIO.word(o[0]),380);quizFx(true,btn);
    coachSay(B.combo>=2?'cheer':'happy',B.combo>=2?'連續 '+(B.combo+1)+' 題答對！太強了！':pick(['答對了！好棒！','沒錯！就是 '+o[0]+'！','太厲害了！必殺技發射！']),1900);
    B.stats.ok++;B.stats.words.add(o[0]);
    heroCharge(q.tries===0);
    if(q.tries===0){B.combo++;addStar(1);powerShot(1);if(B.combo%3===0){addStar(1);callout(B.hero,'連續 '+B.combo+' 題！+1★','#ffe04a');}}
    else powerShot(.5);
    heroesAlive().forEach(h=>{spawnSparkle(h.x,h.y-30,'#ffe04a',8);const v=Math.round(h.maxhp*(q.tries===0?.1:.05));h.hp=Math.min(h.maxhp,h.hp+v);B.nums.push({x:h.x,y:h.y-40,val:'+'+v,col:'#7dff9a',life:.8});});
    setTimeout(()=>{if(B&&B.q===q)nextQ();},750);
  }else{
    q.tries++;B.combo=0;B.stats.bad++;btn.classList.add('bad');AUDIO.play('wrong');stageShake('X');q.lock=.8;quizFx(false);coachSay('worried',pick(['哎呀…不是這個，再想想！','差一點！再看一次中文！','別緊張，還有機會！']),1900);
    if(B.hero&&B.phase==='fight'){heroesAlive().forEach(h=>h.stunT=.7);bubble(B.hero,'啊…答錯了，再想想！');}
    $('combo').textContent='';
  }
}
function addStar(n){B.stars=Math.min(6,B.stars+n);AUDIO.play('star',.6);}
function useHint(){
  if(!B||MODE!=='battle')return;const q=B.q;
  if(!q||q.answered||q.hinted)return;
  if(B.hintsLeft<=0){say('hint','提示老師','提示用完了喔！相信自己，你一定想得出來！');return;}
  B.hintsLeft--;q.hinted=true;AUDIO.play('hint');coachSay('happy','謝謝老師！我知道是哪個了！',2200);
  const idx=q.opts.indexOf(q.w);$('opts').children[idx].classList.add('hint');
  const w=q.w[0];say('hint','提示老師',`「${q.w[1]}」的英文是 ${w[0].toUpperCase()} 開頭、共 ${w.replace(/ /g,'').length} 個字母，就是發亮的那個！`,3);
}

// ---------- 支援 ----------
function useSupport(id){
  if(!B||B.phase!=='fight')return;
  const s=SUPS.find(x=>x.id===id);if(B.stars<s.cost||(B.supCd[id]||0)>0)return;
  if(id!=='atk'&&B.sums.some(m=>m.type===id))return;
  B.stars-=s.cost;B.supCd[id]=s.cd;AUDIO.play('summon');stageShake('L');B.shake=Math.max(B.shake,5);
  const h=B.hero,bo=B.boss;
  if(id==='editor'){const ens=enemies(),tg=ens.length?pick(ens):null,lane=clamp(tg?tg.y:(FY0+FY1)/2,FY0+18,FY1);B.sums.push({type:'editor',t:0,x:X0-20,y:lane,face:1,hitSet:new Set(),phase:'sad'});say('editor','山頂小編',pick(['嗚嗚…雖然我是壯漢，不是撞漢啊！','為什麼又是我…好啦，我撞！','我是壯漢…不是撞漢啦～！']),2.4);return;}
  if(id==='bean')B.sums.push({type:'bean',t:0,x:clamp(h.x-60,X0,X1),y:h.y+2,healed:false});
  if(id==='cat'){const ens=enemies(),tg=pick(ens),sx=clamp(h.x-26,X0+30,X1-30),sy=clamp(h.y+12,FY0+16,FY1);B.sums.push({type:'cat',t:0,x:sx,y:sy,z:0,sx:0,sy:0,tgt:tg,tx:tg?tg.x:sx+120,ty:tg?tg.y:sy,hit:false,face:tg&&tg.x<sx?-1:1});}
  if(id==='truck')B.sums.push({type:'truck',t:0,x:-20,y:FY0+6,tx:0,lane:0,hitSet:new Set(),sorry:false,started:false});
  if(id==='robot')B.sums.push({type:'robot',t:0,x:240,y:FY1-6,z:220,fired:false,landed:false});
}
function updateSums(dt){
  const h=lowestHero()||B.hero;
  for(const m of B.sums){m.t+=dt;
    if(m.type==='bean'){
      if(m.t<.8){m.x+=(h.x-26-m.x)*dt*4;m.y+=(h.y+2-m.y)*dt*4;m.z=Math.abs(Math.sin(m.t*12))*6;}
      else{m.z=0;if(!m.healed){m.healed=true;AUDIO.play('heal');say('bean','小紅豆','補血囉！大家加油～！');fx('relic',m.x+26,m.y,{scale:1.5});heroesAlive().forEach(x=>{fx('healfield',x.x,x.y);fx('heal',x.x,ezTop(x));const v=Math.round(x.maxhp*.25);x.hp=Math.min(x.maxhp,x.hp+v);B.nums.push({x:x.x,y:x.y-50,val:'+'+v,col:'#7dff9a',life:1});for(let i=0;i<6;i++)B.parts.push({x:x.x+rnd(-14,14),y:x.y,z:rnd(10,40),vx:0,vy:0,vz:rnd(20,50),life:1,max:1,col:'#ff6a8a',type:'heart',grav:0});});}}
      if(m.t>2.2)m.done=true;
    }
    if(m.type==='cat'){
      if(m.t===dt||!m.said){m.said=true;say('cat','巨型貓咪','喵嗚～！看我的超級飛撲！');AUDIO.play('cat');}
      if(m.t<.6){m.alpha=Math.min(1,m.t/.15);m.z=m.t<.25?Math.sin(m.t/.25*Math.PI)*22:0;if(m.t<.05)fx('puff',m.x,m.y-10,{scale:1.2});} // 砰！跳出來
      else if(m.t<1.15){const k=(m.t-.6)/.55;if(!m.sx){m.sx=m.x;m.sy=m.y;let tg=m.tgt;if(!tg||tg.dead){const ens=enemies();tg=ens.length?pick(ens):null;}if(tg){m.tx=tg.x;m.ty=Math.max(tg.y,128);}m.face=m.tx>=m.sx?1:-1;}
        m.x=m.sx+(m.tx-m.sx)*k;m.y=m.sy+(m.ty-m.sy)*k;m.z=Math.sin(k*Math.PI)*90;m.alpha=1;}
      else{m.z=0;if(!m.hit){m.hit=true;B.shake=10;AUDIO.play('crash');ring(m.x,m.y,'#ffffff');ring(m.x,m.y,'#ffd23f');fx('shock',m.x,m.y,{scale:1.2});fx('puff',m.x,m.y-10,{scale:1.4});fx('ink',m.x,m.y-20,{scale:.8});
          enemies().forEach(e=>{const d=Math.hypot(e.x-m.x,(e.y-m.y)*1.6);if(d<56){hurt(e,d<26?42:30,m.x,230,'sup');e.vz=100;}});}
        if(m.t>1.9)m.alpha=Math.max(0,1-(m.t-1.9)/.6);if(m.t>2.5)m.done=true;}
    }
    if(m.type==='editor'){
      if(m.t<.9){m.x+=(X0+30-m.x)*Math.min(1,dt*6);if(Math.random()<.3)B.parts.push({x:m.x+4,y:m.y,z:40,vx:rnd(-20,20),vy:0,vz:rnd(10,40),life:.6,max:.6,col:'#7fd0ff',sz:2,grav:160});} // 站著哭
      else{if(m.phase!=='run'){m.phase='run';AUDIO.play('charge',.7);fx('dust',m.x,m.y-6,{scale:1.2});}
        m.x+=330*dt;
        if(Math.random()<.6)B.parts.push({x:m.x-6,y:m.y,z:rnd(34,44),vx:rnd(-80,-30),vy:rnd(-8,8),vz:rnd(10,40),life:.5,max:.5,col:'#9ad8ff',sz:2,grav:140}); // 一路飆淚
        if(Math.random()<.4)B.parts.push({x:m.x-10,y:m.y,z:2,vx:-50,vy:0,vz:10,life:.35,max:.35,col:'#d8dce8',sz:3,grav:0});
        enemies().forEach(e=>{if(!m.hitSet.has(e)&&Math.abs(e.y-m.y)<18&&Math.abs(e.x-m.x)<20){m.hitSet.add(e);hurt(e,32,m.x-10,360,'sup');e.vz=130;B.shake=Math.max(B.shake,6);AUDIO.play('crash',.6);fx('burst',e.x,ezTop(e),{scale:.6});if(m.hitSet.size===1)bubble(m,pick(['對不起！對不起！','嗚哇——讓開！','撞到了…嗚嗚']),'');}});
        if(m.x>X1+40)m.done=true;}
    }
    if(m.type==='editor'){const S=SETS.editor,s=ds(m.y)*SUM_SCALE.editor;shadow(m.x,m.y,10);const img=m.phase==='run'?frameAt(S,'walk',m.t,13):frameAt(S,'sad',m.t,2);drawSprite(img,m.x,m.y,0,s,1);
    if(m.phase!=='run'){const top=m.y-IH(S.idle[0])*s;ctx.fillStyle='#9ad8ff';for(let i=0;i<2;i++){const k=(m.t*2+i*.5)%1;ctx.fillRect(Math.round(m.x+6+i*4),Math.round(top+14+k*10),2,3);}}}
  if(m.type==='truck'){
      if(m.t<.8)m.x+=60*dt;
      if(m.t>.3&&!m.said){m.said=true;say('coach','總務主任・棒球伯','小貨車，衝啊！大家閃開～！');}
      if(m.t>1&&!m.started){m.started=true;m.lane=clamp((nearestBoss({x:W,y:(FY0+FY1)/2})||B.boss).y+rnd(-6,6),FY0+6,FY1);m.tx=W+90;AUDIO.play('truck');}
      if(m.started){m.tx-=380*dt;
        const hitBox=t=>Math.abs(t.y-m.lane)<15&&Math.abs(t.x-m.tx)<48;
        enemies().forEach(e=>{if(!m.hitSet.has(e)&&hitBox(e)){m.hitSet.add(e);m.hits=(m.hits||0)+1;fx('explode',e.x,ezTop(e),{scale:.8});hurt(e,34,e.x+1,320,'sup');e.vz=120;B.shake=5;AUDIO.play('crash',.7);}});
        heroesAlive().forEach(x=>{if(!m.hitSet.has(x)&&hitBox(x)){m.hitSet.add(x);x.inv=0;hurt(x,8,x.x+1,200);x.vz=100;if(!m.sorry){m.sorry=true;m.sorryT=m.t;setTimeout(()=>{if(B)say('coach','總務主任・棒球伯','啊！抱歉抱歉！撞到自己人了…');AUDIO.play('sorry');},150);}}});
        if(m.tx<-90&&m.t>2){if(!m.endT)m.endT=m.t;if(m.t-m.endT>1.2){m.leaving=true;m.x-=70*dt;if(m.x<-30)m.done=true;}}
      }
    }
    if(m.type==='robot'){
      if(!m.landed){m.z=Math.max(0,m.z-520*dt);if(m.z===0){m.landed=true;B.shake=10;AUDIO.play('crash');ring(m.x,m.y,'#ffe04a');say('robot','號誌機器人','紅燈、黃燈、綠燈…號誌全開！全範圍攻擊！');AUDIO.play('robot_charge');}}
      if(m.t>2.1&&!m.fired){m.fired=true;B.flashA=.6;B.flashC='#fff8d0';B.shake=12;AUDIO.play('robot_beam');fx('shock',m.x,m.y,{scale:2});m.q=enemies().sort((a,b)=>Math.abs(a.x-m.x)-Math.abs(b.x-m.x));m.qT=0;m.qi=0;}
      // 紅黃綠燈輪流打：由近到遠、每個隔 .08 秒。全部擠在同一格算，慢的平板會頓一下；也不要「打中停頓」，全場一起停看起來像卡住
      if(m.q&&m.q.length){m.qT-=dt;while(m.q.length&&m.qT<=0){const e=m.q.shift();if(e.dead)continue;m.qT+=.08;const c=['#ff3a3a','#ffd020','#3aff5a'][m.qi++%3];ring(e.x,e.y,c);if(e.kind==='boss')fx('thunder',e.x,ezTop(e),{opts:{color:c}});const hs0=B.hitstop||0;hurt(e,62,m.x,260,'sup');B.hitstop=hs0;if(B.phase!=='fight'){m.q=null;break;}}}
      if(m.t>3.3){m.z+=300*dt;if(m.z>260)m.done=true;}
    }
  }
  B.sums=B.sums.filter(m=>!m.done);
}

// ---------- 戰鬥邏輯 ----------
const enemies=()=>B.ents.filter(e=>e.kind!=='hero'&&!e.dead);
const ds=y=>clamp(0.86+0.28*(y-FY0)/(FY1-FY0),.72,1.25);
const heroesAlive=()=>B.heroes.filter(h=>!h.dead);
const bossesAlive=()=>B.bosses.filter(b=>!b.dead);
// 怪人還要幾題：每答對一題（絕招）扣 1/need 的血；支援攻擊也會扣血，所以數字會跟著血量變少
// 豪鬼主任在場時，流星雨會讓每一題多扣 METEOR_BONUS 題的血，所以剩餘題數也要算進去
const METEOR_BONUS=.5,meteorHero=()=>B.heroes.find(h=>!h.dead&&h.def.id==='witch');
const needLeftOf=b=>b.dead?0:Math.max(1,Math.ceil(b.hp/(b.maxhp/B.need*(meteorHero()?1+METEOR_BONUS:1))-.05));
const needLeft=()=>{const bs=bossesAlive();return bs.length?Math.max(...bs.map(needLeftOf)):0;};
const nearestBoss=e=>{let b=null,d=1e9;bossesAlive().forEach(o=>{const v=Math.abs(o.x-e.x)+Math.abs(o.y-e.y)*2;if(v<d){d=v;b=o;}});return b;};
const nearestHero=e=>{let b=null,d=1e9;heroesAlive().forEach(h=>{const v=Math.abs(h.x-e.x)+Math.abs(h.y-e.y)*2;if(v<d){d=v;b=h;}});return b;};
const lowestHero=()=>heroesAlive().sort((a,b)=>a.hp/a.maxhp-b.hp/b.maxhp)[0];
const scl=e=>e.base*e.size*ds(e.y)*.95;
const heroAtk=()=>B.atkBuff>0?1.6:1;
const enAtk=()=>B.D.atk*(B.pres?1.4:1)*[1,.72,.45][B.enemyDefs.length-1]*(B.duel?DUEL.enAtk:1);

// ---------- 打擊感 ----------
function impact(t,w,dir,top,src){
  B.hitstop=Math.max(B.hitstop||0,src==='power'?.16:.03+.035*w);        // 打中瞬間停頓一下
  B.shake=Math.max(B.shake,2+2.6*w);                                     // 震動跟傷害成正比
  t.squash=.2;t.squashDir=dir;                                           // 被打的人往後擠扁
  t.kb=(t.kb||0)+dir*(40+45*w);if(w>1.3&&t.kind!=='boss')t.vz=Math.max(t.vz||0,60+40*w);
  const hz=top*.55;
  B.parts.push({x:t.x,y:t.y,z:hz,vx:0,vy:0,vz:0,life:.16,max:.16,type:'spark',dir,w,col:t.kind==='hero'?'#ff5a6a':src==='power'?'#ffe36a':'#ffffff',grav:0});
  B.parts.push({x:t.x,y:t.y,z:hz,vx:0,vy:0,vz:0,life:.1,max:.1,type:'flashball',w,grav:0});
  for(let i=0;i<4+Math.round(w*4);i++){const a=rnd(-1,1)*.9;B.parts.push({x:t.x,y:t.y,z:hz,vx:dir*Math.cos(a)*rnd(90,200),vy:rnd(-20,20),vz:Math.sin(a)*rnd(60,160)+40,life:.32,max:.32,col:pick(['#fff','#ffe04a','#ffb03a']),sz:2,grav:380,type:'streak'});}
  B.parts.push({x:t.x,y:t.y,z:1,vx:0,vy:0,vz:0,life:.3,max:.3,col:'rgba(220,220,235,.9)',type:'ring',grav:0});
  if(w>1.1&&Math.random()<.5)callout(t,pick(['砰！','啪！','轟！','咚！','鏘！']),t.kind==='hero'?'#ff7a8a':'#ffe36a');
  if(w>1.6){B.flashA=Math.max(B.flashA,.14);B.flashC=t.kind==='hero'?'#ff3050':'#ffffff';}
  if(t.kind==='hero'&&!(B.redAt>performance.now()-350)){B.redAt=performance.now();const v=document.getElementById('screenFlash');if(v)reAnim(v,['bad','good'],'bad');}
}
// 普通攻擊打大怪人（2026-12-22）：有用，但打不死。
// rate：傷害打一折；cap：每回合最多扣「半題」的血；floor：最少留一成題的血，最後一擊要靠答題絕招（power）或支援（sup）
const CHIP={rate:.1,cap:.5,floor:.1};
function chipBoss(t,dmg,fromX){
  const seg=t.maxhp/B.need,now=performance.now(),d=Math.min(dmg*CHIP.rate,seg*CHIP.cap-(t.chip||0),t.hp-seg*CHIP.floor);
  t.flash=.06;
  if(d>0){t.hp-=d;t.chip=(t.chip||0)+d;t.chipN=(t.chipN||0)+d;
    if(t.chipN>=1&&!(t.chipAt>now-250)){const v=Math.floor(t.chipN);t.chipN-=v;t.chipAt=now;B.nums.push({x:t.x+rnd(-5,5),y:t.y-IH(t.set.idle[0])*scl(t)-4,val:String(v),big:false,col:'#ffe9a0',life:.6,age:0,vx:(t.x>=fromX?1:-1)*rnd(10,22)});}
  }else if(Math.random()<.06)callout(t,pick(['要答題絕招！','快答題！']),'#9ad8ff');
  if(Math.random()<.25)B.parts.push({x:t.x,y:t.y,z:IH(t.set.idle[0])*scl(t)*.5,vx:0,vy:0,vz:0,life:.3,max:.3,col:'#9ad8ff',type:'ring',grav:0});
  // 不停頓、不震動（一回合會打中幾十下，每下都停會像卡頓）；聲音限制次數
  if(!(B.chipSnd>now-180)){B.chipSnd=now;AUDIO.play('hit',softSfx(.45));}
}
// 正在唸英文單字時（背景音樂會壓低），打鬥小音效也跟著變小，不蓋掉發音
const softSfx=v=>AUDIO.cur&&AUDIO.cur.volume<.2?v*.35:v;
// 彩蛋爆開：每次都有聲音，連續彈跳時限制次數
function eggBoom(){const now=performance.now();if(B.eggSnd>now-200)return;B.eggSnd=now;sfxCut('crash',softSfx(.4),.5);}
// 只播音效開頭一小段再淡出（爆炸音效原本 10 秒，連續播會糊成一團）
function sfxCut(n,v,dur){
  if(AUDIO.muted)return;const c=AUDIO.ctx,b=AUDIO.buf[n];if(!c||!b){AUDIO.play('melee',v);return;}
  try{const s=c.createBufferSource(),g=c.createGain(),t=c.currentTime;g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+dur*.4);g.gain.linearRampToValueAtTime(0,t+dur);s.buffer=b;s.connect(g).connect(c.destination);s.start(t,0,dur+.02);}catch(e){}
}
function hurt(t,dmg,fromX,kb,src){
  if(t.dead||B.phase!=='fight')return;
  if(t.kind==='hero'){if(t.inv>0)return;t.inv=.35;}
  if(src!=='power')dmg=Math.max(1,Math.round(dmg));
  if(t.kind==='boss'&&src!=='power'&&src!=='sup'){chipBoss(t,dmg,fromX);return;}
  t.hp-=dmg;t.flash=.1;t.hurtT=.22;t.kb=(kb||60)*(t.x>=fromX?1:-1)*.6;
  const top=IH(t.set.idle[0])*scl(t),w=src==='power'?2.6:clamp(dmg/12,.45,2.4),dir=t.x>=fromX?1:-1;
  impact(t,w,dir,top,src);
  B.nums.push({x:t.x+rnd(-4,4),y:t.y-top-4,val:String(Math.max(1,Math.round(dmg))),big:src==='power'||w>1.5,col:t.kind==='hero'?'#ff7070':w>1.5?'#ffb03a':'#ffffff',life:.9,age:0,vx:dir*rnd(15,35)});
  for(let i=0;i<6;i++)B.parts.push({x:t.x,y:t.y,z:top*.55,vx:rnd(-80,80),vy:rnd(-10,10),vz:rnd(20,90),life:.35,max:.35,col:i%2?'#fff':'#ffe04a',sz:2,grav:200});
  AUDIO.play(t.kind==='hero'?'hurt':'hit',.6);if(src!=='power'&&Math.random()<.45)fx(t.kind==='hero'?'hitRed':'burst',t.x,ezTop(t,.55),{scale:.7});
  if(t.hp<=0){t.hp=0;setTimeout(assignRivals,0);
    if(t.kind==='minion'){t.dead=true;poof(t.x,t.y);}
    else if(t.kind==='boss'){t.dead=true;poof(t.x,t.y);fx('explode',t.x,ezTop(t));fx('shock',t.x,t.y);fx('ink',t.x,ezTop(t,.6));fzKO(t);B.shake=10;say(t.def.spr,t.def.name,koLines(t)||pick(['怎…怎麼可能…','可惡，被英文打敗了…','我還會回來的！']));if(!bossesAlive().length)roundEnd(true,'ko');}
    else if(t.kind==='hero'){t.dead=true;poof(t.x,t.y);say(t.def.spr,t.def.name,'我…我先休息一下…大家加油！');koLines(t);if(!heroesAlive().length)roundEnd(false,'ko');}
  }
}
// 00gamedevs 3D 特效（沒有 WebGL 或沒載入時自動略過）
// 低特效模式下只留重要的大特效（必殺光球、爆炸、衝擊波）
const FX_KEEP={power:1,explode:1,shock:1};
// LOWFX：false＝完整特效，true＝低特效，2＝流暢模式（完全不用 3D 特效層，固定 30fps，給很慢的平板）
function fx(name,x,y,o){if(window.LOWFX===2){if(name==='explode'&&B)B.parts.push({x,y,z:0,vx:0,vy:0,vz:0,life:.16,max:.16,type:'flashball',w:2.4,grav:0});return null;}try{return window.VFX&&!(window.LOWFX&&!FX_KEEP[name])?VFX.spawn(name,x,y,o):null;}catch(e){return null;}}
const ezTop=(e,k)=>e.y-(e.z||0)-IH(e.set.idle[0])*scl(e)*(k==null?.5:k);
function poof(x,y){fx('puff',x,y-10);for(let i=0;i<16;i++)B.parts.push({x,y,z:rnd(4,30),vx:rnd(-60,60),vy:rnd(-10,10),vz:rnd(10,60),life:.6,max:.6,col:i%3?'#e8e8f0':'#a8a8b8',sz:3,grav:40});}
function ring(x,y,col){B.parts.push({x,y,z:0,vx:0,vy:0,vz:0,life:.5,max:.5,col,type:'ring',grav:0});}
function spawnSparkle(x,y,col,n){for(let i=0;i<n;i++)B.parts.push({x:x+rnd(-12,12),y:y+30,z:rnd(0,30),vx:rnd(-30,30),vy:0,vz:rnd(20,70),life:.7,max:.7,col,sz:2,grav:60});}

// ---------- 英雄招牌攻擊 ----------
const HERO_CD={blue:2.6,red:2.4,moon:2.8,syringe:3,mountain:3.2,bunny:2.8,chief:2.8,witch:2.6};
const ATK_NAME={blue:'電漿三連發！',red:'愛心散射！',moon:'月餅迴力鏢！',syringe:'疫苗狙擊！',mountain:'山崩巨石！',bunny:'彈跳彩蛋！',chief:'雷射眼！',witch:'魔法星星！'};
const ATK_COL={blue:'#4aa8ff',red:'#ff5a8a',moon:'#ffb21a',syringe:'#38d6ff',mountain:'#c8b898',bunny:'#ff9ac0',chief:'#ff2a4a',witch:'#ffe04a'};
// 招式名稱：在角色頭上跳出大字
function callout(e,text,col){if(!text||!B)return;(B.callouts||(B.callouts=[])).push({e,text,col:col||ATK_COL[e.def.id]||'#fff',t:0});}
// 招式名稱的描邊字很吃力：每種只畫一次，存成圖重複貼
const CIMG=new Map();
function calloutImg(text,col){const k=text+col;let c=CIMG.get(k);if(c)return c;const Z=5,F="900 11px 'Noto Sans TC',sans-serif";c=document.createElement('canvas');let g=c.getContext('2d');g.font=F;const w=Math.ceil(g.measureText(text).width)+8;c.width=w*Z;c.height=20*Z;c.w=w;g=c.getContext('2d');g.scale(Z,Z);g.translate(w/2,14);g.font=F;g.textAlign='center';g.lineJoin='round';g.lineWidth=4;g.strokeStyle='#050818';g.strokeText(text,0,0);g.fillStyle=col;g.fillText(text,0,0);g.fillStyle='rgba(255,255,255,.55)';g.fillText(text,0,-1);if(CIMG.size>60)CIMG.clear();CIMG.set(k,c);return c;}
function drawCallouts(dt){
  if(!B.callouts)return;ctx.save();ctx.imageSmoothingEnabled=true;
  for(const c of B.callouts){const e=c.e,k=Math.min(1,c.t/.12),a=c.t>.9?Math.max(0,1-(c.t-.9)/.3):1,y=e.y-(e.z||0)-IH(e.set.idle[0])*scl(e)-22-c.t*8,sc=.6+.4*k+(k<1?0:Math.max(0,.15-(c.t-.12))*1.5);
    ctx.globalAlpha=a;ctx.save();ctx.translate(e.x,y);ctx.scale(sc,sc);const im=calloutImg(c.text,c.col);ctx.drawImage(im,-im.w/2,-14,im.w,20);ctx.restore();}
  ctx.restore();ctx.globalAlpha=1;
}
function shotP(e,o){const p=Object.assign({team:'p',vy:0,life:2.2,r:6,hitSet:new Set(),spin:0},o);B.projs.push(p);return p;}
function heroSpecial(e,b,s,z,mx){
  const dmg=b.dmg*heroAtk()*.9,id=e.def.id,face=e.face;callout(e,ATK_NAME[id]||'');
  if(id==='blue'){ // 山頂小政：藍色電漿三連發
    for(let i=0;i<3;i++)setTimeout(()=>{if(!B||e.dead||B.phase!=='fight')return;const p=shotP(e,{x:e.x+face*IW(e.set.idle[0])*s*.4,y:e.y,z,vx:face*190,dmg:dmg*.8,kind:'plasma',col:'#4aa8ff',life:3,r:9});p.vfx=fx('bolt',p.x,p.y-p.z,{follow:{get x(){return p.x},get y(){return p.y-p.z},get dead(){return p.life<=0}},dir:face,opts:{color:'#4aa8ff',size:.55}});AUDIO.play('shot',.35);},i*220);
    return true;}
  if(id==='red'){ // 山頂小薇：扇形愛心三連射
    [-40,0,40].forEach(vy=>shotP(e,{x:mx,y:e.y,z,vx:face*190,vy,dmg:dmg*.5,kind:'heart',col:'#ff5a8a',life:3,r:9,big2:2.2}));AUDIO.play('shot',.4);return true;}
  if(id==='moon'){ // 月餅英雄：旋轉月餅迴力鏢
    shotP(e,{x:mx,y:e.y,z,vx:face*230,dmg:dmg*.8,kind:'boomer',vx:face*230,col:'#f6b440',life:4,r:14,owner:e,out:0,pierce:true});AUDIO.play('shot',.4);return true;}
  if(id==='syringe'){ // 針筒英雄：疫苗狙擊，穿透＋緩速
    e.atkT=e.atkDur=.32;const p=shotP(e,{x:mx,y:e.y,z,vx:face*520,dmg:dmg*1.3,kind:'needle',vx:face*300,col:'#9ae6e6',pierce:true,slow:true,life:2,r:9,big2:2.3,trail:true});
    for(let i=0;i<6;i++)B.parts.push({x:mx,y:e.y,z,vx:-face*rnd(30,90),vy:rnd(-10,10),vz:rnd(-10,10),life:.3,max:.3,col:'#c8ffff',sz:2,grav:0});AUDIO.play('beam',.35);return true;}
  if(id==='bunny'){ // 長耳族老師：彈跳彩蛋
    const t=nearestBoss(e)||enemies()[0];if(!t)return true;eggTo(e.x+face*8,e.y,IH(e.set.idle[0])*s*.7,t,dmg*.9,3,new Set());AUDIO.play('shot',.6);return true;}
  if(id==='chief'){ // 校長：雷射眼
    e.atkT=e.atkDur=1.05;e.lockT=1.05;const ey=IH(e.set.idle[0])*s*.82,ex=e.x+face*IW(e.set.idle[0])*s*.12;B.lasers.push({owner:e,x0:ex,x1:ex,y:e.y,z:ey,eyes:true,glow:true,col:'#ff2a4a',life:.3,max:.3});
    const hit=enemies().filter(t=>(t.x-e.x)*face>0&&Math.abs(t.y-e.y)<16);
    const far=hit.length?Math.max(...hit.map(t=>Math.abs(t.x-e.x)))+20:260;
    B.lasers.push({owner:e,len:far,x0:ex,x1:ex+face*far,y:e.y,z:ey,eyes:true,col:'#ff2a4a',col2:'#fff0f0',life:.75,max:.75,delay:.3});
    setTimeout(()=>{if(!B||B.phase!=='fight')return;hit.forEach(t=>{if(t.dead)return;hurt(t,dmg*.9,e.x,90);fx('hitRed',t.x,ezTop(t),{scale:.8});fx('burst',t.x,ezTop(t),{scale:.5,opts:{color:'#ff2a4a'}});});B.shake=Math.max(B.shake,3);AUDIO.play('beam',.6);},300);
    for(let i=0;i<5;i++)B.parts.push({x:ex+face*rnd(10,far),y:e.y,z:ey+rnd(-4,8),vx:0,vy:0,vz:rnd(10,30),life:.7,max:.7,col:'#ff9ab8',type:'heart',grav:0});
    AUDIO.play('beam',.55);return true;}
  if(id==='witch'){ // 豪鬼主任：追蹤魔法星星
    for(let i=0;i<2;i++){const t=pick(enemies());if(!t)break;const p=shotP(e,{x:mx,y:e.y,z,vx:face*110,vy:(i?-1:1)*50,dmg:dmg*.65,kind:'star',col:'#ffe04a',seek:t,life:3.5,r:9,big2:2.2});p.vfx=fx('bolt',p.x,p.y-p.z,{follow:{get x(){return p.x},get y(){return p.y-p.z},get dead(){return p.life<=0}},dir:face,opts:{color:'#ffe04a',size:.45}});}
    AUDIO.play('shot',.4);return true;}
  return false;
}
// 彩蛋：拋物線飛到目標，爆開後彈到下一個敵人
function eggTo(x,y,z,t,dmg,left,done){B.projs.push({team:'p',kind:'egg2',big2:2.2,x,y,sx:x,sy:y,h0:z,z,tgt:t,tx:t.x,ty:t.y,t:0,dur:.62,dmg,left,done,life:3,r:6,hitSet:new Set(),spin:0,vx:t.x>=x?1:-1,vy:0});}
function fire(e){
  const b=e.def.beam,s=scl(e),z=IH(e.set.idle[0])*s*.55,mx=e.x+e.face*IW(e.set.idle[0])*s*.4;
  e.atkT=e.atkDur=(e.set.shoot&&e.set.shoot.length>2)?.32:.2;e.atkKind='shoot';
  if(e.kind==='hero'&&b.kind==='rock'){e.atkT=e.atkDur=1.05;e.atkKind='shoot';e.throwT=.7;e.throwTgt=nearestBoss(e)||enemies()[0];callout(e,ATK_NAME.mountain);AUDIO.play('charge',.45);return;}
  if(e.kind==='hero'&&heroSpecial(e,b,s,z,mx))return;
  if(e.kind==='hero'){
    const dmg=b.dmg*heroAtk()*.45;
    if(b.type==='laser'){
      let best=null,bd=1e9;enemies().forEach(t=>{const dx=(t.x-e.x)*e.face;if(dx>0&&Math.abs(t.y-e.y)<13&&dx<bd){bd=dx;best=t;}});
      const x1=best?best.x:(e.face>0?W+20:-20);
      B.lasers.push({x0:mx,x1,y:e.y,z,col:b.col,col2:b.col2,heart:b.heart,life:.14,max:.14});
      if(best)hurt(best,dmg,e.x,50);AUDIO.play('beam',.5);
    }else{
      B.projs.push({team:'p',x:mx,y:e.y,z,vx:e.face*b.spd,vy:0,dmg,kind:b.kind,col:b.col,life:2.2,r:6,pierce:b.pierce,splash:b.splash,hitSet:new Set(),spin:0});
      AUDIO.play('shot',.45);
    }
  }else{
    const dmg=b.dmg*enAtk();
    const mk=(vy,extra)=>B.projs.push(Object.assign({team:'e',x:mx,y:e.y,z,vx:e.face*b.spd,vy,dmg,kind:b.kind,col:b.col,life:3,r:b.kind==='tornado'?10:6,hitSet:new Set(),spin:0},extra||{}));
    if(e.def.ai==='spread'){mk(-28);mk(0);mk(28);}
    else if(e.def.ai==='tornado'){mk(0,{life:4.5,home:true});}
    else if(e.def.ai==='magic'){mk(0);setTimeout(()=>{if(B&&!e.dead&&B.phase==='fight')mk(0,{x:e.x+e.face*14*s});},180);}
    else mk(0);
    AUDIO.play('shot',.35);

  }
}
function melee(e){
  const s=scl(e),dmg=(e.kind==='hero'?e.def.melee*heroAtk()*.45:e.def.melee*enAtk());
  e.atkT=.24;e.atkDur=.24;e.atkKind='melee';
  const targets=e.kind==='hero'?enemies():heroesAlive();
  let any=false;
  targets.forEach(t=>{const dx=(t.x-e.x)*e.face;if(dx>-6&&dx<34*s&&Math.abs(t.y-e.y)<15){hurt(t,dmg,e.x,150);any=true;}});
  B.parts.push({x:e.x+e.face*18*s,y:e.y,z:20*s,vx:0,vy:0,vz:0,life:.15,max:.15,col:e.kind==='hero'?'#ffffff':'#ff8a8a',type:'slash',face:e.face,grav:0});
  AUDIO.play('melee',.6);
}

// ---------- 角色個性 AI：到處跑、低血量退後、會閃躲 ----------
// pref：喜歡保持的距離　roam：亂跑的機率　brave：血量低到多少開始退後　dodge：閃躲機率　wiggle：走位左右晃的幅度
// style：rush 衝鋒近戰型／back 後排遠攻型（保持距離、被貼近就後退）／skirm 打帶跑型（衝進去打一下再退開）／hound 緊咬型（從側面繞過去，死盯一個人打）
const PERSONA={
  blue:     {style:'skirm',pref:95, roam:.25,brave:.30,dodge:.55,wiggle:.5,name:'均衡'},
  red:      {style:'hound',pref:70, roam:.20,brave:.40,dodge:.85,wiggle:.6,name:'緊咬'},
  moon:     {style:'rush', pref:30, roam:.10,brave:.15,dodge:.25,wiggle:.2,name:'坦克'},
  syringe:  {style:'back', pref:175,roam:.15,brave:.50,dodge:.70,wiggle:.4,name:'狙擊'},
  mountain: {style:'rush', pref:28, roam:.08,brave:.12,dodge:.20,wiggle:.15,name:'莽撞'},
  bunny:    {style:'skirm',pref:115,roam:.35,brave:.40,dodge:.60,wiggle:.8,name:'愛亂跑'},
  chief:    {style:'back', pref:140,roam:.15,brave:.30,dodge:.50,wiggle:.3,name:'穩重'},
  witchHero:{style:'skirm',pref:120,roam:.30,brave:.35,dodge:.75,wiggle:.6,name:'狡猾'},
  virus:    {style:'hound',pref:110,roam:.25,brave:.25,dodge:.35,wiggle:.5,name:'陰險'},
  rhino:    {style:'rush', pref:34, roam:.10,brave:.10,dodge:.15,wiggle:.15,name:'暴衝'},
  typhoon:  {style:'back', pref:150,roam:.40,brave:.30,dodge:.45,wiggle:.8,name:'飄忽'},
  witch:    {style:'skirm',pref:130,roam:.30,brave:.35,dodge:.75,wiggle:.6,name:'狡猾'},
  minion:   {style:'rush', pref:14, roam:.30,brave:0,  dodge:.30,wiggle:.6,name:'亂衝'},
};
const persona=e=>PERSONA[e.kind==='minion'?'minion':e.kind==='hero'&&e.def.spr==='witch'?'witchHero':e.def.spr]||PERSONA.blue;
const RETREAT_LINES={hero:['撐不住了，先退後！','我先躲一下…','掩護我！'],boss:['可惡…先撤退！','哼，等我一下！'],minion:['哇啊，好痛！']};
function pickTarget(e,foes){
  // 緊咬型怪人（病毒）專挑血最少的英雄欺負
  if(e.kind==='boss'&&persona(e).style==='hound'){const weak=foes.filter(o=>o.kind==='hero').sort((a,b)=>a.hp/a.maxhp-b.hp/b.maxhp)[0];
    if(weak&&weak.hp/weak.maxhp<.6){if(e.tgt!==weak&&!(e.huntSay>performance.now())){e.huntSay=performance.now()+9000;bubble(e,pick(['嘿嘿，'+shortName(weak)+'，你看起來很虛弱喔～','先解決你，'+shortName(weak)+'！','就是你了，最弱的那個！']),'duel enemy',e.pairCol);}e.tgt=weak;return weak;}}
  // 有宿敵就專心打宿敵（被小兵貼身才順手打小兵）
  if(e.rival&&!e.rival.dead&&foes.includes(e.rival)){
    if(e.kind==='hero'){const m=foes.find(o=>o.kind==='minion'&&Math.abs(o.x-e.x)<26&&Math.abs(o.y-e.y)<14);if(m){e.tgt=m;return m;}}
    e.tgt=e.rival;return e.rival;}
  let t=null,nd=1e9;
  foes.forEach(o=>{let d=Math.abs(o.x-e.x)+Math.abs(o.y-e.y)*1.6;
    if(e.kind==='hero'){if(e.slot===0&&o.kind==='boss')d*=.5;if(e.slot>0&&o.kind==='minion')d*=.6;}
    else d*=.7+.6*(o.hp/o.maxhp); // 敵人喜歡欺負血少的英雄
    if(e.tgt===o)d*=.75; // 不要一直換目標
    if(d<nd){nd=d;t=o;}});
  e.tgt=t;return t;
}
// home：-1 我方在左邊、1 敵方在右邊
function brain(e,dt,foes,allies,home,spdMul){
  const P=persona(e),t=pickTarget(e,foes);
  if(!t){e.vx=e.vy=0;e.moving=false;return null;}
  const hpR=e.hp/e.maxhp;
  // 低血量 → 退到後方
  if(e.mode!=='retreat'&&hpR<P.brave+.12&&P.brave>0){e.mode='retreat';e.retreatT=rnd(3,5);if(Math.random()<.6)bubble(e,lineFor(e,'lose')||pick(RETREAT_LINES[e.kind]),e.kind==='hero'?'':'enemy');}
  if(e.mode==='retreat'){e.retreatT-=dt;if(e.retreatT<=0&&hpR>P.brave)e.mode='fight';if(e.retreatT<-6)e.mode='fight';}
  // 想一想下一步
  e.think-=dt;
  if(e.think<=0){e.think=rnd(.5,1.3);e.orbit=rnd(-1,1)*P.wiggle;
    // 亂跑只在自己這一半、自己那一排附近，不會全部跑到中間擠成一團
    if(e.mode!=='retreat'&&Math.random()<P.roam*.3){const mid=(X0+X1)/2;e.wp={x:home<0?rnd(X0+24,mid+20):rnd(mid-20,X1-24),y:e.laneY!=null?clamp(e.laneY+rnd(-18,18),FY0+8,FY1-6):rnd(FY0+8,FY1-6),t:rnd(.8,1.6)};}}
  let tx,ty,urgent=false;
  if(e.mode==='retreat'){
    tx=home<0?X0+22:X1-22;ty=clamp(e.y+(e.y-t.y)*.9+rnd(-6,6),FY0+6,FY1-4);
    if(Math.abs(e.x-tx)<30&&e.cd<.3)ty=t.y; // 退到後方還是會找機會開槍
  }else if(e.wp){tx=e.wp.x;ty=e.wp.y;e.wp.t-=dt;if(e.wp.t<=0||Math.hypot(tx-e.x,ty-e.y)<6)e.wp=null;}
  else{
    const side=t.x>=e.x?1:-1;let pref=P.pref*(hpR<.5?1.2:1);
    // 打帶跑：一下衝進去、一下退開
    if(P.style==='skirm'){e.skT=(e.skT||0)-dt;if(e.skT<=0){e.skIn=!e.skIn;e.skT=e.skIn?rnd(1,1.6):rnd(1.6,2.6);}if(e.skIn)pref=30;}
    if(P.style==='hound'){ // 緊咬：繞到對手的側面、背後打
      e.flT=(e.flT||0)-dt;if(e.flT<=0){e.flT=rnd(2.5,4);e.flSide=Math.random()<.5?1:-1;}
      tx=t.x+(e.flSide||1)*pref*.8;ty=t.y+(e.flSide||1)*12;
    }else{
      tx=t.x-side*pref;ty=t.y+Math.sin(e.anim*1.3+e.x*.01)*10*P.wiggle;
      if(P.style==='back'){if(Math.abs(t.x-e.x)<pref*.7)tx=e.x-side*40; // 被貼近就往後退
        const mid=(X0+X1)/2;tx=home<0?Math.min(tx,mid-30):Math.max(tx,mid+30);}
    }
    // 每組宿敵在自己的那一排對打，三組分開，不會全部擠在中間
    const duel=e.laneY!=null&&t===e.rival&&t.laneY===e.laneY;
    if(duel){ty=e.laneY+(P.style==='hound'?(e.flSide||1)*10:Math.sin(e.anim*1.3+e.x*.01)*4*P.wiggle); // 宿敵兩人固定在同一排對打
      const m=(e.x+t.x)/2;tx+=(e.zoneX-m)*.8;}   // 並且往自己這組的區域（左／中／右）移動
    else if(e.cd<.35||P.style==='rush')ty=t.y; // 快出手時對準同一排
  }
  // 閃躲飛來的攻擊
  if(e.dodgeCd>0)e.dodgeCd-=dt;
  if(e.dodgeT>0){e.dodgeT-=dt;if(e.dodgeT<=0)e.dodgeCd=rnd(1,1.8);} // 閃完要等一下才能再閃，不會一直閃個不停
  else if(!(e.dodgeCd>0)){
    const enemyTeam=e.kind==='hero'?'e':'p';
    for(const p of B.projs){if(p.team!==enemyTeam||p.target)continue;
      const dx=p.x-e.x;if(Math.abs(p.y-e.y)<15&&Math.sign(p.vx)===-Math.sign(dx)&&Math.abs(dx)<110){
        p.roll=p.roll||new Map();if(!p.roll.has(e))p.roll.set(e,Math.random()<P.dodge);
        if(p.roll.get(e)){e.dodgeT=.32;e.dodgeDir=e.y<(FY0+FY1)/2?1:-1;if(Math.random()<.5)e.dodgeDir*=-1;if(e.y+e.dodgeDir*30<FY0||e.y+e.dodgeDir*30>FY1)e.dodgeDir*=-1;break;}}}
    // 躲犀牛衝撞
    if(e.kind==='hero')B.bosses.forEach(b=>{if(!b.dead&&b.tele>0&&Math.abs(b.y-e.y)<18&&Math.random()<P.dodge*dt*6){e.dodgeT=.45;e.dodgeDir=e.y<(FY0+FY1)/2?1:-1;}});
  }
  if(e.dodgeT>0){tx=e.x;ty=e.y+e.dodgeDir*40;urgent=true;}
  // 被打退到牆邊時，快速回到自己的位置
  else if(e.mode!=='retreat'&&(home<0?e.x<X0+40:e.x>X1-40)&&Math.abs(t.x-e.x)>P.pref*.8){e.wp=null;urgent=true;}
  tx=clamp(tx,X0+8,X1-8);ty=clamp(ty,FY0,FY1);
  let mx=tx-e.x,my=ty-e.y;
  // 跟其他人保持距離（隊友推得比較開），衝鋒型可以貼近自己的目標
  B.ents.forEach(o=>{if(o===e||o.dead||(o===t&&P.style==='rush'))return;const ox=e.x-o.x,oy=e.y-o.y,d=Math.hypot(ox,oy*1.6),R=allies.includes(o)?48:26;if(d<R&&d>0){const k=(R-d)/R*45+10;mx+=ox/d*k;my+=oy/d*k;}});
  if(e.slowT>0)e.slowT-=dt;
  const len=Math.hypot(mx,my),sp=e.def.spd*(spdMul||1)*(urgent?1.8:1)*(P.style==='rush'?1.2:1)*(e.mode==='retreat'?1.15:1)*(e.slowT>0?.45:1);
  if(len>4){e.vx=mx/len*sp;e.vy=my/len*sp*.75;e.moving=true;}else{e.vx=e.vy=0;e.moving=false;}
  if(Math.abs(t.x-e.x)>4)e.face=t.x>=e.x?1:-1;
  return t;
}
// 英雄自動戰鬥：玩家只負責答題
// 巨石：拋物線飛過去，落地震動畫面、範圍傷害
function launchBoulder(e){
  let t=e.throwTgt;if(!t||t.dead){const ens=enemies();t=ens.length?ens.reduce((a,o)=>Math.abs(o.x-e.x)+Math.abs(o.y-e.y)<Math.abs(a.x-e.x)+Math.abs(a.y-e.y)?o:a):null;}
  if(!t)return;const s=scl(e),h0=IH(e.set.idle[0])*s*.95;
  B.projs.push({team:'p',kind:'boulder',x:e.x,y:e.y,sx:e.x,sy:e.y,tx:t.x+rnd(-6,6),ty:t.y+rnd(-4,4),z:h0,h0,t:0,dur:.75,life:3,r:16,dmg:e.def.beam.dmg*heroAtk()*1.15,hitSet:new Set(),spin:0,vx:t.x>=e.x?1:-1,vy:0});
  AUDIO.play('melee',.8);
}
function boulderLand(p){
  B.shake=Math.max(B.shake,11);B.flashA=.18;B.flashC='#ffe0b0';AUDIO.play('crash',.9);
  fx('explode',p.x,p.y-6,{scale:.9});fx('shock',p.x,p.y,{scale:1.3});fx('puff',p.x,p.y-8,{scale:1.6});ring(p.x,p.y,'#d8c8a8');ring(p.x,p.y,'#ffffff');
  for(let i=0;i<18;i++)B.parts.push({x:p.x+rnd(-10,10),y:p.y+rnd(-4,4),z:rnd(2,10),vx:rnd(-110,110),vy:rnd(-30,30),vz:rnd(60,150),life:.8,max:.8,col:pick(['#8a8c96','#b8bac4','#5a5c66','#c8b898']),sz:3,grav:320});
  enemies().forEach(o=>{const d=Math.hypot(o.x-p.x,(o.y-p.y)*1.6);if(d<50){hurt(o,p.dmg*(d<22?1:.7),p.x,240);o.vz=110;}});
}
function updateHero(e,dt){
  if(e.lockT>0){e.lockT-=dt;e.vx=e.vy=0;e.moving=false;return;}
  if(e.throwT>0){e.throwT-=dt;e.vx=e.vy=0;e.moving=false;if(e.throwT<=0)launchBoulder(e);return;}
  if(e.stunT>0){e.stunT-=dt;e.vx=e.vy=0;e.moving=false;return;}
  const t=brain(e,dt,enemies(),B.heroes,-1,1);if(!t)return;
  const s=scl(e),dx=Math.abs(t.x-e.x),dy=Math.abs(t.y-e.y);
  e.cd-=dt;e.mcd-=dt;
  if(dx<34*s&&dy<14&&e.mcd<=0){melee(e);e.mcd=.75;}
  else if(dy<12&&e.cd<=0){fire(e);e.cd=(HERO_CD[e.def.id]||2.6)*rnd(.9,1.1);}
}
// 答對：英雄發出追蹤魔王的必殺光球
function powerShot(k){
  const bs=bossesAlive(),team=heroesAlive();if(!bs.length||!team.length||B.phase!=='fight')return;
  shieldHitFx();witchMeteors(k);
  // 每位怪人都扣掉同樣比例；英雄輪流對每位怪人發射光球
  const shots=[],cnt=Math.max(bs.length,team.length);
  for(let j=0;j<cnt;j++)shots.push({e:team[j%team.length],t:bs[j%bs.length]});
  // 每答對一題，每個怪人扣 maxhp/need（答錯過再答對 k=.5 扣一半）；剩的血不夠扣就直接打倒
  bs.forEach(t=>{const cut=t.maxhp*k/B.need,kill=t.hp<=cut+Math.max(1,t.maxhp/B.need*.05),mine=shots.filter(o=>o.t===t);const per=(kill?t.hp:cut)/mine.length;mine.forEach((o,i)=>o.dmg=per+(kill&&i===mine.length-1?5:0));});
  shots.forEach((o,i)=>{const e=o.e,t=o.t,s=scl(e);e.stunT=0;e.face=t.x>=e.x?1:-1;e.atkT=e.atkDur=.32;e.atkKind='shoot';
    setTimeout(()=>{if(!B||t.dead)return;const src=e.dead?team.find(x=>!x.dead)||e:e;B.projs.push({team:'p',x:src.x+src.face*IW(src.set.idle[0])*s*.4,y:src.y,z:IH(src.set.idle[0])*s*.55,vx:src.face*200,vy:0,dmg:o.dmg,kind:'power',col:src.def.beam.col,life:3,r:10,target:t,hitSet:new Set(),spin:0,big:k>=1});const pp=B.projs[B.projs.length-1];pp.vfx=fx('power',pp.x,pp.y-pp.z,{follow:{get x(){return pp.x},get y(){return pp.y-pp.z},get dead(){return pp.life<=0}},dir:src.face,opts:{color:src.def.beam.col}});AUDIO.play('beam',.6);},i*110);
  });
}
// 豪鬼主任絕招「流星雨」：答對時流星砸全場。瞄準怪人的流星合計多扣 METEOR_BONUS 題的血，其他流星清小怪
function witchMeteors(k){
  const w=meteorHero();if(!w||B.phase!=='fight'||!bossesAlive().length)return;
  bubble(w,pick(METEOR_LINES));B.flashA=Math.max(B.flashA,.4);B.flashC='#5a20c0';AUDIO.play('robot_charge',.35);
  const add=(o)=>B.meteors.push(Object.assign({team:'p',big:false},o)),N=window.LOWFX?1:2;let i=0;
  bossesAlive().forEach(b=>{for(let j=0;j<N;j++)add({x:b.x,y:b.y,tgt:b,dmg:Math.ceil(b.maxhp*k*METEOR_BONUS/B.need/N),t:1.25+(i++)*.13});});
  for(let j=0;j<(window.LOWFX?2:5);j++){const m=enemies().filter(o=>o.kind==='minion')[j];add({x:m?m.x:rnd(150,450),y:m?m.y:rnd(FY0,FY1),tgt:m||null,dmg:0,t:1+j*.15});}
}
// 流星圖：每一隊只畫一次
const _mt={};
function meteorImg(team){if(_mt[team])return _mt[team];const q=team==='p'?1.9:1,dx=q>1?-52:28,r=11*q,ox=Math.max(0,-dx)+r,oy=84+r,c=document.createElement('canvas');c.width=Math.ceil((Math.abs(dx)+r*2)*2);c.height=Math.ceil((84+r*2)*2);const g=c.getContext('2d');g.scale(2,2);g.translate(ox,oy);
  const l=g.createLinearGradient(dx,-84,0,0);l.addColorStop(0,team==='p'?'rgba(150,80,255,0)':'rgba(255,120,40,0)');l.addColorStop(1,team==='p'?'rgba(200,130,255,.9)':'rgba(255,170,60,.85)');g.strokeStyle=l;g.lineWidth=9*q;g.lineCap='round';g.beginPath();g.moveTo(dx,-84);g.lineTo(0,0);g.stroke();
  [['rgba(255,120,40,.35)',10],['#ff8a2a',7],['#ffd27a',4.5],['#fff6d0',2.2]].forEach(([k,n],i)=>{g.fillStyle=k;g.beginPath();g.arc(i===3?-1:0,i===3?-1:0,n*q,0,7);g.fill();});c.ox=ox;c.oy=oy;return _mt[team]=c;}
// 每回合開場先備好（一次一張，不擋畫面）：支援角色的圖和頭像、被打時的白色閃光圖。第一次用到才解開圖片，慢的平板會頓一下
function warmUp(){try{const W0=warmUp.im||(warmUp.im={}),jobs=[];['robot','cat','bean','coach','editor','hint',...B.team.map(h=>h.spr),...B.enemyDefs.map(e=>e.spr)].forEach(k=>{if(W0[k])return;jobs.push(()=>{const im=W0[k]=new Image();im.src=portraitURL(k);if(im.decode)im.decode().catch(()=>{});});});
  const dr=warmUp.dr||(warmUp.dr=new Set());['robot','cat','bean','coach','editor','truck'].forEach(k=>SETS[k]&&Object.values(SETS[k]).flat().forEach(im=>{if(!im||!im.width||dr.has(im))return;dr.add(im);jobs.push(()=>{ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=.01;ctx.drawImage(im,0,0);ctx.restore();});}));
  const fl=S=>Object.values(S).flat().forEach(im=>{if(im&&im.width&&!dr.has(im)){dr.add(im);jobs.push(()=>flashOf(im));}});[...B.bosses.map(b=>b.set),SETS.minion].forEach(S=>S&&fl(S));B.heroes.forEach(h=>h.set&&h.set.hurt&&fl({a:h.set.hurt}));
  const go=()=>{const j=jobs.shift();if(!j)return;try{j();}catch(e){}setTimeout(go,16);};setTimeout(go,60);}catch(e){}}
// 這回合會有怪獸社長：開場時先把頭像、流星圖、紫色光邊準備好（一次一張），出場那一刻才不會頓
function presPrep(){try{const im=new Image();im.src=portraitURL('president');if(im.decode)im.decode().catch(()=>{});presPrep.im=im;const jobs=[()=>meteorImg('e')];if(!window.LOWFX){const seen=new Set();[...B.bosses.map(b=>b.set),SETS.minion].forEach(S=>S&&Object.values(S).flat().forEach(c=>{if(c&&c.width&&!seen.has(c)){seen.add(c);jobs.push(()=>tintOf(c,'#a040ff'));}}));}
  const go=()=>{const j=jobs.shift();if(!j)return;try{j();}catch(e){}setTimeout(go,16);};setTimeout(go,200);}catch(e){}}
function updateBoss(e,dt){
  const h=nearestHero(e),D=B.D,s=scl(e);if(!h){e.vx=e.vy=0;e.moving=false;return;}
  if(e.dash>0){e.dash-=dt;e.vx=e.face*290;e.vy=0;e.moving=true;e.atkT=.1;
    heroesAlive().forEach(x=>{if(!(e.dashHits||(e.dashHits=new Set())).has(x)&&Math.abs(x.y-e.y)<15&&Math.abs(x.x-e.x)<26*s){e.dashHits.add(x);hurt(x,15*enAtk(),e.x,240);}});
    if(e.x<X0+4||e.x>X1-4)e.dash=0;
    if(Math.random()<.5)B.parts.push({x:e.x-e.face*10,y:e.y,z:2,vx:-e.face*40,vy:0,vz:20,life:.3,max:.3,col:'#d8d8e0',sz:3,grav:0});
    return;}
  if(e.tele>0){e.tele-=dt;e.vx=e.vy=0;e.moving=false;if(e.tele<=0){e.dash=.6;e.dashHits=new Set();AUDIO.play('charge');}return;}
  const t=brain(e,dt,heroesAlive(),B.bosses,1,B.pres?1.25:1)||h;
  const dx=t.x-e.x,dy=t.y-e.y;
  e.cd-=dt;e.spc-=dt;
  if(e.def.ai==='dash'&&e.mode!=='retreat'&&e.spc<=0&&Math.abs(dy)<18&&Math.abs(dx)>50){e.spc=D.dashEvery;e.tele=.65;e.face=dx>=0?1:-1;say('rhino','裝甲犀牛','衝啊啊啊！！看我的犀牛衝撞！');return;}
  if(e.def.ai==='magic'&&e.spc<=0&&(Math.abs(dx)<60||e.mode==='retreat')){e.spc=6;poof(e.x,e.y);
    if(e.mode==='retreat'){e.x=X1-24;e.y=rnd(FY0+8,FY1-8);}else{e.x=clamp(t.x+(t.x<240?1:-1)*150,X0+20,X1-20);e.y=clamp(t.y+rnd(-20,20),FY0,FY1);}
    poof(e.x,e.y);bubble(e,'瞬間移動魔法！','boss');}
  if(e.cd<=0&&Math.abs(dy)<14&&e.hurtT<=0){
    if(Math.abs(dx)<36*s)melee(e);else if(Math.abs(dx)<320)fire(e);
    e.cd=D.cd*rnd(.8,1.2);}
}
function updateMinion(e,dt){
  const D=B.D;
  e.spc-=dt;if(e.spc<=0){e.spc=rnd(2.5,4);e.burst=.7;}
  if(e.burst>0)e.burst-=dt;
  const t=brain(e,dt,heroesAlive(),B.ents.filter(o=>o.kind==='minion'),1,(e.burst>0?1.9:1)*(B.pres?1.2:1));if(!t)return;
  const dx=t.x-e.x,dy=t.y-e.y;
  e.mcd-=dt;
  if(Math.abs(dx)<16*scl(e)&&Math.abs(dy)<10&&e.mcd<=0){e.mcd=1.1;e.atkT=.24;e.atkDur=.24;e.atkKind='melee';hurt(t,5*enAtk(),e.x,120);}
}

function update(dt){
  if(!B)return;
  if(B.hitstop>0){B.hitstop-=dt;B.shake=Math.max(0,B.shake-dt*20);for(const p of B.parts)if(p.type==='spark'||p.type==='flashball')p.life-=dt;return;}
  B.phaseT+=dt;
  if(B.phase==='intro'&&B.phaseT>1.2&&!B.fightShown){B.fightShown=true;banner('FIGHT!','',700);stageShake('L');}
  if(B.phase==='intro'&&B.phaseT>1.9){B.phase='fight';B.fightShown=false;}
  if(B.phase==='fight'&&!B.duel){B.clashT=(B.clashT==null?3.5:B.clashT)-dt;if(B.clashT<=0&&!B.ents.some(e=>e.clash&&!e.dead)){if(!startClash())B.clashT=1.5;else B.clashT=99;}}
  chatterTick(dt);
  if(B.q&&B.q.lock>0)B.q.lock-=dt;
  if(B.phase==='fight'&&B.q&&!B.q.answered&&B.D.qTime){B.q.tLeft-=dt;const qi=document.querySelector('#qbar i');if(qi){qi.style.transform='scaleX('+Math.max(0,B.q.tLeft/B.D.qTime).toFixed(3)+')';setS(qi,'background-color',B.q.tLeft<2?'#ff4d7a':'#ffd23f');}
    if(B.q.tLeft<=0){B.q.answered=true;B.combo=0;B.stats.bad++;AUDIO.play('wrong');quizFx(false);coachSay('worried','來不及了…下一題要快一點！',1800);heroesAlive().forEach(h=>h.stunT=.6);bubble(B.hero,'來不及了！下一題快一點！');const qq=B.q;setTimeout(()=>{if(B&&B.q===qq)nextQ();},400);}}
  for(const k in B.supCd)B.supCd[k]=Math.max(0,B.supCd[k]-dt);
  const fight=B.phase==='fight';
  if(fight){
    B.time-=dt;if(B.time<=0){B.time=0;const a=B.heroes.reduce((s,h)=>s+Math.max(0,h.hp),0)/B.heroes.reduce((s,h)=>s+h.maxhp,0),b=B.boss.hp/B.boss.maxhp;roundEnd(!bossesAlive().length,'time');}
    if(B.atkBuff>0)B.atkBuff-=dt;
    // 小兵
    B.minT-=dt*(B.pres?1.6:1);
    if(B.minT<=0&&!B.duel){B.minT=B.D.minEvery*rnd(.8,1.2);
      if(B.ents.filter(e=>e.kind==='minion'&&!e.dead).length<B.D.minMax){
        const m=newEnt('minion',{hp:30,melee:5,spd:B.D.minSpd},'minion',X1+10,rnd(FY0+4,FY1),-1,.95);m.spc=rnd(.5,2);m.spc=rnd(.5,2);
        B.ents.push(m);AUDIO.play('minion',.5);if(Math.random()<.5)bubble(m,lineFor(m,'enter'),'enemy');}}
    // 怪獸社長
    if(B.meteors&&B.meteors.length){for(const m of B.meteors){m.t-=dt;if(m.tgt&&!m.tgt.dead){m.x=m.tgt.x;m.y=m.tgt.y;}
        if(!m.spawned&&m.t<=.75){m.spawned=true;if(m.big)fx('meteor',m.x,m.y-20,{scale:.55});}
        if(!m.hit&&m.t<=0){m.hit=true;{const mine=m.team==='p',np=window.LOWFX?3:mine?6:5;if(!mine)ring(m.x,m.y,'#ff8a3a');ring(m.x,m.y,'#fff0c0');B.flashA=Math.max(B.flashA,.08);B.flashC='#ff8a3a';for(let i=0;i<np;i++)B.parts.push({x:m.x,y:m.y,z:4,vx:rnd(-70,70),vy:rnd(-15,15),vz:rnd(40,110),life:.5,max:.5,col:pick(['#ffb03a','#ff5a1a','#5a4a5a']),sz:3,grav:260});}B.shake=Math.max(B.shake,6);if(!(B.meteorSnd>performance.now()-260)){B.meteorSnd=performance.now();AUDIO.play('crash',.35);}
          if(m.team==='p'){const hs0=B.hitstop||0; /* 流星很多顆：落地不要停頓，不然看起來像卡頓 */if(m.tgt&&m.tgt.kind==='boss'&&!m.tgt.dead)hurt(m.tgt,m.dmg,m.x-1,60,'sup');enemies().forEach(o=>{if(o.kind==='minion'&&Math.hypot(o.x-m.x,(o.y-m.y)*1.6)<34)hurt(o,30,m.x,150);});B.hitstop=hs0;if(B.phase!=='fight')break;continue;}
          {const hs0=B.hitstop||0;heroesAlive().forEach(h=>{if(Math.hypot(h.x-m.x,(h.y-m.y)*1.6)<34)hurt(h,11*enAtk(),m.x,150);});B.hitstop=hs0;/* 連續落地不要每顆都停頓，會像卡頓 */if(B.phase!=='fight')break;}}}
      B.meteors=B.meteors.filter(m=>!m.hit);}    if(B.pres){const p=B.pres;p.t-=dt;
      // 絕招：怪獸流星雨（全畫面）
      if(!p.cast&&p.t<5){p.cast=true;p.anim=0;say('president','怪獸社長','絕招！怪獸流星雨——！');B.flashA=.6;B.flashC='#2a0040';AUDIO.play('president');B.shake=6;
        B.meteors=B.meteors.filter(m=>m.team==='p');const hs=heroesAlive();for(let i=0;i<(window.LOWFX?5:8);i++){const h=i%2===0&&hs.length?pick(hs):null;B.meteors.push({x:h?clamp(h.x+rnd(-34,34),X0,X1):rnd(30,450),y:h?clamp(h.y+rnd(-14,14),FY0,FY1):rnd(FY0,FY1),t:.9+i*.2,big:false});}}
      if(p.t<=0&&!p.leaving){p.leaving=true;p.t=99;bubble(p,'今天就到這裡…撤退！','boss');setTimeout(()=>{if(B&&B.pres===p)B.pres=null;},600);}}
    else if(!B.duel){B.presT-=dt;if(B.presT<=0){B.presT=1e9;{
      const px=rnd(300,440),py=FY0+36;ring(px,py,'#a040ff');ring(px,py,'#ffffff');for(let i=0;i<(window.LOWFX?4:10);i++)B.parts.push({x:px+rnd(-16,16),y:py,z:rnd(0,20),vx:0,vy:0,vz:rnd(60,150),life:.6,max:.6,col:i%2?'#a040ff':'#e0b0ff',sz:2,grav:-40,type:'streak'});
      B.pres={kind:'pres',set:SETS.president,x:px,y:py,z:0,face:-1,t:8,anim:0,base:1.05,size:1,alpha:0};
      AUDIO.play('president');say('president','怪獸社長',pick(PRES_LINES));B.flashA=.5;B.flashC='#6a20a0';}}}
  }
  // 實體
  if(B.freeze){if(window.VFX)VFX.update(dt*.15);return;}
  for(const e of B.ents){if(e.dead)continue;
    e.anim+=dt;e.flash-=dt;e.winT-=dt;if(e.squash>0)e.squash-=dt;e.hurtT-=dt;e.atkT-=dt;e.inv-=dt;
    if(fight&&e.clash){if(e.clash.a.dead||e.clash.b.dead){const C=e.clash;C.a.clash=null;C.b.clash=null;B.clashT=rnd(5,8);}else clashStep(e,dt);}
    else if(fight&&e.hurtT<=0){if(e.kind==='hero')updateHero(e,dt);else if(e.kind==='boss')updateBoss(e,dt);else updateMinion(e,dt);}
    else if(!fight){e.vx=e.vy=0;e.moving=false;}
    else{e.vx=e.vy=0;}
    e.x+=(e.vx+e.kb)*dt;e.y+=e.vy*dt;e.kb*=Math.pow(.02,dt);if(Math.abs(e.kb)<2)e.kb=0;
    if(e.z>0||e.vz){e.vz-=420*dt;e.z+=e.vz*dt;if(e.z<=0){e.z=0;e.vz=0;}}
    if(e.kind!=='minion'||(e.x>X0&&e.x<X1))e.x=clamp(e.x,X0,X1);
    e.y=clamp(e.y,Math.max(FY0,40+IH(e.set.idle[0])*scl(e)),FY1);
    const ts=(e.kind!=='hero'&&B.pres)?1.35:1;e.size+=(ts-e.size)*Math.min(1,dt*4);
  }
  if(B.pres){B.pres.anim+=dt;B.pres.alpha=B.pres.leaving?Math.max(0,B.pres.alpha-dt*2):Math.min(1,B.pres.alpha+dt*2);}
  B.ents=B.ents.filter(e=>!e.dead||e.kind!=='minion');
  // 子彈
  for(const p of B.projs){
    p.life-=dt;p.spin+=dt;
    if(p.target){const t=p.target;if(t.dead||!fight){p.life=0;continue;}const tz=IH(t.set.idle[0])*scl(t)*.5,dx=t.x-p.x,dy=t.y-p.y,dz=tz-p.z,d=Math.hypot(dx,dy,dz)||1,v=Math.min(420,200+p.spin*400);
      p.x+=dx/d*v*dt;p.y+=dy/d*v*dt;p.z+=dz/d*v*dt;p.vx=dx;
      if(p.kind==='power'){(p.trail||(p.trail=[])).push([p.x,p.y-p.z]);if(p.trail.length>16)p.trail.shift();}
      if(Math.random()<.8)B.parts.push({x:p.x,y:p.y,z:p.z,vx:rnd(-20,20),vy:0,vz:rnd(-20,20),life:.3,max:.3,col:p.col,sz:3,grav:0});
      if(d<12){fx('hitStar',t.x,ezTop(t));fx('burst',t.x,ezTop(t),{opts:{color:p.col}});if(!(B.volleyHitAt>performance.now()-900))fx('explode',t.x,ezTop(t),{scale:p.big?1:.7});if(p.vfx&&window.VFX)VFX.hit(p.vfx);hurt(t,p.dmg,p.x,200,'power');if(!t.dead){t.hurtT=Math.max(t.hurtT,1.1);t.dash=0;t.tele=0;t.vz=Math.max(t.vz||0,p.big?90:50);}ring(t.x,t.y,p.col);ring(t.x,t.y,'#ffffff');fzHit(t,p);
        (B.marks||(B.marks=[])).push({x:t.x,y:t.y,h:IH(t.set.idle[0])*scl(t),col:p.col,age:0,max:p.big?1.6:1.1,big:p.big,trail:p.trail||null});
        for(let k=0;k<(window.LOWFX?3:6);k++)B.parts.push({x:t.x+rnd(-14,14),y:t.y+rnd(-4,4),z:rnd(4,30),vx:rnd(-10,10),vy:0,vz:rnd(15,40),life:1.3,max:1.3,col:pick(['#fff','#ffe04a',p.col]),sz:2,grav:-10});
        for(let k=0;k<(window.LOWFX?4:8);k++){const a=rnd(0,Math.PI*2);B.parts.push({x:t.x,y:t.y,z:IH(t.set.idle[0])*scl(t)*.5,vx:Math.cos(a)*rnd(90,240),vy:rnd(-20,20),vz:Math.sin(a)*rnd(60,200),life:.45,max:.45,col:pick(['#fff','#ffe04a',p.col]),sz:2,grav:260,type:'streak'});}
        B.shake=Math.max(B.shake,p.big?12:6);B.hitstop=Math.max(B.hitstop||0,p.big?.12:.06);B.flashA=p.big?.35:.15;B.flashC=p.col;p.life=0;
        // 每一波必殺只在第一下命中時跳一次大字＋畫面震動，避免太亂
        if(!(B.volleyHitAt>performance.now()-900)){B.volleyHitAt=performance.now();clashFx({mx:t.x,my:t.y},p.big?'必殺！':'命中！');stageShake(p.big?'L':'M');AUDIO.play('crash',.8);}}
      continue;}
    if(p.kind==='boulder'){p.t+=dt;const k=Math.min(1,p.t/p.dur);p.x=p.sx+(p.tx-p.sx)*k;p.y=p.sy+(p.ty-p.sy)*k;p.z=p.h0*(1-k)+Math.sin(k*Math.PI)*70;
      if(k>=1){p.z=0;p.life=0;if(fight)boulderLand(p);}continue;}
    if(p.kind==='egg2'){p.t+=dt;if(p.tgt&&!p.tgt.dead){p.tx=p.tgt.x;p.ty=p.tgt.y;}const k=Math.min(1,p.t/p.dur);p.x=p.sx+(p.tx-p.sx)*k;p.y=p.sy+(p.ty-p.sy)*k;p.z=p.h0*(1-k)+Math.sin(k*Math.PI)*70+12*k;
      if(k>=1){p.life=0;if(!fight)continue;const t=p.tgt;eggBoom();fx('burst',p.x,p.y-12,{scale:.7,opts:{color:pick(['#ff9ac0','#9ad8ff','#fff08a','#a8f0a8'])}});ring(p.x,p.y,'#ffd0e8');
        for(let i=0;i<10;i++)B.parts.push({x:p.x,y:p.y,z:12,vx:rnd(-80,80),vy:rnd(-10,10),vz:rnd(20,80),life:.5,max:.5,col:pick(['#ff9ac0','#9ad8ff','#fff08a','#a8f0a8']),sz:2,grav:180});
        if(t&&!t.dead){hurt(t,p.dmg,p.x,90);p.done.add(t);}
        enemies().forEach(o=>{if(o!==t&&Math.hypot(o.x-p.x,(o.y-p.y)*1.6)<26)hurt(o,p.dmg*.5,p.x,60);});
        if(p.left>1){const nx=enemies().filter(o=>!p.done.has(o)&&Math.hypot(o.x-p.x,o.y-p.y)<170).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];if(nx)eggTo(p.x,p.y,12,nx,p.dmg*.85,p.left-1,p.done);}}
      continue;}
    if(p.kind==='boomer'){p.out+=dt;const o=p.owner;
      if(p.out>1&&!p.back){p.back=true;p.hitSet=new Set();}
      if(p.back&&o&&!o.dead){const dx=o.x-p.x,dy=o.y-p.y,d=Math.hypot(dx,dy)||1;p.vx=dx/d*220;p.vy=dy/d*220;if(d<14){p.life=0;continue;}}
      else if(!p.back&&p.out>.7)p.vx*=Math.pow(.2,dt);}
    if(p.seek){const t=p.seek;if(t.dead){const ens=enemies();p.seek=ens.length?pick(ens):null;}else{const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy)||1;p.vx+=(dx/d*170-p.vx)*Math.min(1,dt*4);p.vy+=(dy/d*170-p.vy)*Math.min(1,dt*4);}}
    if(p.home){const th=nearestHero(p);if(th){const dy=th.y-p.y;p.vy=clamp(dy*1.2,-40,40);}}
    p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.y<FY0-4||p.y>FY1+6||p.x<-30||p.x>W+30)p.life=0;
    if(!fight)continue;
    const targets=p.team==='p'?enemies():heroesAlive();
    for(const t of targets){if(p.hitSet.has(t))continue;
      const s=scl(t);
      if(Math.abs(t.y-p.y)<12&&Math.abs(t.x-p.x)<9*s+p.r){
        p.hitSet.add(t);hurt(t,p.dmg,p.x,p.kind==='rock'?120:60);if(p.slow&&!t.dead){t.slowT=2;fx('heal',t.x,ezTop(t),{scale:.5});}if(p.kind==='plasma'){fx('burst',t.x,ezTop(t),{scale:.5,opts:{color:'#4aa8ff'}});if(p.vfx&&window.VFX)VFX.hit(p.vfx);}
        if(p.splash){ring(p.x,p.y,'#ffd0e8');enemies().forEach(o=>{if(o!==t&&Math.abs(o.x-p.x)<34&&Math.abs(o.y-p.y)<20)hurt(o,p.dmg*.6,p.x,80);});for(let i=0;i<8;i++)B.parts.push({x:p.x,y:p.y,z:p.z,vx:rnd(-70,70),vy:0,vz:rnd(0,60),life:.4,max:.4,col:pick(['#ff9ac0','#9ad8ff','#fff08a','#a8f0a8']),sz:2,grav:150});}
        if(!p.pierce){p.life=0;break;}
      }}
  }
  B.projs=B.projs.filter(p=>p.life>0);
  if(B.callouts){B.callouts.forEach(c=>c.t+=dt);B.callouts=B.callouts.filter(c=>c.t<1.2&&!c.e.dead);}
  for(const l of B.lasers){if(l.delay>0){l.delay-=dt;continue;}l.life-=dt;}B.lasers=B.lasers.filter(l=>l.life>0);
  for(const p of B.parts){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=(p.grav||0)*dt;if(p.z<0&&p.type!=='ring'){p.z=0;p.vz*=-.3;p.vx*=.7;}}
  B.parts=B.parts.filter(p=>p.life>0);{const cap=window.LOWFX?90:200;if(B.parts.length>cap)B.parts.splice(0,B.parts.length-cap);} // 粒子上限，避免手機卡頓
  for(const n of B.nums){n.life-=dt;n.age=(n.age||0)+dt;n.y-=(n.age<.15?4:22)*dt;if(n.vx){n.x+=n.vx*dt;n.vx*=.9;}}B.nums=B.nums.filter(n=>n.life>0);
  updateSums(dt);
  if(window.VFX)VFX.update(dt);
  if(B.shieldFx>0)B.shieldFx-=dt;
  B.shake=Math.max(0,B.shake-dt*30);B.flashA=Math.max(0,B.flashA-dt*2.5);
}

// ---------- 繪製 ----------
const snow=[...Array(70)].map(()=>({x:Math.random()*W,y:Math.random()*H,s:rnd(8,22),w:rnd(0,6)}));
function frameOf(e){
  if(e.atkT>0)return 4;
  if(e.moving)return (Math.floor(e.anim/.14)%2)?3:2;
  return (Math.floor(e.anim/.5)%2);
}
function drawSprite(img,x,y,z,s,face,opt){
  let w=IW(img)*s,h=IH(img)*s;if(opt&&opt.sq>0){const k=opt.sq/.2;w*=1+.28*k;h*=1-.2*k;x+=(opt.sqDir||0)*3*k;}
  ctx.save();if(opt&&opt.alpha!=null)ctx.globalAlpha=opt.alpha;
  ctx.translate(Math.round(x),Math.round(y-z));if(face<0)ctx.scale(-1,1);
  if(opt&&opt.aura){ctx.globalAlpha*=.55;ctx.drawImage(tintOf(img,opt.aura),Math.round(-w/2-2),Math.round(-h-2),Math.round(w+4),Math.round(h+3));ctx.globalAlpha=opt.alpha!=null?opt.alpha:1;}
  ctx.drawImage(opt&&opt.flash?flashOf(img):img,Math.round(-w/2),Math.round(-h),Math.round(w),Math.round(h));
  ctx.restore();
}
function shadow(x,y,rx){ctx.fillStyle='rgba(20,20,60,.28)';ctx.beginPath();ctx.ellipse(Math.round(x),Math.round(y),rx,Math.max(2,rx*.28),0,0,7);ctx.fill();}
function pxHeart(x,y,c,s){s=s||1;const m=['01010','11111','11111','01110','00100'];ctx.fillStyle=c;for(let j=0;j<5;j++)for(let i=0;i<5;i++)if(m[j][i]==='1')ctx.fillRect(Math.round(x+(i-2)*s),Math.round(y+(j-2)*s),s,s);}
function pxStar(x,y,c){ctx.fillStyle=c;ctx.fillRect(x-1,y-4,3,9);ctx.fillRect(x-4,y-1,9,3);ctx.fillRect(x-2,y-2,5,5);ctx.fillStyle='#fff';ctx.fillRect(x,y-1,1,1);}

function drawProj(p){
  if(p.big2&&!p.scaled){p.scaled=true;const k=p.big2,x=p.x,y=p.y-p.z;ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.translate(-x,-y);if(p.trail){ctx.globalAlpha=.6;ctx.fillStyle=p.col;ctx.fillRect(x-(p.vx>0?18:-4),y-1,14,2);ctx.globalAlpha=1;}drawProj(p);ctx.restore();p.scaled=false;return;}
  if(p.vfx&&(p.kind==='power'||p.kind==='plasma'))return;
  if(p.kind==='boomer'){const x=p.x,y=p.y-p.z;ctx.save();ctx.translate(x,y);ctx.rotate(p.spin*18);ctx.imageSmoothingEnabled=true;ctx.fillStyle='#5a2a08';ctx.beginPath();ctx.arc(0,0,10,0,7);ctx.fill();ctx.fillStyle='#d07a28';ctx.beginPath();ctx.arc(0,0,8.5,0,7);ctx.fill();ctx.fillStyle='#f6b440';ctx.beginPath();ctx.arc(0,0,6,0,7);ctx.fill();ctx.fillStyle='#b86a1c';ctx.fillRect(-3,-1,6,2);ctx.fillRect(-1,-3,2,6);ctx.restore();ctx.imageSmoothingEnabled=false;ctx.fillStyle='rgba(246,180,64,.35)';ctx.beginPath();ctx.arc(x-(p.vx>0?8:-8),y,6,0,7);ctx.fill();return;}
  if(p.kind==='egg2'){shadow(p.x,p.y,4);}
  if(p.kind==='boulder'){const R=p.r,x=p.x,y=p.y-p.z,sh=1-Math.min(.6,p.z/160);
    ctx.fillStyle='rgba(20,20,50,.35)';ctx.beginPath();ctx.ellipse(p.x,p.y,R*sh,R*.38*sh,0,0,7);ctx.fill();
    ctx.save();ctx.translate(x,y);ctx.rotate(p.spin*7*(p.vx||1));ctx.imageSmoothingEnabled=true;
    const g=ctx.createRadialGradient(-R*.35,-R*.4,R*.15,0,0,R);g.addColorStop(0,'#d8dae2');g.addColorStop(.45,'#8a8c96');g.addColorStop(1,'#3a3c46');
    ctx.fillStyle='#14141c';ctx.beginPath();for(let i=0;i<9;i++){const a=i/9*Math.PI*2,rr=(R+1.5)*(.86+.14*Math.sin(i*2.7));ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}ctx.fill();
    ctx.fillStyle=g;ctx.beginPath();for(let i=0;i<9;i++){const a=i/9*Math.PI*2,rr=R*(.86+.14*Math.sin(i*2.7));ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}ctx.fill();
    ctx.strokeStyle='rgba(30,30,40,.55)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-R*.4,-R*.1);ctx.lineTo(R*.05,R*.15);ctx.lineTo(R*.35,-R*.25);ctx.moveTo(-R*.1,R*.45);ctx.lineTo(R*.2,R*.2);ctx.stroke();
    ctx.fillStyle='rgba(120,170,90,.8)';ctx.beginPath();ctx.ellipse(-R*.2,-R*.62,R*.32,R*.14,-.3,0,7);ctx.fill(); // 山頂的小草
    ctx.restore();ctx.imageSmoothingEnabled=false;return;}
  const x=Math.round(p.x),y=Math.round(p.y-p.z);
  shadow(p.x,p.y,4);
  switch(p.kind){
    case 'heart':pxHeart(x,y,'#000',2);pxHeart(x,y,'#ff5a8a',1.6);pxHeart(x-1,y-1,'#ffc0d8',1);break;
    case 'disc':{ctx.fillStyle='#a85418';ctx.beginPath();ctx.ellipse(x,y,7,7*Math.abs(Math.cos(p.spin*14))+1,0,0,7);ctx.fill();ctx.fillStyle='#f6b440';ctx.beginPath();ctx.ellipse(x,y,5,5*Math.abs(Math.cos(p.spin*14))+.5,0,0,7);ctx.fill();break;}
    case 'needle':ctx.fillStyle='#000';ctx.fillRect(x-7,y-2,15,4);ctx.fillStyle='#d8dce8';ctx.fillRect(x-6,y-1,10,2);ctx.fillStyle='#2a8ae0';ctx.fillRect(x-6,y-1,3,2);ctx.fillStyle='#9ae6e6';ctx.fillRect(x+(p.vx>0?4:-7),y-1,3,1);break;
    case 'rock':ctx.fillStyle='#1a1a20';ctx.fillRect(x-6,y-5,12,10);ctx.fillStyle='#8a8c96';ctx.fillRect(x-5,y-4,10,8);ctx.fillStyle='#b8bac4';ctx.fillRect(x-4,y-3,4,3);ctx.fillStyle='#5a5c66';ctx.fillRect(x+1,y+1,3,2);break;
    case 'plasma':ctx.fillStyle='#1a4a9a';ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill();ctx.fillStyle='#7fd0ff';ctx.beginPath();ctx.arc(x,y,3.5,0,7);ctx.fill();break;
    case 'egg2':case 'egg':ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(x,y,5,6,p.spin*8,0,7);ctx.fill();ctx.fillStyle='#ffe0ee';ctx.beginPath();ctx.ellipse(x,y,4,5,p.spin*8,0,7);ctx.fill();ctx.fillStyle='#8ad0ff';ctx.fillRect(x-4,y-1,8,2);ctx.fillStyle='#ffe04a';ctx.fillRect(x-2,y+2,4,1);break;
    case 'spore':ctx.fillStyle='#000';ctx.fillRect(x-5,y-5,10,10);ctx.fillStyle='#8a3ab8';ctx.fillRect(x-4,y-4,8,8);ctx.fillStyle='#c080f0';ctx.fillRect(x-2,y-3,3,3);ctx.fillStyle='#6e8a2a';ctx.fillRect(x-6,y-1,2,2);ctx.fillRect(x+4,y-1,2,2);ctx.fillRect(x-1,y-6,2,2);ctx.fillRect(x-1,y+4,2,2);break;
    case 'horn':ctx.fillStyle='#000';ctx.beginPath();const d=p.vx>0?1:-1;ctx.moveTo(x+9*d,y);ctx.lineTo(x-6*d,y-5);ctx.lineTo(x-6*d,y+5);ctx.fill();ctx.fillStyle='#e8dcc0';ctx.beginPath();ctx.moveTo(x+7*d,y);ctx.lineTo(x-5*d,y-3);ctx.lineTo(x-5*d,y+3);ctx.fill();break;
    case 'tornado':for(let i=0;i<6;i++){const w=4+i*2.2,o=Math.sin(p.spin*14+i)*3;ctx.fillStyle=i%2?'#9ea2ae':'#d0d4dc';ctx.fillRect(Math.round(x-w/2+o),y+6-i*4,Math.round(w),3);}ctx.fillStyle='#5a6888';ctx.fillRect(x-1+Math.round(Math.sin(p.spin*14)*3),y-14,3,2);break;
    case 'spray':for(let i=0;i<9;i++){const o=(i*37+Math.floor(p.spin*30))%7;ctx.fillStyle=i%3?'#bff7c2':'#5ad06a';ctx.fillRect(x-(p.vx>0?i*1.6:-i*1.6)-1,y-4+o-((i*5)%3),3,3);}ctx.fillStyle='#ffffff';ctx.fillRect(x-1,y-1,2,2);break;
    case 'water':{const d=p.vx>0?1:-1;ctx.fillStyle='#1a4a8a';ctx.beginPath();ctx.ellipse(x,y,8,5,0,0,7);ctx.fill();ctx.fillStyle='#6ac8ff';ctx.beginPath();ctx.ellipse(x,y,7,4,0,0,7);ctx.fill();ctx.fillStyle='#d8f4ff';ctx.fillRect(x+d*2,y-2,3,2);for(let i=1;i<4;i++){ctx.fillStyle='#9ad8ff';ctx.fillRect(x-d*(6+i*4),y-1+((i+Math.floor(p.spin*20))%3)-1,2,2);}break;}
    case 'power':{const r=(p.big?9:6)+Math.sin(p.spin*30)*1.5;ctx.globalAlpha=.45;ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(x,y,r+5,0,7);ctx.fill();ctx.globalAlpha=1;ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(x,y,r*.5,0,7);ctx.fill();break;}
    case 'star':pxStar(x,y,'#000');pxStar(x,y,'#ffe04a');ctx.fillStyle='rgba(255,240,120,.5)';ctx.fillRect(x-(p.vx>0?14:-4),y,10,1);break;
  }
}
function drawLaser(l){
  const a=l.life/l.max,x0=Math.min(l.x0,l.x1),x1=Math.max(l.x0,l.x1),y=Math.round(l.y-l.z);
  if(l.eyes&&l.owner){const o=l.owner,im=(o.set.shoot&&o.set.shoot[0])||o.set.idle[0],sc=scl(o),w=IW(im)*sc,h=IH(im)*sc,ey=o.y-(o.z||0)-h*.715;
    const eyesX=[.03,.16].map(f=>o.x+o.face*w*f);
    ctx.imageSmoothingEnabled=true;ctx.globalAlpha=Math.min(1,a*1.6);
    if(l.glow){eyesX.forEach(ex=>{const r=2.5+4*(1-a);ctx.fillStyle='rgba(255,60,90,.55)';ctx.beginPath();ctx.arc(ex,ey,r+3,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ex,ey,r*.6,0,7);ctx.fill();});ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;return;}
    if(l.delay>0){ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;return;}
    const L=(l.len||260)*(.35+.65*Math.min(1,(l.max-l.life)/.12)); // 光束從眼睛快速延伸出去
    eyesX.forEach((ex,i)=>{const yy=ey+(i?.6:-.6),x2=ex+o.face*L,xa=Math.min(ex,x2),xb=Math.max(ex,x2),wd=2.2+2.6*a;
      ctx.fillStyle='rgba(255,40,80,.33)';ctx.fillRect(xa,yy-wd*1.8,xb-xa,wd*3.6);ctx.fillStyle=l.col;ctx.fillRect(xa,yy-wd/2,xb-xa,wd);ctx.fillStyle='#fff';ctx.fillRect(xa,yy-.5,xb-xa,1);
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ex,yy,2.4,0,7);ctx.fill();ctx.fillStyle='rgba(255,90,120,.6)';ctx.beginPath();ctx.arc(ex,yy,4.5,0,7);ctx.fill();});
    ctx.fillStyle='rgba(255,220,230,.8)';ctx.beginPath();ctx.arc(eyesX[1]+o.face*L,ey,5+3*a,0,7);ctx.fill();
    ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;return;}
  if(l.eyes){ctx.imageSmoothingEnabled=true;ctx.globalAlpha=Math.min(1,a*1.6);
    if(l.glow){[-2,2].forEach(o=>{const r=3+5*(1-a);ctx.fillStyle='rgba(255,60,90,.5)';ctx.beginPath();ctx.arc(l.x0,y+o,r+3,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(l.x0,y+o,r*.6,0,7);ctx.fill();});ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;return;}
    if(l.delay>0){ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;return;}
    [-2.5,2.5].forEach(o=>{const yy=y+o,w=2.6+3*a;ctx.fillStyle='rgba(255,40,80,.35)';ctx.fillRect(x0,yy-w*1.8,x1-x0,w*3.6);ctx.fillStyle=l.col;ctx.fillRect(x0,yy-w/2,x1-x0,w);ctx.fillStyle='#fff';ctx.fillRect(x0,yy-.5,x1-x0,1);
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(l.x0,yy,2.6,0,7);ctx.fill();});
    ctx.fillStyle='rgba(255,220,230,.8)';ctx.beginPath();ctx.arc(l.x1,y,5+3*a,0,7);ctx.fill();
    ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;return;}
  ctx.globalAlpha=a;ctx.fillStyle=l.col;ctx.fillRect(x0,y-4,x1-x0,8);ctx.fillStyle=l.col2;ctx.fillRect(x0,y-1,x1-x0,3);
  ctx.fillStyle='#fff';ctx.fillRect(l.x0-4,y-5,8,10);
  if(l.heart)for(let x=x0+8;x<x1;x+=18)pxHeart(x,y-7,'#ff9ab8',1);
  ctx.globalAlpha=1;ctx.fillStyle='rgba(255,255,255,.6)';ctx.fillRect(l.x1-5,y-6,10,12);
}
function drawPart(p){
  const a=Math.max(0,p.life/p.max),x=Math.round(p.x),y=Math.round(p.y-p.z);
  if(p.type==='spark'){const k=1-a,R=(8+10*p.w)*(.4+k),n=8;ctx.save();ctx.translate(x,y);ctx.strokeStyle=p.col;ctx.lineCap='round';ctx.globalAlpha=Math.min(1,a*1.6);
    for(let i=0;i<n;i++){const ang=i/n*Math.PI*2+(i%2?.2:0),r0=R*.35,r1=R*(i%2?.75:1.15);ctx.lineWidth=(i%2?1.5:2.6)*(1-k*.5);ctx.beginPath();ctx.moveTo(Math.cos(ang)*r0,Math.sin(ang)*r0*.8);ctx.lineTo(Math.cos(ang)*r1,Math.sin(ang)*r1*.8);ctx.stroke();}
    ctx.restore();ctx.globalAlpha=1;return;}
  if(p.type==='flashball'){ctx.globalAlpha=a;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,4+5*p.w*(1-a*.3),0,7);ctx.fill();ctx.globalAlpha=1;return;}
  if(p.type==='streak'){ctx.globalAlpha=Math.min(1,a*1.4);ctx.strokeStyle=p.col;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-p.vx*.035,y+p.vz*.035);ctx.stroke();ctx.globalAlpha=1;return;}
  if(p.type==='heart'){ctx.globalAlpha=a;pxHeart(x,y,p.col,1);ctx.globalAlpha=1;return;}
  if(p.type==='ring'){const r=(1-a)*60+6;ctx.globalAlpha=a;ctx.strokeStyle=p.col;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y,r,r*.35,0,0,7);ctx.stroke();ctx.globalAlpha=1;return;}
  if(p.type==='slash'){ctx.globalAlpha=a*1.4>1?1:a*1.4;ctx.strokeStyle=p.col;ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,12,p.face>0?-1.2:Math.PI-0.6,p.face>0?0.6:Math.PI+1.2);ctx.stroke();ctx.globalAlpha=1;return;}
  ctx.globalAlpha=Math.min(1,a*1.5);ctx.fillStyle=p.col;const s=p.sz||2;ctx.fillRect(x-(s>>1),y-(s>>1),s,s);ctx.globalAlpha=1;
}
const SUM_SCALE={bean:1.25,cat:1.35,coach:1.3,robot:1.3,truck:1.35,editor:1.3};
function drawSum(m){
  if(m.type==='bean'){const S=SETS.bean,s=ds(m.y)*SUM_SCALE.bean;shadow(m.x,m.y,10);
    const img=m.t<.8?frameAt(S,'walk',m.t,14):frameAt(S,'cheer',m.t);
    drawSprite(img,m.x,m.y,m.z||0,s,1,{alpha:m.t>1.8?Math.max(0,1-(m.t-1.8)/.4):1});}
  if(m.type==='cat'){const S=SETS.cat,s=SUM_SCALE.cat*ds(m.y);shadow(m.x,m.y,30);ctx.strokeStyle='rgba(255,210,63,.8)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(m.x,m.y,30,11,0,0,7);ctx.stroke();
    const img=m.t<.35?frameAt(S,'meow',0):m.t<.6?frameAt(S,'crouch',0):m.t<1.15?frameAt(S,'leap',0):m.t<1.7?frameAt(S,'swipe',0):frameAt(S,'meow',0);
    drawSprite(img,m.x,m.y,m.z,s,m.face||1,{alpha:m.alpha==null?0:m.alpha});}
  if(m.type==='editor'){const S=SETS.editor,s=ds(m.y)*SUM_SCALE.editor;shadow(m.x,m.y,10);const img=m.phase==='run'?frameAt(S,'walk',m.t,13):frameAt(S,'sad',m.t,2);drawSprite(img,m.x,m.y,0,s,1);
    if(m.phase!=='run'){const top=m.y-IH(S.idle[0])*s;ctx.fillStyle='#9ad8ff';for(let i=0;i<2;i++){const k=(m.t*2+i*.5)%1;ctx.fillRect(Math.round(m.x+6+i*4),Math.round(top+14+k*10),2,3);}}}
  if(m.type==='truck'){
    if(m.x>-30){const S=SETS.coach,s=ds(m.y)*SUM_SCALE.coach;shadow(m.x,m.y,8);let img,face=1;
      if(m.leaving){img=frameAt(S,'walk',m.t,10);face=-1;}
      else if(m.t<.8)img=frameAt(S,'walk',m.t,10);
      else if(!m.started)img=frameAt(S,'raise',m.t,6);
      else if(m.sorry&&m.t-m.sorryT<1.6)img=frameAt(S,'kneel',0);
      else if(m.tx>-90)img=frameAt(S,'point',0);
      else img=m.hits?frameAt(S,'cheer',0):frameAt(S,'thumb',0);
      drawSprite(img,m.x,m.y,0,s,face);}
    if(m.started&&m.tx>-100){const S=SETS.truck,s=ds(m.lane)*SUM_SCALE.truck;shadow(m.tx,m.lane,40);
      drawSprite(S.idle[0],m.tx,m.lane,Math.abs(Math.sin(m.t*30))>.8?1:0,s,S.pxLeft?1:-1);
      for(let i=0;i<2;i++)B.parts.push({x:m.tx+46,y:m.lane,z:rnd(1,6),vx:60,vy:0,vz:10,life:.3,max:.3,col:'#cfd4e0',sz:3,grav:0});}
  }
  if(m.type==='robot'){const S=SETS.robot,s=SUM_SCALE.robot*ds(m.y);shadow(m.x,m.y,m.z>0?Math.max(8,30-m.z/10):30);
    drawSprite(m.fired&&m.t<3.3?frameAt(S,'fire',0):S.idle[0],m.x,m.y,m.z,s,1);
  }
}
function drawRobotBeams(m){
  if(!(m.fired&&m.t<3.1))return;
  const S=SETS.robot,s=SUM_SCALE.robot*ds(m.y),h=IH(frameAt(S,'fire',0))*s,a=1-(m.t-2.1);
  ctx.globalAlpha=Math.max(0,a);
  [['#ff3a3a',.78],['#ffd020',.6],['#3aff5a',.45]].forEach(([c,f],i)=>{const ly=m.y-h*f,lx=m.x-h*.1;ctx.fillStyle=c;
    const K=window.LOWFX?2:3;for(let k=-K;k<=K;k++){ctx.save();ctx.translate(lx,ly);ctx.rotate(k*.28+(i-1)*.08);ctx.fillRect(0,-3,520,6);ctx.rotate(Math.PI);ctx.fillRect(0,-3,520,6);ctx.restore();}
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(lx,ly,6,0,7);ctx.fill();});
  ctx.globalAlpha=1;
}
// ---------- 3D 攝影機：場地微微旋轉，地面透視投影 ----------
const CAM={cx:240,cy:150,sq:.72,th:0,zoom:1};
function camUpdate(t){const on=B&&MODE==='battle';CAM.th=on?Math.sin(t*.23)*.085+Math.sin(t*.61)*.02:0;CAM.zoom=on?1.04+Math.sin(t*.17)*.025:1;}
function PROJ(x,y){if(window.STAGE3D)return STAGE3D.proj(x,y);const dx=x-CAM.cx,dy=(y-CAM.cy)/CAM.sq,c=Math.cos(CAM.th),s=Math.sin(CAM.th);return {x:CAM.cx+(dx*c-dy*s)*CAM.zoom,y:CAM.cy+(dx*s+dy*c)*CAM.sq*CAM.zoom};}
window.PROJ=PROJ;
// 畫的時候暫時把世界座標換成畫面座標，畫完再換回來
function camSwap(on){
  if(on){B._sw=[];const add=(o,kx,ky)=>{if(!o||o[kx]==null)return;const p=PROJ(o[kx],o[ky]);B._sw.push([o,kx,ky,o[kx],o[ky]]);o[kx]=p.x;o[ky]=p.y;};
    B.ents.forEach(e=>add(e,'x','y'));B.sums.forEach(m=>{add(m,'x','y');if(m.type==='truck'&&m.started){const p=PROJ(m.tx,m.lane);B._sw.push([m,'tx','lane',m.tx,m.lane]);m.tx=p.x;m.lane=p.y;}});
    B.projs.forEach(p=>add(p,'x','y'));B.parts.forEach(p=>add(p,'x','y'));B.nums.forEach(n=>add(n,'x','y'));(B.meteors||[]).forEach(m=>add(m,'x','y'));if(B.pres)add(B.pres,'x','y');
    B.lasers.forEach(l=>{const a=PROJ(l.x0,l.y),b=PROJ(l.x1,l.y);B._sw.push([l,'x0','x1',l.x0,l.x1],[l,'y','y',l.y,l.y]);l.x0=a.x;l.x1=b.x;l.y=(a.y+b.y)/2;});
  }else{for(let i=B._sw.length-1;i>=0;i--){const [o,kx,ky,vx,vy]=B._sw[i];o[kx]=vx;o[ky]=vy;}B._sw=null;}
}
// 宿敵連線：地上的虛線＋對手腳下旋轉準星（同一組同一個顏色）
function drawRivalLinks(t){
  if(!B||B.phase==='end'||B.duel)return;ctx.save();ctx.imageSmoothingEnabled=true;
  for(const h of B.heroes){const r=h.rival;if(h.dead||!r||r.dead)continue;
    const col=h.pairCol||'#fff',clash=!!h.clash;
    ctx.globalAlpha=clash?.9:.45;ctx.strokeStyle=col;ctx.lineWidth=clash?2:1.2;ctx.setLineDash([5,4]);ctx.lineDashOffset=-t*30;
    ctx.beginPath();ctx.moveTo(h.x,h.y);ctx.lineTo(r.x,r.y);ctx.stroke();ctx.setLineDash([]);
    // 準星
    const rr=13*scl(r)*(r.kind==='boss'?1.4:1),a0=t*2.2;ctx.globalAlpha=.9;ctx.lineWidth=2;
    for(let i=0;i<4;i++){const a=a0+i*Math.PI/2;ctx.beginPath();ctx.ellipse(r.x,r.y,rr,rr*.4,0,a,a+.8);ctx.stroke();}
    ctx.fillStyle=col;ctx.globalAlpha=.25+.15*Math.sin(t*8);ctx.beginPath();ctx.ellipse(r.x,r.y,rr*.7,rr*.28,0,0,7);ctx.fill();}
  ctx.restore();ctx.globalAlpha=1;
}
const LBLW={};
function render(){
  ctx.setTransform(RES,0,0,RES,0,0);ctx.imageSmoothingEnabled=false;
  if(B&&B.shake>0)ctx.translate(Math.round(rnd(-B.shake,B.shake)/2),Math.round(rnd(-B.shake,B.shake)/2));
  const t=performance.now()/1000;
  camUpdate(t);
  const st3=window.STAGE3D;if(st3)st3.render(t,!!(B&&MODE==='battle'));
  if(st3&&B&&MODE==='battle'){ctx.clearRect(-30,-30,W+60,H+60);}
  else if(BGIMG.complete&&BGIMG.naturalWidth){ctx.imageSmoothingEnabled=true;ctx.fillStyle='#0d1330';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(CAM.cx,CAM.cy);ctx.scale(CAM.zoom,CAM.zoom*CAM.sq);ctx.rotate(CAM.th);ctx.scale(1,1/CAM.sq);ctx.translate(-CAM.cx,-CAM.cy);ctx.drawImage(BGIMG,-42,-36,W+84,H+72);ctx.restore();
    if(MODE==='battle'&&FLOGO.complete&&FLOGO.naturalWidth){const fw=200,fh=fw*FLOGO.naturalHeight/FLOGO.naturalWidth,fy=(FY0+FY1)/2+4;ctx.save();ctx.translate(CAM.cx,CAM.cy);ctx.scale(CAM.zoom,CAM.zoom*CAM.sq);ctx.rotate(CAM.th);ctx.translate(-CAM.cx,-CAM.cy);ctx.globalAlpha=.82;ctx.drawImage(FLOGO,240-fw/2,CAM.cy+(fy-CAM.cy)/CAM.sq-fh/2,fw,fh);ctx.restore();ctx.globalAlpha=1;}ctx.fillStyle='rgba(8,10,30,.12)';ctx.fillRect(0,0,W,H);ctx.imageSmoothingEnabled=false;}else ctx.drawImage(BG,0,0);
  if(B&&MODE==='battle'){
    camSwap(true);window.MODE_BATTLE=true;
    const list=[];
    B.ents.forEach(e=>{if(!e.dead)list.push({y:e.y,f:()=>{const s=scl(e),rr=10*s*(e.kind==='boss'?1.5:e.kind==='minion'?.8:1);shadow(e.x,e.y,rr*.9);ctx.strokeStyle=e.kind==='hero'?(e===B.hero?'#38d6ff':'rgba(127,230,255,.75)'):'rgba(255,77,122,.85)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(e.x,e.y,rr,rr*.38,0,0,7);ctx.stroke();
      let aura=null;if(e.kind!=='hero'&&B.pres&&!window.LOWFX)aura='#a040ff';if(e.kind==='hero'&&B.atkBuff>0)aura=Math.floor(t*8)%2?'#ffd23f':'#ff8a1a';if(e.tele>0)aura=Math.floor(t*16)%2?'#ff2020':null;
      drawSprite(pickFrame(e.set,e),e.x,e.y,e.z,s,e.face,{sq:e.squash>0?e.squash:0,sqDir:e.squashDir,flash:e.flash>0,aura,alpha:(e.inv>0&&e.kind==='hero'&&Math.floor(t*20)%2)?.5:1});
      if(e.kind!=='minion'){const lbl=e.kind==='hero'?(e===B.hero?'YOU':'P'+(e.slot+1)):'CPU '+(e.slot+1),top0=e.y-e.z-IH(e.set.idle[0])*s-16;ctx.font='bold 7px sans-serif';const tw=(LBLW[lbl]||(LBLW[lbl]=ctx.measureText(lbl).width))+6;ctx.fillStyle=e.kind==='hero'?(e===B.hero?'#38d6ff':'#7fe6ff'):'#ff4d7a';ctx.fillRect(Math.round(e.x-tw/2),Math.round(top0),Math.round(tw),9);ctx.beginPath();ctx.moveTo(e.x-3,top0+9);ctx.lineTo(e.x+3,top0+9);ctx.lineTo(e.x,top0+12);ctx.fill();ctx.fillStyle=e.kind==='hero'?'#06203a':'#fff';ctx.fillText(lbl,Math.round(e.x-tw/2+3),Math.round(top0+7));}
      if(e.kind!=='hero'||B.heroes.length>1){const hw=e.kind==='boss'?30:18,top=e.y-e.z-IH(e.set.idle[0])*s-5;ctx.fillStyle='#000';ctx.fillRect(Math.round(e.x-hw/2)-1,Math.round(top)-1,hw+2,4);ctx.fillStyle=e.kind==='hero'?'#3fe07a':e.kind==='boss'?'#ff4a5a':'#ff9a4a';ctx.fillRect(Math.round(e.x-hw/2),Math.round(top),Math.max(0,Math.round(hw*e.hp/e.maxhp)),2);}
      if(e.stunT>0){for(let i=0;i<3;i++){const a=t*6+i*2.1;pxStar(Math.round(e.x+Math.cos(a)*9),Math.round(e.y-IH(e.set.idle[0])*s-4+Math.sin(a)*3),'#ffe04a');}}
      if(e.tele>0){ctx.fillStyle='#ff2020';ctx.font='bold 14px monospace';ctx.fillText('!',e.x-3,e.y-IH(e.set.idle[0])*s-6);}
    }});});
    if(B.pres){const p=B.pres;list.push({y:p.y,f:()=>{shadow(p.x,p.y,10);
      ctx.globalAlpha=p.alpha*.35;ctx.fillStyle='#6a20a0';ctx.beginPath();ctx.ellipse(p.x,p.y-42,32+Math.sin(t*6)*3,52,0,0,7);ctx.fill();ctx.globalAlpha=1;
      drawSprite(p.anim<1.4?frameAt(p.set,'cast',p.anim,4):frameAt(p.set,'idle',p.anim,2),p.x,p.y,0,ds(p.y)*1.2,-1,{alpha:p.alpha});
      ctx.fillStyle='#fff';ctx.fillRect(p.x-14,p.y-IH(p.set.idle[0])*1.2-8,28,4);ctx.fillStyle='#a040ff';ctx.fillRect(p.x-14,p.y-IH(p.set.idle[0])*1.2-8,Math.max(0,28*Math.min(1,p.t/8)),4);}});}
    B.sums.forEach(m=>list.push({y:m.type==='truck'&&m.started?Math.max(m.y,m.lane):m.y,f:()=>drawSum(m)}));
    if(B.meteors)B.meteors.forEach(m=>{if(m.team==='p'&&m.t>.6)return;const k=clamp(1-m.t/2.5,0,1);ctx.globalAlpha=.35+.5*k;ctx.strokeStyle=m.team==='p'?'#ffe04a':'#ff2a50';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(m.x,m.y,34,34*.38,0,0,7);ctx.stroke();ctx.fillStyle=m.team==='p'?'rgba(255,224,74,.16)':'rgba(255,40,80,.18)';ctx.beginPath();ctx.ellipse(m.x,m.y,34*k,34*.38*k,0,0,7);ctx.fill();ctx.globalAlpha=1;});
    if(B.meteors)B.meteors.forEach(m=>{if(m.big||m.t>.75||m.t<=0)return;const k=1-m.t/.75,q=m.team==='p'?1.9:1,sx=m.x+(q>1?-130:70)*(1-k),sy=m.y-210*(1-k),im=meteorImg(m.team);ctx.imageSmoothingEnabled=true;ctx.drawImage(im,sx-im.ox,sy-im.oy,im.width/2,im.height/2);ctx.imageSmoothingEnabled=false;});
    if(window.VFX)VFX.draw(ctx,'back');
    fzGround(t,FDT);drawRivalLinks(t);
    list.sort((a,b)=>a.y-b.y).forEach(o=>o.f());
    B.sums.forEach(m=>{if(m.type==='robot')drawRobotBeams(m);});B.projs.forEach(drawProj);B.lasers.forEach(drawLaser);B.parts.forEach(drawPart);
    if(window.VFX)VFX.draw(ctx,'front');
    drawMarks(FDT);fzAir(FDT);drawShields(t);drawMotes(t,FDT);
    drawCallouts();
    B.nums.forEach(n=>{const a=n.age||0,pop=a<.1?1.8-a*8:1,base=n.big?3:2;ctx.globalAlpha=Math.min(1,n.life*2);drawNum(n.val,n.x,n.y-(a<.15?a*60:9),n.big?'#ffd23f':n.col,Math.max(1,Math.round(base*pop)));ctx.globalAlpha=1;});
    camSwap(false);window.MODE_BATTLE=false;
  }
  if(window.VFX&&!(B&&MODE==='battle'))VFX.blank();
  {const vl=document.getElementById('vfxLayer');if(vl){const sh=B&&B.shake>0&&MODE==='battle'?B.shake:0;vl.style.transform=sh?'translate('+rnd(-sh,sh)+'px,'+rnd(-sh,sh)+'px)':'';}}
  // 雪
  ctx.fillStyle='#ffffff';
  for(const f of snow){f.y+=f.s/60;f.x+=Math.sin(t+f.w)*.2;if(f.y>H){f.y=-2;f.x=Math.random()*W;}ctx.fillRect(Math.round(f.x),Math.round(f.y),f.s>16?2:1,f.s>16?2:1);}
  fzSky(t,FDT);
  if(B&&B.flashA>0){ctx.globalAlpha=B.flashA;ctx.fillStyle=B.flashC;ctx.fillRect(-10,-10,W+20,H+20);ctx.globalAlpha=1;}
}

// ---------- 2.5D 戰場背景 ----------
const FLOGO=new Image();FLOGO.src='floor_logo.webp';
const BGIMG=new Image(),BGSRC='bg_school.jpg';if(!window.STAGE3D)BGIMG.src=BGSRC;BGIMG.onerror=()=>{BGIMG.onerror=null;BGIMG.src='bg_top.jpg';};//BGIMG.onerror=()=>{BGIMG.onerror=null;BGIMG.src='bg_arena.jpg';};

// ---------- 戰鬥對話框（有頭像） ----------
const PORTRAIT_KEY={chief:'principal',president:'shacho'};
const FOES=['virus','rhino','typhoon','witch','president','minion'];
function portraitURL(k){const p=typeof PORTRAITS!=='undefined'&&PORTRAITS[PORTRAIT_KEY[k]||k];return p||iconURL(k,'idle');}
const DLG={on:false,text:'',shown:0,life:0};
function say(who,name,text,dur){
  const el=$('dlg');DLG.on=true;DLG.text=text;DLG.shown=0;DLG.life=dur||2.6;
  $('dlgImg').src=portraitURL(who);$('dlgName').textContent=name;$('dlgTx').textContent='';
  el.classList.toggle('foe',FOES.includes(who));el.classList.add('on');
}
function dlgTick(){
  if(!DLG.on)return;DLG.life-=FDT;
  if(DLG.shown<DLG.text.length){DLG.shown=Math.min(DLG.text.length,DLG.shown+1.2);$('dlgTx').textContent=DLG.text.slice(0,Math.floor(DLG.shown));}
  if(DLG.life<=0){DLG.on=false;$('dlg').classList.remove('on');}
}
function clearDlg(){DLG.on=false;$('dlg').classList.remove('on');}

// ---------- 提示老師：依戰況換表情、說話 ----------
const COACH={mood:'',until:0,tipT:0,tip:0};
const COACH_TIPS=['看清楚中文，選出對的英文！','答對就能放全隊必殺技！','不會的話，可以找老師求救！','連續答對會多拿一顆星！','星星可以叫支援角色來幫忙！'];
function coachFace(m){
  const pt=$('leadPt'),btn=$('hintBtn');if(!pt)return;
  ['idle','happy','worried','urge','cheer','sad'].forEach(k=>pt.classList.toggle('m-'+k,k===m));
  if(btn)btn.classList.toggle('m-urge',m==='urge'&&B&&B.hintsLeft>0);
  const lead=B&&B.team?B.team[0].spr:'blue';
  const url=(typeof PORTRAITS!=='undefined'&&PORTRAITS[lead+'_'+m])||portraitURL(lead);
  const img=$('leadImg');if(img&&img.dataset.m!==lead+m){img.src=url;img.dataset.m=lead+m;}
  const hi=$('hintImg');if(hi){const hu=(typeof PORTRAITS!=='undefined'&&PORTRAITS['hint_'+(m==='urge'?'urge':'idle')])||portraitURL('hint');if(hi.dataset.m!==hu){hi.src=hu;hi.dataset.m=hu;}}
}
function coachSay(m,text,dur){
  COACH.mood=m;COACH.until=performance.now()+(dur||2000)*1;
  coachFace(m);const el=$('coachTalk');if(!el)return;el.textContent=text;el.className=m;el.style.opacity=1;
}
// 沒有事件時，依戰況決定表情
function coachTick(){
  if(!B||MODE!=='battle')return;
  if(performance.now()<COACH.until)return;
  const team=B.heroes,avg=team.reduce((s,h)=>s+Math.max(0,h.hp)/h.maxhp,0)/team.length,left=needLeft();
  let m='idle',txt='';
  if(B.phase!=='fight'){m=B.lastWin===true?'cheer':B.lastWin===false?'sad':'idle';txt=B.lastWin===true?'贏了！大家好厲害！':B.lastWin===false?B.wins[1]>=winsNeed()?'沒關係，再挑戰一次！':'沒關係，下一回合再加油！':'準備好了嗎？要開始囉！';}
  else if(avg<.38||(left>0&&B.time<12)){m='urge';txt=B.hintsLeft>0?'快撐不住了！快按老師求救提示！':'快點！一定要答對！';}
  else if(B.q&&B.D.qTime&&!B.q.answered&&B.q.tLeft<2.5){m='worried';txt='時間快到了！快選！';}
  else if(avg<.6){m='worried';txt='大家撐住！趕快答對題目！';}
  else{m='idle';if(performance.now()>COACH.tipT){COACH.tip=(COACH.tip+1)%COACH_TIPS.length;COACH.tipT=performance.now()+6000;}txt=COACH_TIPS[COACH.tip];}
  if(COACH.mood!==m||$('coachTalk').textContent!==txt){COACH.mood=m;coachFace(m);const el=$('coachTalk');el.textContent=txt;el.className=m;el.style.opacity=1;}
}
// 題目框特效
function quizFx(good,btn){
  const few=!!window.LOWFX,pos=B&&B._pos;if(!pos)return;
  const pt=$('leadPt');if(pt){const [px,py]=pos.pt;reAnim(pt,['fxGood','fxBad'],good?'fxGood':'fxBad');
    if(good){for(let i=0;i<(few?5:10);i++){const s=document.createElement('span');s.className='qfx';s.textContent=pick(['⭐','✨','💛','🌟']);const a=-Math.PI*(.15+.7*Math.random()),d=50+Math.random()*60;s.style.left=px+'px';s.style.top=py+'px';s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',(Math.sin(a)*d)+'px');s.style.setProperty('--r',(Math.random()*360)+'deg');$('battle').appendChild(s);setTimeout(()=>s.remove(),850);}}
    else{const s=document.createElement('span');s.className='sweat';s.textContent='💦';s.style.left=(px+18)+'px';s.style.top=(py-30)+'px';$('battle').appendChild(s);setTimeout(()=>s.remove(),850);}}
  const oi=btn&&btn.parentNode?[...btn.parentNode.children].indexOf(btn):-1;if(good&&pos.op[oi]){const [cx,cy]=pos.op[oi];
    for(let i=0;i<(few?6:14);i++){const s=document.createElement('span');s.className='qfx';s.textContent=pick(['⭐','✨','🌟','❄️','🎉']);
      const a=Math.random()*Math.PI*2,d=60+Math.random()*90;s.style.left=cx+'px';s.style.top=cy+'px';s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',(Math.sin(a)*d-40)+'px');s.style.setProperty('--r',(Math.random()*360)+'deg');
      $('battle').appendChild(s);setTimeout(()=>s.remove(),850);}}
  reAnim($('quiz'),['flashGood','flashBad'],good?'flashGood':'flashBad');reAnim($('screenFlash'),['good','bad'],good?'good':'bad');
}

// ---------- 角色碎碎念：依戰況（平常／快贏／快輸）輪流講話 ----------
const lineKey=e=>e.kind==='minion'?'minion':(e.kind==='hero'&&e.def.spr==='witch')?'witchHero':e.def.spr;
function lineFor(e,kind){const L=LINES[lineKey(e)];return L&&L[kind]&&L[kind].length?pick(L[kind]):null;}
function teamState(side){ // side: 'hero' or 'foe'，回傳 win / lose / idle
  const hp=B.heroes.reduce((s,h)=>s+Math.max(0,h.hp)/h.maxhp,0)/B.heroes.length;
  const left=needLeft(),nearWin=left<=1,nearLose=hp<.35||B.time<10&&left>1;
  if(side==='hero')return nearWin?'win':nearLose?'lose':'idle';
  return nearLose?'win':nearWin?'lose':'idle';
}
function chatterTick(dt){
  if(!B||B.phase!=='fight')return;
  B.chatT=(B.chatT==null?2.5:B.chatT)-dt;if(B.chatT>0)return;
  B.chatT=rnd(2.8,4.2);
  // 隊友快撐不住時互相打氣
  if(!B.duel&&Math.random()<.3&&allyTalk()){B.chatT+=1.2;return;}
  // 六成的時候是宿敵互嗆（宿命對決的組合更常講）；單挑模式也會講
  if(Math.random()<.6){const hs=heroesAlive().filter(h=>h.rival&&!h.rival.dead&&!h.clash);if(hs.length){const fate=hs.filter(h=>h.destined),h=fate.length&&Math.random()<.65?pick(fate):pick(hs);const d=Math.random()<.5?banter(h,h.rival):banter(h.rival,h);B.chatT+=d/1000*.6;return;}}
  // 偶爾講一句符合自己打法的話（衝鋒、後排、打帶跑、緊咬）
  if(Math.random()<.25){const c=pick(B.ents.filter(e=>!e.dead&&e.kind!=='minion'&&!e.clash));if(c){const st=persona(c).style,L=STYLE_LINES[st];if(L){bubble(c,pick(L[c.kind==='hero'?'hero':'foe']),c.kind==='hero'?'':'enemy');return;}}}
  const pool=B.ents.filter(e=>!e.dead&&(e.kind!=='minion'||Math.random()<.4));if(!pool.length)return;
  const e=pick(pool),st=teamState(e.kind==='hero'?'hero':'foe');
  // 低血量的角色優先講「快輸」的話
  const kind=e.hp/e.maxhp<.35?'lose':st;
  const t=lineFor(e,kind)||lineFor(e,'idle');if(t)bubble(e,t,e.kind==='hero'?'':e.kind==='boss'?'boss':'enemy');
}
// ---------- 宿敵對決：每位英雄鎖定一個對手，一邊打一邊互嗆 ----------
const PAIR_COL=['#38d6ff','#3fe07a','#ffb03a'];
const GEN_TAUNT={hero:['{t}，你的對手是我！','{t}！看招！','{t}，接我這一招！','別想逃，{t}！','{t}，單字我都背好了！'],
  foe:['{t}，你打不贏我的！','哼，{t}，放馬過來！','{t}，乖乖投降吧！','就是你了，{t}！','{t}，你的單字背了沒？']};
const GEN_REPLY={hero:['我才不怕你！','放馬過來！','誰怕誰啊！','看我的厲害！','答對題目就打倒你！'],
  foe:['哼，口氣不小！','有本事就來啊！','嘿嘿，來啊！','少囉嗦！','你打得到我再說！']};
const shortName=e=>e.kind==='minion'?'小兵':(e.def.name||'');
function tauntLine(e,o){const own=LINES[lineKey(e)]&&LINES[lineKey(e)].taunt,side=e.kind==='hero'?'hero':'foe';
  return pick(own&&Math.random()<.6?own:GEN_TAUNT[side]).replace('{t}',shortName(o));}
function replyLine(e){const own=LINES[lineKey(e)]&&LINES[lineKey(e)].reply;return pick(own&&Math.random()<.6?own:GEN_REPLY[e.kind==='hero'?'hero':'foe']);}
// 分配宿敵：英雄依序對到怪人，怪人也回頭盯住自己的宿敵
// 宿命對決資料（lines.js 的 RIVAL_PREF / RIVAL_TALK）
const prefOf=h=>(typeof RIVAL_PREF!=='undefined'&&RIVAL_PREF[lineKey(h)])||[];
function pairTalk(a,b){if(!a||!b||typeof RIVAL_TALK==='undefined')return null;const h=a.kind==='hero'?a:b,f=h===a?b:a;if(h.kind!=='hero'||f.kind!=='boss')return null;return RIVAL_TALK[lineKey(h)+'>'+lineKey(f)]||null;}
// 同一組不重複：把這組對話洗牌後輪流講
const nextTalk=T=>{if(!T._q||!T._q.length){T._q=[...T.talk].sort(()=>Math.random()-.5);if(T._q[0]===T._last&&T._q.length>1)T._q.push(T._q.shift());}return T._last=T._q.shift();};
const bcls=e=>'duel '+(e.kind==='hero'?'':'enemy');
function assignRivals(){
  if(!B)return;const hs=heroesAlive(),bs=bossesAlive();if(!hs.length||!bs.length)return;
  const live=h=>h.rival&&!h.rival.dead,load=new Map(bs.map(b=>[b,0]));
  hs.forEach(h=>{if(live(h))load.set(h.rival,load.get(h.rival)+1);});
  // 先讓「有宿敵」的英雄挑：死對頭越專一的越先挑（針筒只認病毒，所以先於小政）
  const free=hs.filter(h=>!live(h)).sort((x,y)=>(prefOf(x).length||9)-(prefOf(y).length||9));
  for(let rank=0;rank<3;rank++)free.forEach(h=>{if(live(h))return;const k=prefOf(h)[rank];if(!k)return;const b=bs.find(b=>lineKey(b)===k&&load.get(b)===0);if(b){h.rival=b;load.set(b,1);}});
  free.forEach(h=>{if(live(h))return;const p=prefOf(h),b=[...bs].sort((x,y)=>load.get(x)-load.get(y)||(p.includes(lineKey(y))-p.includes(lineKey(x))))[0];h.rival=b;load.set(b,load.get(b)+1);});
  hs.forEach(h=>{h.pairCol=PAIR_COL[h.slot%3];h.destined=!!pairTalk(h,h.rival);});
  // 分排：英雄依目前上下位置各分到一排，宿敵跟著對手的那一排
  // 再分區：三組分別在場地左、中、右打（遠的那排在中間），整個場面散開
  const ZX=hs.length>=3?[.5,.3,.7]:hs.length===2?[.38,.62]:[.5];
  hs.slice().sort((a,b)=>a.y-b.y).forEach((h,i)=>{h.laneY=FY0+6+(i+.5)*(FY1-FY0-12)/hs.length;h.zoneX=X0+(X1-X0)*ZX[i];});
  bs.forEach((b,i)=>{const mine=hs.filter(h=>h.rival===b).sort((x,y)=>y.destined-x.destined);b.rival=(b.rival&&!b.rival.dead&&b.rival.rival===b)?b.rival:(mine[0]||hs[i%hs.length]);b.pairCol=b.rival.rival===b?b.rival.pairCol:'#ff4d7a';b.laneY=b.rival.rival===b?b.rival.laneY:null;b.zoneX=b.rival.rival===b?b.rival.zoneX:null;});
}
// 開場對決字卡：誰 VS 誰（宿命對決多一條標籤）
function duelCut(){
  const el=$('duelCut');if(!el||!B)return;
  el.innerHTML=heroesAlive().map(h=>{const r=h.rival;if(!r)return'';const T=pairTalk(h,r);return `<div class="row${T?' fate':''}" style="--c:${h.pairCol}"><img src="${portraitURL(h.def.spr)}"><b>${h.def.name}</b><i>VS</i><b class="f">${r.def.name}</b><img src="${portraitURL(r.def.spr)}">${T?`<em>宿命對決・${T.tag}</em>`:''}</div>`;}).join('');
  el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),2600);
  // 字卡演完，宿命對決的一組先開口
  setTimeout(()=>{if(!B||B.phase==='over')return;const h=heroesAlive().find(h=>h.destined&&h.rival&&!h.rival.dead);if(h)talkSeq(h,h.rival,nextTalk(pairTalk(h,h.rival)));},B.duel?1200:2700);
}
// 依序講一段對話：seq=[['h','…'],['f','…'],…]
function talkSeq(a,b,seq){
  const h=a.kind==='hero'?a:b,f=h===a?b:a,gap=1500;
  seq.forEach(([w,t],i)=>setTimeout(()=>{const e=w==='h'?h:f;if(B&&(B.phase==='fight'||B.phase==='intro')&&!e.dead&&!(w==='h'?f:h).dead)bubble(e,t,bcls(e),e.pairCol||h.pairCol);},i*gap));
  return seq.length*gap;
}
// 互嗆：宿命對決講專屬對話，其他人一個先嗆、對手回嘴，有時再補一句
function banter(a,b){
  if(!a||!b||a.dead||b.dead)return 0;
  const T=pairTalk(a,b);if(T&&Math.random()<.75)return talkSeq(a,b,nextTalk(T));
  bubble(a,tauntLine(a,b),bcls(a),a.pairCol);
  setTimeout(()=>{if(B&&B.phase==='fight'&&!b.dead)bubble(b,replyLine(b),bcls(b),b.pairCol);},1150);
  if(Math.random()<.4&&typeof FOLLOW!=='undefined')setTimeout(()=>{if(B&&B.phase==='fight'&&!a.dead&&!b.dead)bubble(a,pick(FOLLOW[a.kind==='hero'?'hero':'foe']),bcls(a),a.pairCol);},2300);
  return 2400;
}
// 打倒對手／被打倒時的台詞
function koLines(dead){
  if(!B||typeof KO_LINES==='undefined')return;
  const r=dead.rival&&!dead.rival.dead?dead.rival:B.ents.find(e=>!e.dead&&e.rival===dead&&e.kind!=='minion');
  if(dead.kind==='boss'){const T=r&&pairTalk(r,dead);if(r)setTimeout(()=>{if(B&&!r.dead)bubble(r,T?T.ko.h:pick(KO_LINES.hero),bcls(r),r.pairCol);},700);return T?T.ko.f:null;}
  if(dead.kind==='hero'){
    if(r&&r.kind==='boss')setTimeout(()=>{if(B&&B.phase==='fight'&&!r.dead)bubble(r,pick(KO_LINES.foe),bcls(r),r.pairCol);},600);
    const mate=heroesAlive()[0];if(mate&&ALLY_LINES.avenge)setTimeout(()=>{if(B&&B.phase==='fight'&&!mate.dead)bubble(mate,pick(ALLY_LINES.avenge).replace('{t}',shortName(dead)),bcls(mate),mate.pairCol);},1700);
  }
  return null;
}
// 隊友受傷時互相打氣
function allyTalk(){
  const hs=heroesAlive();if(hs.length<2||typeof ALLY_LINES==='undefined')return false;
  const now=performance.now()/1000,hurtOne=hs.filter(h=>h.hp/h.maxhp<.45&&!(h.helpedT>now)).sort((x,y)=>x.hp/x.maxhp-y.hp/y.maxhp)[0];if(!hurtOne)return false;
  const helper=pick(hs.filter(h=>h!==hurtOne));hurtOne.helpedT=now+14;
  bubble(helper,pick(ALLY_LINES.help).replace('{t}',shortName(hurtOne)),'duel',helper.pairCol);
  setTimeout(()=>{if(B&&B.phase==='fight'&&!hurtOne.dead)bubble(hurtOne,pick(ALLY_LINES.thanks),'duel',hurtOne.pairCol);},1150);
  return true;
}
// 正面激突：兩人衝向對方，互打三下，再一起被彈開
function startClash(){
  const pairs=heroesAlive().filter(h=>h.rival&&!h.rival.dead&&h.rival.rival===h&&!h.lockT&&!h.throwT&&!(h.stunT>0)&&!h.rival.dash&&!(h.rival.tele>0)&&h.rival.hurtT<=0);
  if(!pairs.length)return false;
  const fate=pairs.filter(h=>h.destined),a=fate.length&&Math.random()<.7?pick(fate):pick(pairs),b=a.rival,mx=clamp((a.x+b.x)/2,X0+40,X1-40),my=clamp((a.y+b.y)/2,FY0+6,FY1-4);
  const C={a,b,t:0,mx,my,hit:0};a.clash=C;b.clash=C;
  const T=pairTalk(a,b);if(T){const s=nextTalk(T)[0],e=s[0]==='h'?a:b;bubble(e,s[1],bcls(e),a.pairCol);}else bubble(a,tauntLine(a,b),'duel',a.pairCol);AUDIO.play('charge',.5);
  return true;
}
function clashStep(e,dt){
  const C=e.clash,o=e===C.a?C.b:C.a;
  if(e===C.a)C.t+=dt;
  const side=e.x<=o.x?-1:1,tx=C.mx+side*16,ty=C.my;
  e.face=o.x>=e.x?1:-1;
  if(C.t<.45){const dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy);if(d>3){e.vx=dx/d*300;e.vy=dy/d*200;e.moving=true;}else{e.vx=e.vy=0;}
    if(Math.random()<.6)B.parts.push({x:e.x-e.face*8,y:e.y,z:3,vx:-e.face*60,vy:0,vz:15,life:.25,max:.25,col:'#e8e8f0',sz:3,grav:0});return;}
  e.vx=e.vy=0;e.moving=false;
  if(e!==C.a)return;
  const beats=[.5,.68,.86];
  while(C.hit<beats.length&&C.t>=beats[C.hit]){
    const atk=C.hit%2?C.b:C.a,tgt=atk===C.a?C.b:C.a;
    atk.atkT=atk.atkDur=.2;atk.atkKind='melee';
    if(C.hit===0)clashFx(C,'激突！');
    const dmg=atk.kind==='hero'?atk.def.melee*heroAtk()*.55:atk.def.melee*enAtk()*.45;
    hurt(tgt,dmg,atk.x,40);
    B.parts.push({x:C.mx,y:C.my,z:22,vx:0,vy:0,vz:0,life:.16,max:.16,type:'spark',dir:atk.face,w:2.2,col:atk.pairCol||'#fff',grav:0});
    for(let i=0;i<(window.LOWFX?4:8);i++){const a=rnd(0,Math.PI*2);B.parts.push({x:C.mx,y:C.my,z:22,vx:Math.cos(a)*rnd(80,220),vy:rnd(-20,20),vz:Math.sin(a)*rnd(60,180),life:.35,max:.35,col:pick(['#fff','#ffe04a',atk.pairCol||'#ff4d7a']),sz:2,grav:300,type:'streak'});}
    B.shake=Math.max(B.shake,8);B.hitstop=Math.max(B.hitstop||0,.09);B.flashA=Math.max(B.flashA,.12);B.flashC='#ffffff';
    AUDIO.play(C.hit===2?'crash':'melee',.7);stageShake(C.hit===2?'L':'M');
    C.hit++;
  }
  if(C.t>=1.05){
    [C.a,C.b].forEach(x=>{x.clash=null;if(x.dead)return;const d=x.x<=(x===C.a?C.b:C.a).x?-1:1;x.kb=d*260;x.vz=x.kind==='boss'?60:110;x.cd=Math.min(x.cd,.4);});
    ring(C.mx,C.my,'#ffffff');ring(C.mx,C.my,C.a.pairCol||'#ffe04a');fx('shock',C.mx,C.my,{scale:.9});
    const loser=C.b.hp/C.b.maxhp<C.a.hp/C.a.maxhp?C.b:C.a,winner=loser===C.a?C.b:C.a;
    setTimeout(()=>{if(B&&B.phase==='fight'&&!loser.dead)bubble(loser,replyLine(loser),'duel '+(loser.kind==='hero'?'':'enemy'),loser.pairCol);},350);
    B.clashT=rnd(6,9);
  }
}
// 激突字樣＋集中線（畫面座標）
function clashFx(C,text){
  const p=PROJ(C.mx,C.my),sx=p.x*2,sy=(p.y-22)*2;
  const sp=$('speedFx');if(sp){sp.style.setProperty('--x',sx+'px');sp.style.setProperty('--y',sy+'px');reAnim(sp,['on'],'on');}
  const old=$('battle').querySelectorAll('.clashTxt');if(old.length){if(text[0]==='激')return;old.forEach(o=>o.remove());} // 一次只留一個大字，不要疊在一起
  const t=document.createElement('div');t.className='clashTxt';
  t.innerHTML='<div class="burst"></div>'+[...text].map(c=>`<span data-t="${c}"${/[！!]/.test(c)?' class="ex"':''}><i>${c}</i></span>`).join('');
  t.style.left=clamp(sx,170,790)+'px';t.style.top=clamp(sy-50,120,330)+'px';$('battle').appendChild(t);setTimeout(()=>t.remove(),1000);
}
// 整個畫面震動（點按、答題、激突）
// 重播 CSS 動畫但不強制瀏覽器當場重排版面（強制重排在慢的平板會頓一下）
function reAnim(el,rm,add){const had=rm.some(c=>el.classList.contains(c));el.classList.remove(...rm);const go=()=>el.classList.add(add);if(had)requestAnimationFrame(()=>requestAnimationFrame(go));else go();}
function stageShake(k){const s=$('stage');if(!s||window.LOWFX===2)return;reAnim(s,['tsS','tsM','tsL','tsX'],'ts'+k);clearTimeout(s._ts);s._ts=setTimeout(()=>s.classList.remove('ts'+k),500);}
function tapBurst(x,y,big){
  const st=$('stage');if(!st)return;const n=big?10:6;
  const r=document.createElement('div');r.className='tapRing'+(big?' big':'');r.style.left=x+'px';r.style.top=y+'px';st.appendChild(r);setTimeout(()=>r.remove(),500);
  for(let i=0;i<n;i++){const s=document.createElement('div');s.className='tapSpk';const a=i/n*Math.PI*2+rnd(-.2,.2),d=(big?60:38)*rnd(.7,1.2);s.style.left=x+'px';s.style.top=y+'px';s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',Math.sin(a)*d+'px');s.style.setProperty('--r',(a*57.3+90)+'deg');st.appendChild(s);setTimeout(()=>s.remove(),450);}
}
addEventListener('pointerdown',e=>{
  if(e.target&&e.target.id==='muteBtn')return;
  const st=$('stage');if(!st)return;const r=st.getBoundingClientRect();
  const x=(e.clientX-r.left)/SCALE,y=(e.clientY-r.top)/SCALE;
  if(x<0||y<0||x>960||y>540)return;
  const btn=e.target&&e.target.closest&&e.target.closest('button,.card,.opt,.sup,.hcard,[data-id]');
  tapBurst(x,y,!!btn);
  // 畫面震動只在戰鬥中按下攻擊／支援／答題時才有（選單、選角不震）
  const act=MODE==='battle'&&B&&B.phase==='fight'&&e.target.closest&&e.target.closest('.opt,.sup,#hintBtn,[id^="sup_"]');
  if(act){stageShake('S');B.shake=Math.max(B.shake||0,2);}
},true);
// ---------- HD-2D 風格（參考《歧路旅人》）：背景景深、暗角光束、飄浮光點 ----------
function hdLayers(){
  {const st=$('stage');if(st){st.classList.toggle('lowfx',!!window.LOWFX);st.classList.toggle('low2',window.LOWFX===2);}}
  const s3=$('stage3d');if(s3&&!$('hdDof')){const d=document.createElement('div');d.id='hdDof';s3.insertAdjacentElement('afterend',d);}
  if(!$('hdFx')){const d=document.createElement('div');d.id='hdFx';d.innerHTML='<i class="rays"></i><i class="vig"></i>';$('cv').insertAdjacentElement('afterend',d);}
}
const MOTES=[...Array(18)].map(()=>({x:Math.random()*480,y:Math.random()*270,s:rnd(.6,1.8),v:rnd(4,12),ph:rnd(0,7),c:pick([0,1,2])}));
// 光點圖先畫好一次，每格只貼圖（每格建漸層在手機上很卡）
const MOTE_IMG=['255,230,160','180,220,255','255,255,255'].map(c=>{const k=document.createElement('canvas');k.width=k.height=16;const g=k.getContext('2d'),r=g.createRadialGradient(8,8,0,8,8,8);r.addColorStop(0,`rgba(${c},1)`);r.addColorStop(1,`rgba(${c},0)`);g.fillStyle=r;g.fillRect(0,0,16,16);return k;});
function drawMotes(t,dt){
  if(window.LOWFX)return;
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const m of MOTES){m.y-=m.v*dt;m.x+=Math.sin(t*.7+m.ph)*6*dt;if(m.y<-4){m.y=274;m.x=Math.random()*480;}
    const r=m.s*2.6;ctx.globalAlpha=.35+.35*Math.sin(t*2+m.ph);ctx.drawImage(MOTE_IMG[m.c],m.x-r,m.y-r,r*2,r*2);}
  ctx.restore();
}
// ---------- 必殺命中後留下的特效：光柱、地面光圈、光球軌跡，慢慢淡掉 ----------
function trailPath(pts,col,a,w){
  if(!pts||pts.length<2)return;ctx.lineCap='round';ctx.lineJoin='round';
  [[w*2.6,col,a*.35],[w,'#ffffff',a*.9]].forEach(([lw,c,al])=>{ctx.globalAlpha=al;ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.stroke();});
}
function drawMarks(dt){
  if(!B)return;ctx.save();ctx.globalCompositeOperation='lighter';ctx.imageSmoothingEnabled=true;
  for(const p of B.projs)if(p.kind==='power'&&p.trail&&p.life>0)trailPath(p.trail,p.col,1,p.big?3:2);
  const M=B.marks||[];
  for(const m of M){m.age+=dt;const k=m.age/m.max,f=1-k;if(f<=0)continue;
    if(m.trail)trailPath(m.trail,m.col,Math.max(0,1-m.age/.5),m.big?3:2);
    // 地面兩圈光圈往外擴散
    for(const off of [0,.25]){const kk=clamp((m.age-off)/(m.max*.8),0,1);if(kk<=0||kk>=1)continue;const R=10+kk*(m.big?62:42);
      ctx.globalAlpha=(1-kk)*.9;ctx.strokeStyle=m.col;ctx.lineWidth=3*(1-kk)+1;ctx.beginPath();ctx.ellipse(m.x,m.y,R,R*.36,0,0,7);ctx.stroke();}
    // 地上的光斑
    ctx.globalAlpha=f*.5;ctx.fillStyle=m.col;ctx.beginPath();ctx.ellipse(m.x,m.y,(m.big?26:18)*f+6,((m.big?26:18)*f+6)*.36,0,0,7);ctx.fill();
    // 直衝天的光柱（越來越細）
    const w=(m.big?20:13)*Math.min(1,f*1.4),H=m.h+(m.big?120:80);
    const g=ctx.createLinearGradient(0,m.y-H,0,m.y);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,m.col);g.addColorStop(1,'#ffffff');
    ctx.globalAlpha=f*.85;ctx.fillStyle=g;ctx.fillRect(m.x-w/2,m.y-H,w,H);
    ctx.globalAlpha=f;ctx.fillStyle='#ffffff';ctx.fillRect(m.x-w/6,m.y-H,w/3,H);
  }
  B.marks=M.filter(m=>m.age<m.max);
  ctx.restore();
}// ---------- 破防盾牌（參考《歧路旅人》的 BREAK）：盾牌數字 = 還要答對幾題 ----------
function drawShields(t){
  if(!B||B.phase==='intro'&&B.phaseT<.3)return;
  for(const b of B.bosses){if(b.dead)continue;const left=needLeftOf(b);
    const s=scl(b),x=Math.round(b.x-16*s),y=Math.round(b.y+4),hit=B.shieldFx>0?B.shieldFx/.5:0,jx=hit?Math.round(rnd(-2,2)*hit):0;
    ctx.save();ctx.translate(x+jx,y);
    if(left<=0){ // 破防：碎掉的盾＋BREAK 字
      ctx.globalAlpha=.9;ctx.fillStyle='#ffe36a';ctx.font="italic 900 9px 'Lilita One',sans-serif";ctx.lineWidth=3;ctx.strokeStyle='#050818';ctx.strokeText('BREAK',-12,4);ctx.fillText('BREAK',-12,4);ctx.restore();continue;}
    const sc=1+hit*.35;ctx.scale(sc,sc);
    ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(8,-6);ctx.lineTo(7,3);ctx.quadraticCurveTo(4,8,0,10);ctx.quadraticCurveTo(-4,8,-7,3);ctx.lineTo(-8,-6);ctx.closePath();
    const g=ctx.createLinearGradient(0,-9,0,10);g.addColorStop(0,'#9ad8ff');g.addColorStop(.5,'#2a6ad8');g.addColorStop(1,'#14306a');
    ctx.fillStyle=g;ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=hit?'#ffffff':'#e8f4ff';ctx.stroke();
    if(hit){ctx.strokeStyle='rgba(255,255,255,'+hit+')';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-3,-8);ctx.lineTo(1,-1);ctx.lineTo(-2,3);ctx.lineTo(2,9);ctx.stroke();}
    ctx.fillStyle='#fff';ctx.font="900 10px 'Lilita One',sans-serif";ctx.textAlign='center';ctx.lineWidth=2.5;ctx.strokeStyle='#050818';ctx.strokeText(left,0,4);ctx.fillText(left,0,4);
    ctx.restore();}
}
function shieldHitFx(){
  if(!B)return;B.shieldFx=.5;
  const left=1;
  if(left<=0&&!B.brokeShown){B.brokeShown=true;
    bossesAlive().forEach(b=>{b.hurtT=Math.max(b.hurtT,1.6);b.stunT=1.6;});
    const bb=bossesAlive()[0];if(bb){const p=PROJ(bb.x,bb.y);const t=document.createElement('div');t.className='breakTxt';t.textContent='BREAK!';t.style.left=(p.x*2)+'px';t.style.top=((p.y-40)*2)+'px';$('battle').appendChild(t);setTimeout(()=>t.remove(),1300);}
    B.flashA=.35;B.flashC='#9ad8ff';B.shake=Math.max(B.shake,10);stageShake('L');AUDIO.play('crash',.8);}
}
// ---------- 答對時：每位英雄身上爆出光柱、喊出招式名，然後一起發射必殺 ----------
function heroCharge(full){
  if(!B)return;const hs=heroesAlive();
  hs.forEach((h,i)=>{const col=ATK_COL[h.def.id]||'#ffe04a';
    setTimeout(()=>{if(!B||h.dead)return;
      callout(h,h.def.id==='witch'?'絕招・流星雨！':ATK_NAME[h.def.id]||'必殺光球！',col);ring(h.x,h.y,col);ring(h.x,h.y,'#ffffff');fx('shock',h.x,h.y,{scale:.6});fzCharge(h,col,full);
      for(let k=0;k<(window.LOWFX?5:full?10:6);k++)B.parts.push({x:h.x+rnd(-10,10),y:h.y+rnd(-3,3),z:rnd(0,8),vx:0,vy:0,vz:rnd(120,260),life:.55,max:.55,col:pick(['#fff',col,'#ffe04a']),sz:2,grav:-60,type:'streak'});
      h.vz=Math.max(h.vz||0,70);
    },i*90);});
  B.flashA=Math.max(B.flashA,full?.3:.15);B.flashC='#ffe04a';B.shake=Math.max(B.shake,full?8:4);
}
// ---------- （舊）答對時的必殺切入：使用者覺得會擋住畫面，已不使用 ----------
function cutIn(word){
  const el=$('cutIn');if(!el||!B)return;const h=B.hero,id=h.def.id||h.def.spr;
  const url=(typeof PORTRAITS!=='undefined'&&PORTRAITS[h.def.spr+'_cheer'])||portraitURL(h.def.spr);
  el.style.setProperty('--c',ATK_COL[id]||'#38d6ff');
  el.innerHTML=`<div class="band"></div><img src="${url}"><div class="sk"><small>${word.toUpperCase()}！</small>${B.duel?'必殺技':'全隊必殺'}・${(ATK_NAME[id]||'必殺光球！').replace(/！$/,'')}</div>`;
  el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),1100);
}
function enterLines(){
  const all=[...B.heroes,...B.bosses];
  const d0=B.duel?250:2300; // 先讓開場對決字卡演完，再講出場台詞
  all.forEach((e,i)=>setTimeout(()=>{if(B&&!e.dead){const t=lineFor(e,'enter');if(t)bubble(e,t,e.kind==='hero'?'':'boss');}},d0+i*750));
}

// ---------- HUD ----------
// 效能：畫面上的文字、血條只有「數值真的變了」才去改，避免每一幀都重排版（手機 LAG 的來源之一）
function setT(el,v){if(el&&el._v!==v){el._v=v;el.textContent=v;}}
function setH(el,v){if(el&&el._v!==v){el._v=v;el.innerHTML=v;}}
function setS(el,k,v){if(el&&el['_s'+k]!==v){el['_s'+k]=v;el.style[k]=v;}}
function hud(){
  if(!B||MODE!=='battle')return;
  const setCard=(id,e)=>{const bar=$(id+'b');if(!bar)return;setS(bar,'width',(Math.max(0,e.hp)/e.maxhp*100).toFixed(1)+'%');setT($(id+'n'),e.dead?'K.O.':Math.ceil(e.hp)+' / '+e.maxhp);$(id).classList.toggle('ko',e.dead);};
  B.heroes.forEach((h,i)=>setCard('tm'+i,h));B.bosses.forEach((b,i)=>setCard('fo'+i,b));
  const left=needLeft();setH($('needBox'),left>0?`再答對 <b>${left}</b> 題或叫支援，打倒怪人！`:'怪人倒下了！');
  setT($('roundLbl'),'ROUND '+B.round);
  dlgTick();coachTick();{const qb=$('qbar');if(qb)qb.classList.toggle('low',!!(B.q&&B.D.qTime&&!B.q.answered&&B.q.tLeft<2));}{const q=B.q,hb=$('hintBtn');if(hb&&q){q.age=(q.age||0)+FDT;const stuck=B.phase==='fight'&&!q.answered&&!q.hinted&&B.hintsLeft>0&&(q.tries>=1||q.age>7||(B.D.qTime&&q.tLeft<3)||B.time<12);hb.classList.toggle('nudge',stuck);hb.classList.toggle('near',stuck&&((B.D.qTime&&q.tLeft<3)||B.time<=10)); /* 倒數快到：求救按鈕變大、抖動 */}}
  const tm=Math.ceil(B.time);setT($('timer'),String(tm));$('timer').classList.toggle('low',tm<=10);
  setH($('stars'),'支援星星 <i>'+'★'.repeat(B.stars)+'</i><s>'+'★'.repeat(6-B.stars)+'</s>');
  SUPS.forEach(s=>{const el=$('sup_'+s.id),cd=B.supCd[s.id]||0,busy=s.id!=='atk'&&B.sums.some(m=>m.type===s.id);
    const ok=B.stars>=s.cost&&cd<=0&&!busy&&B.phase==='fight';if(el.disabled!==!ok)el.disabled=!ok;el.classList.toggle('ok',ok);if(ok&&!el._wasOk)(B.supQ||(B.supQ=[])).push(el);if(!ok){el.classList.remove('hint');if(B.supQ)B.supQ=B.supQ.filter(x=>x!==el);}el._wasOk=ok;
    setS(el._cd||(el._cd=el.querySelector('.cd')),'height',(cd>0?Math.ceil(cd/s.cd*50)*2:0)+'%');});
  {const now=performance.now();if(B.supQ&&B.supQ.length&&now>(B.supHintUntil||0)){const el=B.supQ.shift();document.querySelectorAll('.sup.hint').forEach(x=>x.classList.remove('hint'));el.classList.add('hint');B.supHintUntil=now+2600;setTimeout(()=>el.classList.remove('hint'),2500);}}
  setH($('buffs'),B.atkBuff>0?'<span>💪 攻擊UP '+Math.ceil(B.atkBuff)+'</span>':'');
  setS($('enemyBuff'),'display',B.pres?'block':'none');
  setT($('hintN'),'求救提示 x'+B.hintsLeft);if($('hintBtn').disabled!==(B.hintsLeft<=0))$('hintBtn').disabled=B.hintsLeft<=0;
  // 對話泡泡位置
  for(const bb of BUBS){bb.life-=FDT;const e=bb.ent;
    let top=e.set?IH(e.set.idle[0])*(e.base||1)*(e.size||1)*ds(e.y)*(e.kind&&e.kind!=='pres'?1.3:1):40;if(e.kind==='pres')top=IH(e.set.idle[0])*1.2*ds(e.y);
    const pp=(B&&MODE==='battle')?PROJ(e.x,e.y):{x:e.x,y:e.y};setS(bb.el,'left',Math.round(pp.x*2)+'px');setS(bb.el,'top',Math.round((pp.y-(e.z||0)-top)*2-4)+'px');
    if(bb.life<=0||(e.dead))bb.el.remove();}
  for(let i=BUBS.length-1;i>=0;i--)if(BUBS[i].life<=0||BUBS[i].ent.dead)BUBS.splice(i,1);
}
const BUBS=[];
function bubble(ent,text,cls,col){
  if(!text||!ent)return;
  for(let i=BUBS.length-1;i>=0;i--)if(BUBS[i].ent===ent){BUBS[i].el.remove();BUBS.splice(i,1);}
  // 畫面上最多同時兩個對話框：新的一出來，最舊的就收掉（大家輪流講，不會整排擋住角色）
  while(BUBS.length>=2){const o=BUBS.shift();o.el.remove();}
  if(!ent.set&&ent.type){const m={bean:'bean',cat:'cat',truck:'coach',robot:'robot',editor:'editor'}[ent.type];ent.set=SETS[m];ent.base=SUM_SCALE[m];}
  const el=document.createElement('div');el.className='bub '+(cls||'');el.textContent=text;if(col)el.style.setProperty('--pc',col);$('bubbles').appendChild(el);
  BUBS.push({el,ent,life:clamp(.9+text.length*.06,1.2,1.8)});
}
function clearBubbles(){BUBS.forEach(b=>b.el.remove());BUBS.length=0;}

// ---------- 輸入 ----------
function setupInput(){
  // 英雄自動戰鬥，只保留答題與支援的鍵盤快捷鍵
  addEventListener('keydown',e=>{KEYS[e.code]=true;
    if(MODE==='battle'&&B){const n={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Numpad1:0,Numpad2:1,Numpad3:2,Numpad4:3}[e.code];if(n!=null)answer(n);if(e.code==='KeyH')useHint();
      const sm={KeyZ:'cat',KeyX:'editor',KeyC:'bean',KeyV:'truck',KeyB:'robot'}[e.code];if(sm)useSupport(sm);}
    if(e.code==='Space')e.preventDefault();});
  addEventListener('keyup',e=>{KEYS[e.code]=false;});
  addEventListener('blur',()=>{for(const k in KEYS)KEYS[k]=false;});
  document.addEventListener('contextmenu',e=>e.preventDefault());
  // 第一次互動後才能播音樂
  const first=()=>{if(MODE==='title')AUDIO.bgm('title');removeEventListener('pointerdown',first);};
  addEventListener('pointerdown',first);
}

// ---------- 華麗特效（2026-12-22）：雪花魔法陣、彩色星光、連續答對升級、勝利煙火 ----------
// 全部用程式畫，沒有圖檔（不增加流量）。圖樣只在第一次用到時畫一次，之後每格只貼圖。
// 低特效（LOWFX=true）只留勝利煙火，流暢模式（LOWFX=2）完全不畫。
const FZ={sig:[],sp:[],fw:[],next:0,end:0,dark:0,lite:false};
const FZC=['#ff5a7a','#ffa53a','#ffe66a','#62f08c','#5ad0ff','#b98aff'];
const FZI={};
function fzMake(key,n,f){if(!FZI[key]){const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.translate(n/2,n/2);g.lineCap='round';f(g,n/2);FZI[key]=c;}return FZI[key];}
// 六角雪花的線條
function fzFlake(g,R,b){for(let i=0;i<6;i++){g.save();g.rotate(i*Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-R);for(let k=1;k<=b;k++){const y=-R*(.3+.6*k/(b+1)),w=R*.26*(1.15-k/(b+2));g.moveTo(-w,y-w*.75);g.lineTo(0,y);g.lineTo(w,y-w*.75);}g.stroke();g.restore();}}
// 地上的雪花魔法陣
const fzSigil=col=>fzMake('sig'+col,192,(g,h)=>{const r=g.createRadialGradient(0,0,0,0,0,h);r.addColorStop(0,col+'aa');r.addColorStop(.55,col+'33');r.addColorStop(.95,col+'00');g.fillStyle=r;g.fillRect(-h,-h,h*2,h*2);
  const ink=()=>{g.beginPath();g.arc(0,0,h*.86,0,7);g.stroke();g.beginPath();g.arc(0,0,h*.72,0,7);g.stroke();for(let i=0;i<24;i++){g.save();g.rotate(i*Math.PI/12);g.beginPath();g.moveTo(0,-h*.75);g.lineTo(0,-h*(i%2?.79:.83));g.stroke();g.restore();}fzFlake(g,h*.66,3);};
  g.shadowColor=col;g.shadowBlur=11;g.strokeStyle=col;g.lineWidth=5.5;ink();g.shadowBlur=0;g.strokeStyle='#ffffff';g.lineWidth=2;ink();});
// 四角星光、小雪花
const fzStar=col=>fzMake('st'+col,48,(g,h)=>{const r=g.createRadialGradient(0,0,0,0,0,h);r.addColorStop(0,col);r.addColorStop(.3,col+'66');r.addColorStop(1,col+'00');g.fillStyle=r;g.fillRect(-h,-h,h*2,h*2);g.fillStyle='#fff';g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,d=i%2?h*.13:h*.9;g.lineTo(Math.sin(a)*d,-Math.cos(a)*d);}g.fill();});
const fzDot=col=>fzMake('dt'+col,24,(g,h)=>{const r=g.createRadialGradient(0,0,0,0,0,h);r.addColorStop(0,'#ffffff');r.addColorStop(.3,col);r.addColorStop(1,col+'00');g.fillStyle=r;g.fillRect(-h,-h,h*2,h*2);});
const fzSnow=col=>fzMake('sn'+col,48,(g,h)=>{g.shadowColor=col;g.shadowBlur=6;g.strokeStyle=col;g.lineWidth=5;fzFlake(g,h*.78,2);g.shadowBlur=0;g.strokeStyle='#fff';g.lineWidth=2;fzFlake(g,h*.78,2);});
// 省量：低特效，或偵測到速度開始變慢（FZ.lite，見主迴圈）
const fzLite=()=>!!window.LOWFX||FZ.lite;
const fzOff=()=>!!window.LOWFX||!B; // 低特效、流暢模式：戰鬥中的華麗特效全關，速度和正式版一樣（只留勝利煙火）
const fzTier=()=>B.combo>=3?3:B.combo>=2?2:1; // 連續答對越多題越華麗
function fzSig(x,y,col,R,max,ent){if(fzOff())return;if(FZ.sig.length>=(fzLite()?4:7))FZ.sig.shift();FZ.sig.push({x,y,col,R,max,ent,age:0,dir:Math.random()<.5?1:-1});}
function fzSpark(o){const cap=fzLite()?14:42;if(FZ.sp.length>=cap)FZ.sp.shift();o.age=0;o.rot=rnd(0,6);o.vr=rnd(-5,5);FZ.sp.push(o);}
// 答對、集氣：腳下展開魔法陣，星光往上飄
function fzCharge(h,col,full){if(fzOff())return;fzSig(h.x,h.y,col,full?40:30,1,h);
  const n=fzLite()?1:full?4:3;for(let i=0;i<n;i++)fzSpark({x:h.x+rnd(-20,20),y:h.y+rnd(-5,5),z:rnd(0,14),vx:rnd(-6,6),vz:rnd(45,95),g:0,max:rnd(.6,1),r:rnd(5,9),img:fzStar(i%2?col:'#ffe66a')});}
// 必殺命中：大魔法陣＋彩色星光和雪花炸開（連續答對會變彩虹、變多）
function fzHit(t,p){if(fzOff())return;const k=fzTier(),top=IH(t.set.idle[0])*scl(t)*.5;
  fzSig(t.x,t.y,k>1?FZC[(B.stats.ok+t.slot*2)%6]:p.col,p.big?54+k*8:38,1.1+k*.15,null);
  const n=fzLite()?4:(p.big?6:4)+k*2;for(let i=0;i<n;i++){const a=i/n*6.283+rnd(-.2,.2),v=rnd(70,150)+k*14;fzSpark({x:t.x,y:t.y,z:top,vx:Math.cos(a)*v,vz:Math.sin(a)*v*.8+50,g:150,max:rnd(.8,1.4),r:rnd(6,10)+k,img:(i%2?fzStar:fzSnow)(k>1?FZC[i%6]:i%3?p.col:'#ffe66a')});}}
// 打倒大怪人：頭上放兩朵煙火
function fzKO(t){if(fzOff())return;const p=PROJ(t.x,t.y);fzSig(t.x,t.y,'#ffe66a',80,1.6,null);fzBurst(p.x,p.y-70,1);if(!fzLite())setTimeout(()=>fzBurst(p.x+rnd(-50,50),p.y-95,.8),260);}
// 煙火：一朵只畫兩筆，很省
function fzBurst(x,y,k){if(window.LOWFX===2)return;if(FZ.fw.length>=(fzLite()?2:5))return;const n=fzLite()?18:44,c=Math.floor(rnd(0,6)),pts=[];for(let i=0;i<n;i++){const a=i/n*6.283,q=(i%2?1:.6)*rnd(.9,1.06);pts.push([Math.cos(a)*q,Math.sin(a)*q,i%2]);}
  FZ.fw.push({x,y:Math.max(28,y),R:rnd(62,92)*(k||1),age:0,max:1.7,c1:FZC[c],c2:FZC[(c+2)%6],pts});}
function fzParty(ms){FZ.end=performance.now()+ms;FZ.next=0;}
function fzClear(){FZ.sig.length=FZ.sp.length=FZ.fw.length=0;FZ.end=FZ.dark=0;}
// 地面層（畫在角色後面）
function fzGround(t,dt){if(fzOff()||!FZ.sig.length&&B.combo<2)return;ctx.save();ctx.globalCompositeOperation='lighter';ctx.imageSmoothingEnabled=true;
  const put=(img,x,y,R,a,al)=>{ctx.save();ctx.globalAlpha=al;ctx.translate(x,y);ctx.scale(1,.42);ctx.rotate(a);ctx.drawImage(img,-R,-R,R*2,R*2);ctx.restore();};
  // 連續答對 2 題以上：英雄腳下一直有發亮的魔法陣，答錯就消失
  if(B.combo>=2&&B.phase==='fight'&&!fzLite())B.heroes.forEach((h,i)=>{if(!h.dead)put(fzSigil(B.combo>=3?FZC[(Math.floor(t*1.5)+i*2)%6]:'#ffe66a'),h.x,h.y,24+Math.sin(t*4+i)*2,t*.9,.5);});
  for(const s of FZ.sig){s.age+=dt;const k=s.age/s.max;if(k>=1)continue;const p=s.ent?s.ent:PROJ(s.x,s.y),g=1-Math.pow(1-Math.min(1,k*3.2),3);put(fzSigil(s.col),p.x,p.y,s.R*(.35+.65*g)*(1+k*.12),s.dir*(s.age*1.6+(1-g)*2),k<.6?.95:(1-k)/.4*.95);}
  FZ.sig=FZ.sig.filter(s=>s.age<s.max);ctx.restore();}
// 空中層（星光、雪花）
function fzAir(dt){if(fzOff()||!FZ.sp.length)return;ctx.save();ctx.globalCompositeOperation='lighter';ctx.imageSmoothingEnabled=true;
  for(const s of FZ.sp){s.age+=dt;const k=s.age/s.max;if(k>=1)continue;s.x+=s.vx*dt;s.vx*=.985;s.z+=s.vz*dt;s.vz-=s.g*dt;if(s.z<2){s.z=2;s.vz*=-.35;}s.rot+=s.vr*dt;const p=PROJ(s.x,s.y),r=s.r*(k<.15?k/.15:1)*(.8+.2*Math.sin(s.age*22));
    ctx.globalAlpha=k>.6?(1-k)/.4:1;ctx.translate(p.x,p.y-s.z);ctx.rotate(s.rot);ctx.drawImage(s.img,-r,-r,r*2,r*2);ctx.rotate(-s.rot);ctx.translate(-p.x,-p.y+s.z);}
  FZ.sp=FZ.sp.filter(s=>s.age<s.max);ctx.restore();}
// 天空層：柔軟的大雪花（所有畫面）、勝利煙火
const FZS=[...Array(8)].map(()=>({x:Math.random()*480,y:Math.random()*270,r:rnd(3,6.5),v:rnd(9,20),ph:rnd(0,7),rot:rnd(0,6)}));
function fzSky(t,dt){if(window.LOWFX===2)return;ctx.save();ctx.imageSmoothingEnabled=true;
  if(!fzLite()){const im=fzSnow('#bfe4ff');for(const f of FZS){f.y+=f.v*dt;f.x+=Math.sin(t*.6+f.ph)*8*dt;f.rot+=dt*.5;if(f.y>278){f.y=-8;f.x=Math.random()*W;}ctx.globalAlpha=.55;ctx.translate(f.x,f.y);ctx.rotate(f.rot);ctx.drawImage(im,-f.r,-f.r,f.r*2,f.r*2);ctx.rotate(-f.rot);ctx.translate(-f.x,-f.y);}}
  const now=performance.now(),okMode=MODE==='battle'||MODE==='result';if(!okMode)FZ.fw.length=FZ.end=FZ.dark=0;
  // 放煙火時背景慢慢變暗，煙火才看得清楚
  const res=MODE==='result';FZ.dark=clamp(FZ.dark+(res||now<FZ.end?dt*1.2:-dt*.8),0,res?.72:.5);if(FZ.dark>0){ctx.globalAlpha=FZ.dark;ctx.fillStyle='#060830';ctx.fillRect(-10,-10,W+20,H+20);}
  if(now<FZ.end&&now>FZ.next){FZ.next=now+(fzLite()?900:rnd(260,480));FZ.side=!FZ.side;fzBurst(FZ.side?rnd(30,200):rnd(280,450),rnd(48,135),1);}
  if(FZ.fw.length){ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
    for(const f of FZ.fw){f.age+=dt;const a=Math.min(f.age,f.max),k=a/f.max,at=q=>[f.R*(1-Math.exp(-3.4*q)),15*q*q],[r1,d1]=at(a),[r0,d0]=at(Math.max(0,a-.3-.25*k));
      if(a<.22){ctx.globalAlpha=1-a/.22;const g=30*(1+a*3);ctx.drawImage(fzStar(f.c1),f.x-g,f.y-g,g*2,g*2);}
      for(const o of [0,1]){ctx.beginPath();for(const p of f.pts)if(p[2]===o){ctx.moveTo(f.x+p[0]*r0,f.y+p[1]*r0+d0);ctx.lineTo(f.x+p[0]*r1,f.y+p[1]*r1+d1);}
        const al=k>.55?(1-k)/.45:1;ctx.globalAlpha=al*.8;ctx.strokeStyle=o?f.c1:f.c2;ctx.lineWidth=2.6;ctx.stroke();ctx.globalAlpha=al*(k>.5&&Math.floor(t*24)%2?.35:1);ctx.strokeStyle='#fffbe8';ctx.lineWidth=.8;ctx.stroke();
        if(!fzLite()&&a>.22){const im=fzDot(o?f.c1:f.c2),q=3.6*(1-k*.4);ctx.globalAlpha=al;for(const p of f.pts)if(p[2]===o)ctx.drawImage(im,f.x+p[0]*r1-q,f.y+p[1]*r1+d1-q,q*2,q*2);}}}
    FZ.fw=FZ.fw.filter(f=>f.age<f.max);}
  ctx.restore();}
// 讀取時就把圖樣畫好（一次畫一張），第一次出招才不會頓一下
{const cols=[...new Set([...FZC,...Object.values(ATK_COL)])],jobs=[];cols.forEach(k=>jobs.push(()=>fzSigil(k),()=>fzStar(k),()=>fzSnow(k),()=>fzDot(k)));jobs.push(()=>fzSnow('#bfe4ff'));const go=()=>{const j=jobs.shift();if(!j)return;try{j();}catch(e){}setTimeout(go,8);};setTimeout(go,50);}

// ---------- 主迴圈 ----------
// 自動偵測：戰鬥中連續 2 秒平均低於約 40fps，就切換成低特效模式（手機、平板常用）
const FPSM={t:0,n:0};
function setLowFx(on){window.LOWFX=on;const s=stage;if(s){s.classList.toggle('lowfx',!!on);s.classList.toggle('low2',on===2);}if(on===2&&window.VFX)VFX.clear();try{localStorage.setItem('xwb_lowfx_20261223-fancy93',on===2?'2':on?'1':'0');}catch(e){}}
try{const v=localStorage.getItem('xwb_lowfx_20261223-fancy93');if(v==='1')window.LOWFX=true;if(v==='2')window.LOWFX=2;}catch(e){}
// 防當機：任何一個小錯誤都不能讓整個遊戲停住。錯誤記在 localStorage（xwb_errs），方便之後查原因
const ERRLOG=[];
function logErr(where,e){try{const s=new Date().toISOString().slice(5,19)+' '+where+' '+(e&&e.message||e)+' '+((e&&e.stack)||'').split('\n').slice(1,3).join(' ').replace(/\s+/g,' ').slice(0,200);
  if(ERRLOG.length&&ERRLOG[ERRLOG.length-1].slice(15)===s.slice(15))return;ERRLOG.push(s);console.warn('[xwb]',s);
  const old=JSON.parse(localStorage.getItem('xwb_errs')||'[]');old.push(window.BUILD+' '+s);localStorage.setItem('xwb_errs',JSON.stringify(old.slice(-30)));}catch(_){}}
addEventListener('error',e=>logErr('win',e.error||e.message));
addEventListener('unhandledrejection',e=>logErr('promise',e.reason));
// 效能：最多每秒 60 幀。90／120Hz 的手機螢幕原本會畫到 2 倍次數，顯示卡負擔加倍
let nextFrameT=0,FDT=1/60; // FDT：這一幀實際經過的秒數（對話框、光圈的倒數用，慢的平板才不會停太久）
function loop(ts){
  requestAnimationFrame(loop); // 先排下一幀：就算這一幀出錯，下一幀還是會跑
  if(ts<nextFrameT-4)return;
  const gap=window.LOWFX===2?1000/30:1000/60;nextFrameT=ts-nextFrameT>50?ts+gap:nextFrameT+gap;
  const raw=(ts-lastT)/1000||0,dt=Math.min(.05,raw);lastT=ts;FDT=Math.min(.1,raw)||1/60;
  // 戰鬥中 2 秒內平均低於約 48fps，或卡頓（一幀超過 0.06 秒）出現 5 次以上，就自動切換成低特效模式
  if(MODE==='battle'&&B&&B.phase==='fight'&&!document.hidden&&window.LOWFX!==2&&raw>0&&raw<1&&(B.fT=(B.fT||0)+raw)>1.5){FPSM.t+=raw;FPSM.n++;if(raw>.06)FPSM.slow=(FPSM.slow||0)+1;if(FPSM.t>=2){if(FPSM.n/FPSM.t<22&&FPSM.slow/FPSM.n>.6)setLowFx(2); /* 大部分的格子都很慢（不是只頓一下）→ 不用一級一級降，直接進流暢模式 */else if(!window.LOWFX){if(FPSM.t/FPSM.n>1/54||FPSM.slow>=2)FZ.lite=true; /* 開始變慢：先收掉華麗特效 */if(FPSM.t/FPSM.n>1/48||FPSM.slow>=5)setLowFx(true);}else{FPSM.bad=FPSM.t/FPSM.n>1/38||FPSM.slow>=8?(FPSM.bad||0)+1:0;if(FPSM.bad>=2)setLowFx(2);} /* 低特效還是慢（連續 4 秒低於 38fps）→ 流暢模式 */FPSM.t=FPSM.n=FPSM.slow=0;}}
  try{if(!document.hidden&&MODE==='battle')update(dt);}catch(e){logErr('update',e);}
  try{render();}catch(e){logErr('render',e);try{for(let i=0;i<30;i++)ctx.restore();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}catch(_){}}
  try{hud();}catch(e){logErr('hud',e);}
}

buildSprites();buildBG();AUDIO.init();setupInput();
if(window.LOADER)LOADER.progress(96);
loadPX().then(()=>{buildSets();setupMenus();refreshSel();requestAnimationFrame(loop);window.GAME_OK=true;
  // 圖、字型、特效和 3D 場地都準備好才進標題畫面（各有時間上限，不會卡住）；先準備好，第一場開打才不會頓
  const imgs=[BGIMG,FLOGO],t0=performance.now(),flow=window.LOWFX===2,until=(ok,ms)=>new Promise(r=>{const f=()=>ok()||performance.now()-t0>ms?r():setTimeout(f,80);f();});
  Promise.all([...imgs.map(i=>i.complete?1:new Promise(r=>{i.addEventListener('load',r);i.addEventListener('error',r);setTimeout(r,8000);})),Promise.race([window.FONTS_OK||1,new Promise(r=>setTimeout(r,4000))]),until(()=>!window.STAGE3D||STAGE3D.warm,6000),until(()=>!window.VFX||VFX.warm||flow,7000)]).then(()=>{if(window.LOADER)LOADER.ready();if(!BGIMG.src)setTimeout(()=>{BGIMG.src=BGSRC;},3000);});});
