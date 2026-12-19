/* OplusUI 17 — home screen logic */
(()=>{
const LANG='zh'; // 'zh' | 'en'
const T={
 zh:{highlights:'亮点功能',suggest:'小布建议',useXiaobu:'用小布',wk:['周日','周一','周二','周三','周四','周五','周六'],
  apps:{store:'软件商店',games:'游戏中心',themes:'主题商店',settings:'设置',wallet:'钱包',video:'视频',notes:'便签',gallery:'相册',phone:'电话',messages:'信息',browser:'浏览器',camera:'相机'}},
 en:{highlights:'Highlights',suggest:'Breeno Tips',useXiaobu:'Ask Breeno',wk:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],
  apps:{store:'App Market',games:'Game Center',themes:'Theme Store',settings:'Settings',wallet:'Wallet',video:'Video',notes:'Notes',gallery:'Photos',phone:'Phone',messages:'Messages',browser:'Browser',camera:'Camera'}}
}[LANG];
const $=s=>document.querySelector(s);
const GRID=['store','games','themes','settings','wallet','video','notes','gallery'];
const DOCK=['phone','messages','browser','camera'];

document.querySelectorAll('[data-t]').forEach(e=>e.textContent=T[e.dataset.t]);
document.documentElement.lang=LANG==='zh'?'zh-CN':'en';

const mk=(id,label)=>{const c=document.createElement('div');c.className='cell';c.dataset.id=id;
  c.innerHTML=`<i class="ico">${ICONS[id]}</i>${label?`<span>${label}</span>`:''}`;c.addEventListener('click',()=>openApp(c));return c};
GRID.forEach(id=>$('#grid').append(mk(id,T.apps[id])));
DOCK.forEach(id=>$('#dock').append(mk(id,'')));
['xmsg','xcircle','xplay','xcube'].forEach(id=>{const i=document.createElement('i');i.className='ico';i.innerHTML=ICONS[id];$('#miniGrid').append(i)});

/* clock + date */
function tick(){
  const d=new Date(),hm=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
  $('#sbClock').textContent=hm;$('#bigClock').textContent=hm;
  let lunar='';
  if(LANG==='zh'){try{
    const p=Object.fromEntries(new Intl.DateTimeFormat('zh-u-ca-chinese',{month:'long',day:'numeric'}).formatToParts(d).map(x=>[x.type,x.value]));
    const n=parseInt(p.day),ch='零一二三四五六七八九十',dn=n<=10?'初'+(n==10?'十':ch[n]):n<20?'十'+ch[n-10]:n==20?'二十':n<30?'廿'+ch[n-20]:'三十';
    lunar=' '+p.month+dn;}catch(e){}}
  $('#dateLine').textContent=LANG==='zh'?`${d.getMonth()+1}月${d.getDate()}日 ${T.wk[d.getDay()]}${lunar}`:`${d.toLocaleDateString('en',{month:'short',day:'numeric'})} ${T.wk[d.getDay()]}`;
}
tick();setInterval(tick,1000);

/* battery (read-only host value when available) */
if(navigator.getBattery)navigator.getBattery().then(b=>{const u=()=>$('#battPct').textContent=Math.round(b.level*100);u();b.addEventListener('levelchange',u)});

/* fit to viewport */
const root=document.documentElement,W=360;
function fit(){
  const vw=innerWidth,vh=innerHeight,mobile=vw<=520||matchMedia('(display-mode: standalone)').matches&&vw<=700;
  document.body.classList.toggle('framed',!mobile);
  if(mobile){const s=vw/W;root.style.setProperty('--s',s);const H=Math.max(700,Math.min(900,vh/s));root.style.setProperty('--H',H+'px');root.style.setProperty('--k',Math.max(0,840-H)+'px');}
  else{const H=840,s=Math.min((vh-60)/H,1.2);root.style.setProperty('--H',H+'px');root.style.setProperty('--k','0px');root.style.setProperty('--s',s)}
}
addEventListener('resize',fit);fit();

/* app open / close */
const layer=$('#appLayer');let cur=null;
const sc=()=>parseFloat(getComputedStyle(root).getPropertyValue('--s'))||1;
function openApp(cell){
  if(cur)return;
  const id=cell.dataset.id,ico=cell.querySelector('.ico'),r=ico.getBoundingClientRect(),sr=$('#screen').getBoundingClientRect(),s=sc();
  const x=(r.left-sr.left)/s,y=(r.top-sr.top)/s,w=r.width/s,h=r.height/s;
  const win=document.createElement('div');win.className='appwin';
  Object.assign(win.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px',borderRadius:'17px'});
  win.innerHTML=`<div class="iconfill">${ICONS[id]}</div><div class="inner"><i class="ico big">${ICONS[id]}</i><h2>${T.apps[id]}</h2><p>OplusUI 17</p></div>`;
  layer.append(win);layer.style.pointerEvents='auto';
  win._from={x,y,w,h};cur=win;
  win.getBoundingClientRect();
  requestAnimationFrame(()=>{win.classList.add('open');Object.assign(win.style,{left:0,top:0,width:'var(--W)',height:'var(--H)',borderRadius:'0px'});$('#home').classList.add('away');$('#handleZone').classList.add('dark')});
}
function closeApp(){
  if(!cur)return;const win=cur,f=win._from;cur=null;
  win.classList.remove('open');
  Object.assign(win.style,{left:f.x+'px',top:f.y+'px',width:f.w+'px',height:f.h+'px',borderRadius:'17px'});
  $('#home').classList.remove('away');$('#handleZone').classList.remove('dark');
  setTimeout(()=>{win.style.opacity=0},180);
  setTimeout(()=>{win.remove();layer.style.pointerEvents='none'},480);
}

/* gesture handle: swipe up = home */
const hz=$('#handleZone');let y0=null;
hz.addEventListener('pointerdown',e=>{y0=e.clientY;hz.setPointerCapture(e.pointerId);hz.classList.add('drag')});
hz.addEventListener('pointermove',e=>{if(y0==null)return;if(y0-e.clientY>40*1){y0=null;hz.classList.remove('drag');closeApp()}});
const end=()=>{if(y0!=null&&cur)closeApp();y0=null;hz.classList.remove('drag')};
hz.addEventListener('pointerup',end);hz.addEventListener('pointercancel',()=>{y0=null;hz.classList.remove('drag')});
addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='Home')closeApp()});

if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
