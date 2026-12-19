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
  c.innerHTML=`<i class="ico">${ICONS[id]}</i>${label?`<span>${label}</span>`:''}`;c.addEventListener('click',()=>openApp(c));return c};
GRID.forEach(id=>$('#grid').append(mk(id,T.apps[id])));
GRID2.forEach(id=>$('#grid2').append(mk(id,T.apps[id])));
DOCK.forEach(id=>$('#dock').append(mk(id,'')));
['xmsg','xcircle','xplay','xcube'].forEach(id=>{const i=document.createElement('i');i.className='ico';i.innerHTML=ICONS[id];$('#miniGrid').append(i)});

/* clock + date */
function tick(){
  const d=new Date(),hm=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
  $('#sbClock').textContent=(d.getHours()%12||12)+':'+String(d.getMinutes()).padStart(2,'0');$('#bigClock').textContent=hm;
  let lunar='';
  if(LANG==='zh'){try{
    const p=Object.fromEntries(new Intl.DateTimeFormat('zh-u-ca-chinese',{month:'long',day:'numeric'}).formatToParts(d).map(x=>[x.type,x.value]));
    const n=parseInt(p.day),ch='零一二三四五六七八九十',dn=n<=10?'初'+(n==10?'十':ch[n]):n<20?'十'+ch[n-10]:n==20?'二十':n<30?'廿'+ch[n-20]:'三十';
    lunar=' '+p.month+dn;}catch(e){}}
  $('#dateLine').textContent=LANG==='zh'?`${d.getMonth()+1}月${d.getDate()}日 ${T.wk[d.getDay()]}${lunar}`:`${T.wk[d.getDay()]}, ${d.toLocaleDateString('en',{month:'short',day:'numeric'})}`;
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

/* app open / close — WAAPI, clip-path morph from the icon */
const layer=$('#appLayer');let cur=null;
const sc=()=>parseFloat(getComputedStyle(root).getPropertyValue('--s'))||1;
const num=v=>parseFloat(getComputedStyle(root).getPropertyValue(v));
const APPCOL={store:'#fff',games:'#f5f6fa',themes:'#fff',settings:'#2b2e38',wallet:'#f4f5f9',video:'#fff',notes:'#ffc233',gallery:'#3d8bff',phone:'#22c065',messages:'#22c065',browser:'#fff',camera:'#1a1b20',weather:'#3d8bff',calc:'#2a2d36',shot:'#3a86ff'};
const FULL='inset(0px 0px 0px 0px round 0px)';
const OPEN_E='cubic-bezier(.16,1,.3,1)',CLOSE_E='cubic-bezier(.32,.72,0,1)';
const scr=$('#screen');
const OPEN_E2='cubic-bezier(.22,.92,.2,1)',CLOSE_E2='cubic-bezier(.3,.85,.25,1)';
function bgTo(v,dur){scr.style.setProperty('--apd',dur+'s');scr.style.setProperty('--ap',v)}
let bgT=0;
function openApp(cell){
  if(cur||OUI.state!=='home'||(OUI.moved&&OUI.moved()))return;
  const id=cell.dataset.id,ico=cell.querySelector('.ico'),r=ico.getBoundingClientRect(),sr=$('#screen').getBoundingClientRect(),s=sc(),Wd=360,Hd=num('--H');
  const x=(r.left-sr.left)/s,y=(r.top-sr.top)/s,w=r.width/s,h=r.height/s,rad=w*.27;
  const from=`inset(${y}px ${Wd-x-w}px ${Hd-y-h}px ${x}px round ${rad}px)`;
  const win=document.createElement('div');win.className='appwin';win.style.background=APPCOL[id]||'#fff';
  const dark=['settings','calc','camera'].includes(id);
  win.innerHTML=`<i class="splash ico" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${ICONS[id]}</i><div class="inner${dark?' dk':''}"><i class="ico big">${ICONS[id]}</i><h2>${T.apps[id]}</h2><p>OplusUI 17</p></div>`;
  layer.append(win);layer.style.pointerEvents='auto';
  win._from=from;win._icon={x,y,w,h};cur=win;
  const sp=win.querySelector('.splash'),inn=win.querySelector('.inner');
  const A=[win.animate([{clipPath:from},{clipPath:FULL}],{duration:540,easing:OPEN_E2,fill:'both'}),
   /* little "jump" as it lands */
   win.animate([{scale:1},{scale:1.028,offset:.58},{scale:1}],{duration:640,easing:'ease-out'}),
   sp.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.5)'}],{duration:300,delay:40,easing:'ease-out',fill:'both'}),
   inn.animate([{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'none'}],{duration:340,delay:170,easing:'ease-out',fill:'both'})];
  A[0].onfinish=()=>{if(cur===win){A.forEach(a=>a.cancel());win.style.clipPath=FULL;sp.style.opacity=0;inn.style.opacity=1;win._ready=true}};
  clearTimeout(bgT);scr.classList.add('appv');bgTo(1,.55);
  $('#handleZone').classList.add('dark');
}
function closeApp(){
  if(!cur)return;const win=cur;cur=null;
  const sp=win.querySelector('.splash'),inn=win.querySelector('.inner');
  /* read the live (mid-animation or mid-drag) state so closing never snaps */
  const cs=getComputedStyle(win),curC=cs.clipPath==='none'?FULL:cs.clipPath,curT=cs.transform,curS=cs.scale==='none'?'1':cs.scale,io=getComputedStyle(inn).opacity;
  win.getAnimations({subtree:true}).forEach(a=>a.cancel());
  win.style.transform='';win.style.clipPath='';sp.style.opacity='';inn.style.opacity='';win._ready=false;
  win.animate([{clipPath:curC,transform:curT,scale:curS},{clipPath:win._from,transform:'none',scale:1}],{duration:480,easing:CLOSE_E2,fill:'forwards'});
  inn.animate([{opacity:io},{opacity:0}],{duration:160,easing:'ease-in',fill:'forwards'});
  sp.animate([{opacity:0,transform:'scale(1.4)'},{opacity:1,transform:'scale(1)'}],{duration:260,delay:150,easing:'ease-out',fill:'forwards'});
  bgTo(0,.5);bgT=setTimeout(()=>scr.classList.remove('appv'),560);
  $('#handleZone').classList.remove('dark');
  setTimeout(()=>{win.remove();layer.style.pointerEvents='none'},520);
}
OUI.closeApp=closeApp;OUI.hasApp=()=>!!cur;

/* gesture handle: drag up (interactive) */
const hz=$('#handleZone');let y0=null,dp=0,t0=0;
hz.addEventListener('pointerdown',e=>{y0=e.clientY;dp=0;t0=performance.now();hz.setPointerCapture(e.pointerId);hz.classList.add('drag')});
hz.addEventListener('pointermove',e=>{if(y0==null)return;dp=Math.max(0,Math.min(1,(y0-e.clientY)/sc()/240));
  if(cur&&cur._ready){cur.style.transform=`translateY(${-dp*34}px) scale(${1-dp*.24})`;cur.style.clipPath=`inset(0px 0px 0px 0px round ${dp*34}px)`;scr.style.setProperty('--apd','0s');scr.style.setProperty('--ap',1-dp*.85)}
  else if(OUI.ccOpen&&OUI.ccDrag)OUI.ccDrag(dp)});
const end=()=>{if(y0==null)return;const fast=dp>.06&&performance.now()-t0<220;
  if(cur&&cur._ready){if(dp>.12||fast)closeApp();else{const w=cur;w.animate([{transform:w.style.transform,clipPath:w.style.clipPath},{transform:'none',clipPath:FULL}],{duration:300,easing:OPEN_E});w.style.transform='';w.style.clipPath=FULL;bgTo(1,.3)}}
  else if(OUI.ccOpen){if(dp>.15||fast)OUI.closeCC();else OUI.ccDrag(0,true)}
  y0=null;hz.classList.remove('drag')};
hz.addEventListener('pointerup',end);hz.addEventListener('pointercancel',end);
addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='Home')closeApp()});

if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
