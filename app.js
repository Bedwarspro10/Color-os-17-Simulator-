/* OplusUI 17 — home screen logic */
window.OUI=window.OUI||{state:'aod'};
(()=>{
const LANG='en'; // 'zh' | 'en'
const T={
 zh:{highlights:'亮点功能',suggest:'小布建议',useXiaobu:'用小布',wk:['周日','周一','周二','周三','周四','周五','周六'],
  apps:{weather:'天气',calc:'计算器',shot:'截屏',store:'Play 商店',games:'游戏中心',themes:'主题商店',settings:'设置',wallet:'钱包',video:'视频',notes:'便签',gallery:'相册',phone:'电话',messages:'信息',browser:'浏览器',camera:'相机'}},
 en:{highlights:'Highlights',suggest:'Breeno Suggests',useXiaobu:'Ask Breeno',wk:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],
  apps:{store:'Play Store',games:'Game Center',themes:'Theme Store',settings:'Settings',wallet:'Wallet',video:'Videos',notes:'Notes',gallery:'Photos',phone:'Phone',messages:'Messages',browser:'Browser',camera:'Camera',weather:'Weather',calc:'Calculator',shot:'Screenshot'}}
}[LANG];
const $=s=>document.querySelector(s);
const GRID=['store','games','themes','settings','wallet','video','notes','gallery'];
const GRID2=['weather','calc','shot'];
const DOCK=['phone','messages','browser','camera'];

document.querySelectorAll('[data-t]').forEach(e=>e.textContent=T[e.dataset.t]);
document.documentElement.lang=LANG==='zh'?'zh-CN':'en';

const mk=(id,label)=>{const c=document.createElement('div');c.className='cell';c.dataset.id=id;
  c.innerHTML=`<i class="ico">${ICONS[id]}</i>${label?`<span>${label}</span>`:''}`;return c};

/* clock + date */
function tick(){
  const d=new Date(),hm=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
  $('#sbClock').textContent=(d.getHours()%12||12)+':'+String(d.getMinutes()).padStart(2,'0');
  let lunar='';
  if(LANG==='zh'){try{
    const p=Object.fromEntries(new Intl.DateTimeFormat('zh-u-ca-chinese',{month:'long',day:'numeric'}).formatToParts(d).map(x=>[x.type,x.value]));
    const n=parseInt(p.day),ch='零一二三四五六七八九十',dn=n<=10?'初'+(n==10?'十':ch[n]):n<20?'十'+ch[n-10]:n==20?'二十':n<30?'廿'+ch[n-20]:'三十';
    lunar=' '+p.month+dn;}catch(e){}}
}
tick();setInterval(tick,1000);

/* battery (read-only host value when available) */
if(navigator.getBattery)navigator.getBattery().then(b=>{const u=()=>$('#battPct').textContent=Math.round(b.level*100);u();b.addEventListener('levelchange',u)});

/* fit to viewport */
const root=document.documentElement,W=360;
function fit(){
  const vw=innerWidth,vh=innerHeight,mobile=vw<=520||matchMedia('(display-mode: standalone)').matches&&vw<=700;
  document.body.classList.toggle('framed',!mobile);
  if(mobile){let s=vw/W,H=vh/s;if(H<740){s=vh/740;H=740}H=Math.min(900,H);root.style.setProperty('--s',s);root.style.setProperty('--H',H+'px');root.style.setProperty('--k',Math.max(0,840-H)+'px');}
  else{const H=840,s=Math.min((vh-60)/H,1.2);root.style.setProperty('--H',H+'px');root.style.setProperty('--k','0px');root.style.setProperty('--s',s)}
}
addEventListener('resize',fit);fit();

/* app open / close — one spring drives everything: [open progress 0..100, gesture-shrink 0..100]
   the window grows out of the icon (rounded clip), the icon glides to centre while the content fades in,
   and the home recedes with a cheap scale+dim (no blur) so it stays smooth. Fully interruptible. */
const layer=$('#appLayer');let cur=null;
const sc=()=>parseFloat(getComputedStyle(root).getPropertyValue('--s'))||1;
const num=v=>parseFloat(getComputedStyle(root).getPropertyValue(v));
const APPCOL={store:'#fff',games:'#f5f6fa',themes:'#fff',settings:'#2b2e38',wallet:'#f4f5f9',video:'#fff',notes:'#ffc233',gallery:'#3d8bff',phone:'#22c065',messages:'#22c065',browser:'#fff',camera:'#1a1b20',weather:'#3d8bff',calc:'#2a2d36',shot:'#3a86ff'};
const scr=$('#screen');
const HOME=$('#home'),WALL=$('#wallpaper'),LC=$('#lClock');
const clearRecede=()=>{HOME.style.scale='';HOME.style.opacity='';WALL.style.filter='';LC.style.opacity='';$('#lDate').style.opacity=''};
const cl01=v=>Math.max(0,Math.min(1,v));
function paint(win,p){
  const G=win._g,q=Math.min(1.05,Math.max(0,p[0]/100)),gg=cl01(p[1]/100),k=Math.max(0,1-q),qq=cl01(q);
  win.style.clipPath=`inset(${G.y*k}px ${(G.Wd-G.x-G.w)*k}px ${(G.Hd-G.y-G.h)*k}px ${G.x*k}px round ${G.rad*k+G.devRad*(1-k)+gg*34}px)`;
  win.style.transform=gg?`translateY(${-gg*34}px) scale(${1-gg*.24})`:'';
  /* icon glides from its home position to the centre while growing, then hands over to the content */
  const dx=(G.Wd/2-(G.x+G.w/2))*qq,dy=(G.cy-(G.y+G.h/2))*qq,s=1+(G.big/G.w-1)*qq;
  win._sp_el.style.transform=`translate(${dx}px,${dy}px) scale(${s})`;
  win._sp_el.style.opacity=1-cl01((qq-.8)/.18);win._bi.style.opacity=cl01((qq-.8)/.18);
  win._in.style.opacity=cl01((qq-.42)/.38);win._in.style.transform=`scale(${.92+.08*cl01((qq-.42)/.5)})`;
  const ap=qq*(1-gg*.85);
  HOME.style.scale=(1-ap*.06).toFixed(4);HOME.style.opacity=(1-ap*.7).toFixed(3);WALL.style.filter=`brightness(${(1-ap*.25).toFixed(3)})`;
  const co=Math.max(0,1-ap*1.8).toFixed(3);LC.style.opacity=co;$('#lDate').style.opacity=co;
}
function openApp(cell){
  if(cur||OUI.state!=='home'||(OUI.moved&&OUI.moved()))return;
  const id=cell.dataset.id,ico=cell.querySelector('.ico'),r=ico.getBoundingClientRect(),sr=$('#screen').getBoundingClientRect(),s=sc(),Wd=360,Hd=num('--H');
  const x=(r.left-sr.left)/s,y=(r.top-sr.top)/s,w=r.width/s,h=r.height/s,rad=w*.27;
  const isSet=id==='settings'&&OUI.Settings;
  const win=document.createElement('div');win.className='appwin';win.style.background=isSet?OUI.Settings.bg():(APPCOL[id]||'#fff');
  const dark=['settings','calc','camera'].includes(id);
  win.innerHTML=`<i class="splash ico" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${ICONS[id]}</i>`+(isSet?`<div class="inner st-host"><i class="big" style="display:none"></i></div>`:`<div class="inner${dark?' dk':''}"><i class="ico big">${ICONS[id]}</i><h2>${T.apps[id]}</h2><p>OplusUI 17</p></div>`);
  win._sp_el=win.querySelector('.splash');win._in=win.querySelector('.inner');win._bi=win.querySelector('.inner .big');
  win._g={x,y,w,h,rad,Wd,Hd,devRad:document.body.classList.contains('framed')?46:0,cy:260+48,big:96};
  layer.append(win);layer.style.pointerEvents='auto';cur=win;if(isSet)OUI.Settings.mount(win._in);
  scr.classList.add('appv');scr.style.setProperty('--apd','0s');
  const sp=win._sp=new OUI.Sp(2,p=>paint(win,p),250,.93);sp.set([0,0]);sp.to([100,0]);
  sp.done=()=>{if(cur===win){win._ready=true}};
  $('#handleZone').classList.add('dark');
  if(isSet)OUI.Settings.onOpen();
}
function closeApp(){
  if(!cur)return;const win=cur;cur=null;win._ready=false;
  if(OUI.Settings&&win._in.classList.contains('st-host'))OUI.Settings.onClose();
  const sp=win._sp;sp.k=230;sp.z=.95;
  sp.done=()=>{win.remove();if(!cur){layer.style.pointerEvents='none';scr.classList.remove('appv');clearRecede()}};
  sp.to([0,0]);
  $('#handleZone').classList.remove('dark');
}
OUI.closeApp=closeApp;OUI.hasApp=()=>!!cur;OUI.openApp=openApp;OUI.mk=mk;OUI.T=T;OUI.APPS={GRID,GRID2,DOCK};

/* gesture handle: drag up (interactive) */
const hz=$('#handleZone');let y0=null,dp=0,t0=0;
hz.addEventListener('pointerdown',e=>{y0=e.clientY;dp=0;t0=performance.now();hz.setPointerCapture(e.pointerId);hz.classList.add('drag')});
hz.addEventListener('pointermove',e=>{if(y0==null)return;dp=Math.max(0,Math.min(1,(y0-e.clientY)/sc()/240));
  if(cur&&cur._ready)cur._sp.set([100,dp*100]);
  else if(OUI.ccOpen&&OUI.ccDrag)OUI.ccDrag(dp)});
const end=()=>{if(y0==null)return;const fast=dp>.06&&performance.now()-t0<220;
  if(cur&&cur._ready){if(dp>.12||fast)closeApp();else cur._sp.to([100,0],{k:320,z:.8})}
  else if(OUI.ccOpen){if(dp>.15||fast)OUI.closeCC();else OUI.ccDrag(0,true)}
  y0=null;hz.classList.remove('drag')};
hz.addEventListener('pointerup',end);hz.addEventListener('pointercancel',end);
addEventListener('keydown',e=>{if(e.key==='Escape'&&cur&&OUI.Settings&&cur._in.classList.contains('st-host')&&OUI.Settings.back())return;if(e.key==='Escape'||e.key==='Home')closeApp()});

if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
