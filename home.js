/* OplusUI 17 — home screen engine
   grid layout · spring physics · long-press menu · resize handles · drag & drop · live clock morph */
(()=>{
const OUI=window.OUI,T=OUI.T;
const $=s=>document.querySelector(s),scr=$('#screen'),home=$('#home'),track=$('#track'),dockEl=$('#dock'),fl=$('#fl'),scrim=$('#scrim'),
  lc=$('#lClock'),ld=$('#lDate'),pdots=$('#pdots'),rzbar=$('#rzbar');
const W=360,GX=6,CWD=87,PITCH=98,CELLH=77,GY0=72,IX=6,IY=4;
const num=v=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue(v));
const sc=()=>num('--s')||1;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const KEY='oplus17-home-v2',TKEY='oplus17-theme';

/* ───────── spring engine (interruptible, keeps velocity) ───────── */
const act=new Set();let raf=0,lt=0;
function frame(t){
  const dt=Math.min(1/30,Math.max(.001,(t-lt)/1000));lt=t;
  act.forEach(s=>{
    const sub=2,h=dt/sub,c=2*s.z*Math.sqrt(s.k);
    for(let q=0;q<sub;q++)for(let i=0;i<s.n;i++){const x=s.p[i]-s.t[i];s.v[i]+=(-s.k*x-c*s.v[i])*h;s.p[i]+=s.v[i]*h}
    let still=true;
    for(let i=0;i<s.n;i++)if(Math.abs(s.p[i]-s.t[i])>.08||Math.abs(s.v[i])>.6){still=false;break}
    if(still){s.p=s.t.slice();s.v.fill(0);act.delete(s);s.on=false;s.fn(s.p);const d=s.done;s.done=null;d&&d()}
    else s.fn(s.p);
  });
  raf=act.size?requestAnimationFrame(frame):0;
}
class Sp{
  constructor(n,fn,k=220,z=.8){Object.assign(this,{n,fn,k,z,p:Array(n).fill(0),v:Array(n).fill(0),t:Array(n).fill(0),on:false,ready:false,done:null})}
  set(p){this.p=p.slice();this.t=p.slice();this.v.fill(0);this.ready=true;this.fn(this.p)}
  to(t,o){
    if(!this.ready){this.set(t);return}
    if(o){if(o.k)this.k=o.k;if(o.z)this.z=o.z}
    this.t=t.slice();
    if(!this.on){this.on=true;act.add(this);if(!raf){lt=performance.now();raf=requestAnimationFrame(frame)}}
  }
}

OUI.Sp=Sp;
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('dragstart',e=>e.preventDefault());
/* ───────── model ───────── */
const KINDS={app:[[1,1],[2,1],[2,2]],clock:[[4,1],[2,2],[4,2],[4,3]],wgtL:[[2,1],[2,2],[4,2]],wgtR:[[4,1],[2,2],[4,2]]};
let items=[],dock=[],pages=1,cur=0,pxv=0,ROWS=6,theme='dark',clockIt=null,dragBox=null;
const calcRows=()=>Math.max(4,Math.floor((num('--H')-182-CELLH-GY0)/PITCH)+1);
const hit=(o,page,c,r,w,h)=>o.page===page&&o.c<c+w&&o.c+o.w>c&&o.r<r+h&&o.r+o.h>r;
const free=(it,c,r,w,h,page)=>c>=0&&r>=0&&c+w<=4&&r+h<=ROWS&&!items.some(o=>o!==it&&!o.drag&&hit(o,page,c,r,w,h));
/* push-aside planning: only 1x1 app icons may be displaced by a bigger/moved item */
function plan(it,c,r,w,h,page=it.page){
  if(c<0||r<0||c+w>4||r+h>ROWS)return null;
  const hits=items.filter(o=>o!==it&&!o.drag&&hit(o,page,c,r,w,h));
  return hits.some(o=>!(o.kind==='app'&&o.w===1&&o.h===1))?null:hits;
}
function displace(it,hits,origin){
  hits.forEach(d=>{
    const others=items.filter(o=>o!==d&&!o.drag);let spot=null;
    if(origin&&hits.length===1&&origin.page===it.page&&!others.some(o=>hit(o,origin.page,origin.c,origin.r,1,1)))spot={c:origin.c,r:origin.r,page:origin.page};
    if(!spot){let bd=1e9;for(let r=0;r<ROWS;r++)for(let c=0;c<4;c++){if(others.some(o=>hit(o,d.page,c,r,1,1)))continue;const q=(c-d.c)**2+(r-d.r)**2;if(q<bd){bd=q;spot={c,r,page:d.page}}}}
    if(spot){d.c=spot.c;d.r=spot.r;d.page=spot.page}else autoplace(d,others,d.page+1);
    pages=Math.max(pages,d.page+1);place(d);
  });
  renderDots();
}
function autoplace(it,list,from=0){
  for(let p=from;p<40;p++)for(let r=0;r+it.h<=ROWS;r++)for(let c=0;c+it.w<=4;c++)
    if(!list.some(o=>hit(o,p,c,r,it.w,it.h))){it.page=p;it.c=c;it.r=r;return true}
  return false;
}
function normalize(){
  const placed=[];
  for(const it of items){
    it.h=Math.min(it.h,ROWS);
    const ok=it.c>=0&&it.r>=0&&it.page>=0&&it.c+it.w<=4&&it.r+it.h<=ROWS&&!placed.some(o=>hit(o,it.page,it.c,it.r,it.w,it.h));
    if(!ok)autoplace(it,placed,Math.max(0,it.page||0));
    placed.push(it);
  }
  pages=Math.max(1,...items.map(i=>i.page+1));
}
function defaults(){
  const L=[];let n=0;const add=(kind,app,w,h)=>L.push({id:'i'+(n++),kind,app,w,h,page:0,c:-1,r:-1});
  add('clock',null,4,2);add('wgtL',null,2,2);add('wgtR',null,2,2);
  OUI.APPS.GRID.concat(OUI.APPS.GRID2).forEach(a=>add('app',a,1,1));
  return L;
}
const isIcon=it=>it.kind==='app'&&it.w===1&&it.h===1;
function boxRect(it,c=it.c,r=it.r){
  const x=GX+c*CWD,y=GY0+r*PITCH,w=it.w*CWD,h=(it.h-1)*PITCH+CELLH;
  return isIcon(it)?{x,y,w,h}:{x:x+IX,y:y-IY,w:w-2*IX,h:h+2*IY};
}
function save(){try{localStorage.setItem(KEY,JSON.stringify({items:items.map(({id,kind,app,page,c,r,w,h})=>({id,kind,app,page,c,r,w,h})),dock:dock.map(d=>d.app)}))}catch(e){}}
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&Array.isArray(d.items))return d}catch(e){}return null}

/* ───────── DOM for items ───────── */
const PILL='<svg viewBox="0 0 12 12"><rect x="1.500" y="1.500" width="9" height="9" rx="2.500" fill="none" stroke="#fff" stroke-width="1.100"/><path d="M4 6h4M6 4v4" stroke="#fff" stroke-width="1.100" stroke-linecap="round"/></svg>';
function createItem(it){
  const el=document.createElement('div');el.className='it '+it.kind;el.dataset.id=it.id;it.el=el;
  if(it.kind==='app'){const card=document.createElement('div');card.className='card';el.append(card,OUI.mk(it.app,T.apps[it.app]))}
  else if(it.kind==='wgtL')el.innerHTML=`<div class="glass wg wgL"><div class="wgt-inner"><div class="wgt-17">17</div><div class="wgt-os">ColorOS</div><div class="wgt-pill">${PILL}<span>${T.highlights}</span></div></div></div>`;
  else if(it.kind==='wgtR')el.innerHTML=`<div class="glass wg wgR"><div class="mini-grid">${['xmsg','xcircle','xplay','xcube'].map(i=>`<i class="ico">${ICONS[i]}</i>`).join('')}</div><div class="wgt-cap">${T.suggest}</div></div>`;
  it.sp=new Sp(4,p=>{el.style.translate=p[0]+'px '+p[1]+'px';el.style.width=p[2]+'px';el.style.height=p[3]+'px'},230,.74);
  classify(it,true);track.append(el);
}
function classify(it,first){
  const s=it.w+'x'+it.h,el=it.el;
  if(el.dataset.size===s)return;
  const had=el.dataset.size;el.dataset.size=s;
  el.classList.remove('s11','s21','s22','big');el.classList.add('s'+it.w+it.h);if(!isIcon(it))el.classList.add('big');
  if(had&&el.firstElementChild&&it.kind!=='clock')el.firstElementChild.animate([{opacity:.2,scale:.93},{opacity:1,scale:1}],{duration:320,easing:'cubic-bezier(.2,1.1,.3,1)'});
}
function place(it,instant){
  const b=boxRect(it),t=[b.x+it.page*W,b.y,b.w,b.h];
  if(instant||!it.sp.ready)it.sp.set(t);else it.sp.to(t,{k:230,z:.74});
  if(it.kind==='clock')syncClock();
}
const findByEl=el=>items.find(i=>i.el===el)||dock.find(d=>d.el===el);
function stagger(){
  const add=(el,d)=>{el.classList.add('rv');el.style.setProperty('--d',d)};
  items.filter(i=>i.kind!=='clock').slice().sort((a,b)=>a.page-b.page||a.r-b.r||a.c-b.c).forEach((i,k)=>add(i.el,60+k*42));
  dock.forEach((d,k)=>add(d.el,330+k*45));add($('#xiaobu'),420);
}
function buildAll(list){
  track.querySelectorAll('.it').forEach(n=>n.remove());
  items=list;normalize();items.forEach(createItem);items.forEach(i=>place(i,true));
  clockIt=items.find(i=>i.kind==='clock')||null;renderDots();syncClock();
}
function buildDock(ids){
  dockEl.innerHTML='';dock=ids.map(id=>{const el=OUI.mk(id,'');el.classList.add('dk');dockEl.append(el);return{kind:'app',app:id,dock:true,el}});
  dockEl.style.gridTemplateColumns=`repeat(${Math.max(1,dock.length)},87px)`;
}

/* ───────── pages ───────── */
const pageSp=new Sp(1,p=>setPx(p[0]),260,.9);pageSp.ready=true;
function setPx(v){pxv=v;track.style.translate=v+'px 0';const cv=(OUI.state==='home'?v:0)+'px 0';lc.style.translate=cv;ld.style.translate=cv;if(dragging&&dragging.it===clockIt)syncClock()}
function renderDots(){pdots.innerHTML=Array.from({length:pages},(_,i)=>`<i${i===cur?' class="on"':''}></i>`).join('')}
function goPage(n,vx){cur=clamp(n,0,pages-1);scr.classList.add('moving');pageSp.done=()=>scr.classList.remove('moving');if(vx)pageSp.v[0]=vx;pageSp.to([-cur*W],{k:260,z:.9});renderDots()}
OUI.homePage=n=>goPage(n);
function compactPages(){
  const used=[...new Set(items.map(i=>i.page))].sort((a,b)=>a-b);if(!used.length)return;
  const curUsed=used.reduce((b,p)=>Math.abs(p-cur)<Math.abs(b-cur)?p:b,used[0]);
  const map=new Map(used.map((p,i)=>[p,i]));items.forEach(i=>i.page=map.get(i.page));
  pages=Math.max(1,used.length);cur=map.get(curUsed)??0;items.forEach(i=>place(i));pageSp.to([-cur*W]);renderDots();
}

/* ───────── shared clock + date: AOD → lock → home (spring-driven) ───────── */
const sw=h=>4+.04*h;
const clockSp=new Sp(6,p=>{
  const [x,y,w,h,so,si]=p;
  lc.style.marginLeft='0px';lc.style.left=x+'px';lc.style.top=y+'px';lc.style.width=w+'px';lc.style.height=h+'px';
  lc.style.setProperty('--so',so.toFixed(2)+'px');lc.style.setProperty('--si',Math.max(.01,si).toFixed(2)+'px');
  ld.style.left=x+'px';ld.style.width=w+'px';ld.style.top=(y-26)+'px';
},165,.8);
function clockRect(){
  if(!clockIt)return null;
  const b=boxRect(clockIt);
  if(clockIt.drag&&dragBox)return{x:dragBox.x-pxv,y:dragBox.y,w:b.w,h:b.h};
  return{x:b.x+clockIt.page*W,y:b.y,w:b.w,h:b.h};
}
function syncClock(){
  const st=OUI.state;let t,k=165,z=.8;if(st==='home'&&clockSp.p[3]>200)k=110;
  if(st==='aod')t=[107,160,146,155,4,.01];
  else if(st==='lock')t=[25,118,310,330,sw(330),sw(330)*.83];
  else{
    const b=clockRect();scr.classList.toggle('noclock',!b);if(!b)return;
    const dOn=b.h>=150;ld.classList.toggle('off',!dOn);
    const y=b.y+(dOn?24:2),h=b.h-(dOn?26:4);t=[b.x+4,y,b.w-8,h,sw(h),sw(h)*.83];
    if(clockIt.drag){k=520;z=.86}
  }
  if(st!=='home')ld.classList.remove('off');
  clockSp.to(t,{k,z});
}
clockSp.set([107,160,146,155,4,.01]);

/* ───────── theme ───────── */
function setTheme(t,noSave){
  theme=t;scr.dataset.theme=t;if(!noSave)try{localStorage.setItem(TKEY,t)}catch(e){}
  const tile=[...document.querySelectorAll('#cc .tile')].find(x=>x.textContent.includes('Dark mode'));if(tile)tile.classList.toggle('on',t==='dark');
}
OUI.setTheme=setTheme;OUI.theme=()=>theme;

/* ───────── toast ───────── */
let tt=0;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),1700)};
OUI.toast=toast;

/* ───────── gestures ───────── */
let g=null,moved=false,menu=null,rz=null,dragging=null;
OUI.moved=()=>moved;OUI.busy=()=>!!(menu||rz||dragging);
const local=e=>{const r=scr.getBoundingClientRect(),s=sc();return{x:(e.clientX-r.left)/s,y:(e.clientY-r.top)/s}};
const rubber=v=>{const mn=-W*(pages-1);return v>0?v*.3:v<mn?mn+(v-mn)*.3:v};

home.addEventListener('pointerdown',e=>{
  if(OUI.state!=='home'||menu||e.button>0||(OUI.hasApp&&OUI.hasApp()))return;
  if(e.target.closest('.hd'))return;
  if(rz&&!e.target.closest('.it.rzing')){exitResize();return}
  const el=e.target.closest('.it,#dock .cell'),it=el?findByEl(el):null;
  g={id:e.pointerId,x0:e.clientX,y0:e.clientY,l0:local(e),mode:'idle',it,hist:[[performance.now(),e.clientX]],timer:0,base:0};moved=false;
  if(rz&&it)return;
  g.timer=setTimeout(()=>{if(g&&g.mode==='idle'){g.mode='press';press(g)}},it?380:560);
});
home.addEventListener('pointermove',e=>{
  if(!g||e.pointerId!==g.id)return;
  const dx=(e.clientX-g.x0)/sc(),dy=(e.clientY-g.y0)/sc();
  if(g.mode==='idle'){
    if(Math.hypot(dx,dy)>8){
      clearTimeout(g.timer);
      if(Math.abs(dx)>Math.abs(dy)&&!rz){g.mode='page';moved=true;scr.classList.add('moving');home.setPointerCapture(e.pointerId);act.delete(pageSp);pageSp.on=false;g.base=pxv}
      else g.mode='none';
    }
  }else if(g.mode==='page'){
    g.hist.push([performance.now(),e.clientX]);if(g.hist.length>8)g.hist.shift();
    setPx(rubber(g.base+dx));
  }else if(g.mode==='press'){
    if(Math.hypot(dx,dy)>9&&g.it&&!g.it.dock)startDrag(g,e);
  }else if(g.mode==='drag')moveDrag(e);
});
const up=e=>{
  if(!g||e.pointerId!==g.id)return;
  clearTimeout(g.timer);const m=g.mode,it=g.it;
  if(m==='idle'){if(it&&!rz&&!menu&&(it.dock||it.kind==='app'))OUI.openApp(it.dock?it.el:it.el.querySelector('.cell'))}
  else if(m==='page')releasePage(g);
  else if(m==='drag')dropDrag();
  g=null;setTimeout(()=>moved=false,60);
};
home.addEventListener('pointerup',up);home.addEventListener('pointercancel',up);
function releasePage(g){pageSp.done=()=>scr.classList.remove('moving');
  const h=g.hist,a=h[Math.max(0,h.length-4)],b=h[h.length-1],dt=(b[0]-a[0])/1000;
  const vx=dt>0?((b[1]-a[1])/sc())/dt:0,dx=pxv-g.base;let p=cur;
  if(dx<-50||vx<-450)p=cur+1;else if(dx>50||vx>450)p=cur-1;
  goPage(clamp(p,0,pages-1),clamp(vx,-1800,1800));
}

/* ───────── long-press menu ───────── */
const SVG=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const D=(x,y)=>`<circle cx="${x}" cy="${y}" r="1.7" fill="currentColor" stroke="none"/>`;
const IC={
 remove:'<circle cx="12" cy="12" r="9.2"/><path d="M9 9l6 6M15 9l-6 6"/>',more:D(12,5)+D(12,12)+D(12,19),updown:'<path d="M8 9.500l4-4 4 4M8 14.500l4 4 4-4"/>',
 newmsg:'<path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-6l-4 3.500V17H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="currentColor" stroke="none"/><path d="M12 7.500v6M9 10.500h6" stroke="#222" stroke-width="1.800"/>',
 broom:'<path d="M14.500 3.500l6 6-3.500 1-4-4zM12 8l-8.500 9.500a3 3 0 0 0 4 4L17 13"/><path d="M6 15l3 3"/>',
 dial:'<circle cx="7" cy="6" r="1.400"/><circle cx="12" cy="6" r="1.400"/><circle cx="17" cy="6" r="1.400"/><circle cx="7" cy="11" r="1.400"/><circle cx="12" cy="11" r="1.400"/><circle cx="17" cy="11" r="1.400"/><circle cx="12" cy="16" r="1.400"/>',
 clock:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',userplus:'<circle cx="10" cy="8" r="3.500"/><path d="M3.500 20a6.500 6.500 0 0 1 13 0M18 8v6M15 11h6"/>',
 camera:'<rect x="3" y="7" width="18" height="13" rx="3.500"/><circle cx="12" cy="13.500" r="3.500"/><path d="M8.500 7l1.500-3h4l1.500 3"/>',video:'<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10.500l5-3v9l-5-3"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500a7.500 7.500 0 0 1 15 0"/>',wifi:'<path d="M2.500 9a14 14 0 0 1 19 0M5.500 12.500a9.500 9.500 0 0 1 13 0M8.700 16a5 5 0 0 1 6.600 0"/>'+D(12,19.500),
 bt:'<path d="M7 7.500l10 9-5 4.500V3l5 4.500-10 9"/>',bright:'<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M5.300 18.700l1.800-1.800M16.900 7.100l1.800-1.800"/>',
 search:'<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',grid:'<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/>',
 trash:'<path d="M4 7h16M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13"/>',download:'<path d="M12 4v11M7.500 10.500L12 15l4.500-4.500M5 20h14"/>',play:'<path d="M8 5l11 7-11 7z"/>',star:'<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900-4.300-4.100 5.900-.8z"/>',
 brush:'<path d="M18.500 3.500l2 2L11 15l-3-3zM8 12.500c-2.500 0-4 1.500-4 4 0 1.500-.5 2.500-1.500 3.500 3.500.5 7-.5 7-3.500a3 3 0 0 0-1.500-4z"/>',scan:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10"/>',
 card:'<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M3 10.500h18"/>',plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',cloud:'<path d="M7 18a4.500 4.500 0 0 1-.5-9 6 6 0 0 1 11.500 1.500A3.800 3.800 0 0 1 17.500 18z"/>',
 calc:'<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.500 7.500h7M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/>',scissors:'<circle cx="6.500" cy="6.500" r="2.500"/><circle cx="6.500" cy="17.500" r="2.500"/><path d="M8.500 8l11 8.500M8.500 16l11-8.500"/>',
 lock:'<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.800v.01"/>',share:'<circle cx="6" cy="12" r="2.500"/><circle cx="17.500" cy="6" r="2.500"/><circle cx="17.500" cy="18" r="2.500"/><path d="M8.200 10.800l7-3.600M8.200 13.200l7 3.600"/>',
 resize:'<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>',moon:'<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M5.300 18.700l1.800-1.800M16.900 7.100l1.800-1.800"/>',
 reset:'<path d="M4.500 12a7.500 7.500 0 1 0 2.300-5.400M4 4v4.500h4.500"/>',refresh:'<path d="M5 12a7 7 0 0 1 12-5l2 2M19 12a7 7 0 0 1-12 5l-2-2M19 4v5h-5M5 20v-5h5"/>',clockw:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>'
};
const SH={
 messages:[['newmsg','New message'],['broom','Repair & clean up']],phone:[['dial','Dial pad'],['clock','Recent calls'],['userplus','Add contact']],
 camera:[['camera','Take photo'],['video','Record video'],['user','Portrait']],settings:[['wifi','Wi-Fi'],['bt','Bluetooth'],['bright','Display & brightness']],
 gallery:[['search','Search photos'],['grid','Albums'],['trash','Recently deleted']],store:[['download','Updates'],['grid','My apps & games']],games:[['play','Game assistant'],['star','Library']],
 themes:[['brush','My themes'],['grid','Wallpapers']],wallet:[['scan','Scan to pay'],['card','Cards']],video:[['download','Downloads'],['clock','History']],
 notes:[['plus','New note'],['check','New to-do']],weather:[['plus','Add city'],['cloud','Weather alerts']],calc:[['calc','Scientific mode'],['clock','History']],
 shot:[['scissors','Partial screenshot'],['video','Screen recording']],browser:[['plus','New tab'],['lock','Private tab']]
};
const mi=(r,cls='')=>`<div class="mi ${cls}" data-k="${r.k}"><i class="mg${r.bare?' bare':''}">${SVG(IC[r.icon])}</i><b>${r.label}</b>${r.chev?`<i class="chev">${SVG(IC.updown)}</i>`:''}</div>`;
function spec(it){
  const name=it.app?T.apps[it.app]:'';
  const top=[{k:'remove',icon:'remove',label:it.kind==='app'?'Remove':it.kind==='clock'?'Remove clock':'Remove widget',bare:1}],sub=[],sh=[];
  if(it.kind==='app'){
    top.push({k:'more',icon:'more',label:'More features',bare:1,chev:1});
    if(!it.dock)sub.push({k:'resize',icon:'resize',label:'Resize'});
    sub.push({k:'info',icon:'info',label:'App info'},{k:'share',icon:'share',label:'Share app'});
    (SH[it.app]||[]).forEach(([i,l])=>sh.push({k:'sh',icon:i,label:l}));
  }else{
    top.push({k:'resize',icon:'resize',label:'Resize',bare:1});
    if(it.kind==='clock'){sh.push({k:'toast',icon:'clockw',label:'Clock style'},{k:'toast',icon:'lock',label:'Lock screen settings'})}
    else if(it.kind==='wgtR')sh.push({k:'toast',icon:'refresh',label:'Refresh suggestions'});
    else sh.push({k:'toast',icon:'star',label:'Highlights'});
  }
  return{top,sub,sh,name};
}
function lift(it){
  const r=it.el.getBoundingClientRect(),sr=scr.getBoundingClientRect(),s=sc();
  const sel={x:(r.left-sr.left)/s,y:(r.top-sr.top)/s,w:r.width/s,h:r.height/s};
  if(it.kind==='clock'){scr.classList.add('sel-clock');return{sel}}
  const cl=it.el.cloneNode(true);cl.classList.add('clone');cl.classList.remove('rv','rzing');cl.style.cssText=`width:${sel.w}px;height:${sel.h}px`;
  cl.querySelectorAll('.rz').forEach(n=>n.remove());fl.append(cl);
  const sp=new Sp(3,p=>{cl.style.transform=`translate3d(${p[0]}px,${p[1]}px,0) scale(${p[2]/100})`},330,.58);
  sp.set([sel.x,sel.y,100]);sp.to([sel.x,sel.y,108]);it.el.style.visibility='hidden';
  return{sel,clone:cl,sp};
}
function place_menu(el,a,center){
  const mw=208;el.style.width=mw+'px';const H=num('--H'),mh=el.offsetHeight;
  let x=center?a.x+a.w/2-mw/2:a.x;if(x+mw>W-12)x=center?W-12-mw:Math.max(12,a.x+a.w-mw);if(x<12)x=12;
  const above=a.y-16-mh>=40;el.style.left=x+'px';
  const ox=clamp(a.x+a.w/2-x,20,mw-20);
  if(above){el.style.bottom=(H-(a.y-14))+'px';el.style.transformOrigin=`${ox}px 100%`}
  else{el.style.top=(a.y+a.h+14)+'px';el.style.transformOrigin=`${ox}px 0%`}
  el.dataset.pos=above?'up':'down';
}
function showMenu(el,sel,anchor,center){
  fl.append(el);place_menu(el,anchor,center);
  scrim.classList.add('on');scr.classList.add('menu-open');
  el.animate([{opacity:0,transform:'scale(.25)',filter:'blur(10px)'},{opacity:1,transform:'scale(1)',filter:'blur(0px)'}],{duration:460,easing:'cubic-bezier(.2,1.12,.3,1)'});
  const rows=[...el.querySelectorAll('.mi')];if(el.dataset.pos==='down'){}
  rows.forEach((r,i)=>r.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320,delay:70+i*36,easing:'cubic-bezier(.2,1,.3,1)',fill:'backwards'}));
}
function openMenu(it){
  const L=lift(it),S=spec(it),el=document.createElement('div');el.className='menu';
  el.innerHTML=mi(S.top[0],'top')+(S.top[1]?mi(S.top[1],'top'):'')+(S.sub.length?`<div class="sub"><div class="subin">${S.sub.map(r=>mi(r,'subrow')).join('')}</div></div>`:'')+(S.sh.length?'<hr>'+S.sh.map(r=>mi(r)).join(''):'');
  if(it.kind!=='app'){/* widgets: resize is a top row */}
  const a=L.sel,anc={x:isIcon(it)||it.dock?a.x+(a.w-58)/2:a.x,y:a.y,w:isIcon(it)||it.dock?58:a.w,h:a.h};
  menu={it,el,sel:L.sel,clone:L.clone,sp:L.sp,S};
  showMenu(el,L.sel,anc,false);
  el.addEventListener('click',e=>{
    const row=e.target.closest('.mi');if(!row||!menu)return;const k=row.dataset.k,lab=row.querySelector('b').textContent;
    if(k==='more'){toggleSub(el);return}
    if(k==='remove')return closeMenu(()=>removeItem(it),'remove');
    if(k==='resize')return closeMenu(()=>enterResize(it));
    if(k==='sh')return closeMenu(()=>{if(it.app){OUI.toast(lab);OUI.openApp(it.dock?it.el:it.el.querySelector('.cell'))}});
    if(k==='info'||k==='share'||k==='toast')return closeMenu(()=>toast(lab));
  });
}
function toggleSub(el){
  const sub=el.querySelector('.sub');if(!sub)return;const open=sub.classList.toggle('open'),h=sub.firstElementChild.offsetHeight;
  sub.animate([{height:(open?0:h)+'px',opacity:open?0:1},{height:(open?h:0)+'px',opacity:open?1:0}],{duration:400,easing:'cubic-bezier(.2,1.05,.3,1)',fill:'forwards'}).onfinish=e=>{};
  sub.style.height=open?h+'px':'0px';sub.style.opacity=open?1:0;
  el.querySelector('[data-k=more] .chev').style.transform=open?'scaleY(-1)':'';
}
function closeMenu(cb,mode){
  if(!menu){cb&&cb();return}
  const m=menu;menu=null;
  const o=m.el.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.5)'}],{duration:190,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'});o.onfinish=()=>m.el.remove();
  scrim.classList.remove('on');scr.classList.remove('menu-open','sel-clock');
  if(m.clone){
    if(mode==='remove'){m.clone.animate([{opacity:1,filter:'blur(0px)'},{opacity:0,filter:'blur(8px)'}],{duration:260,fill:'forwards',easing:'ease-in'});m.sp.done=()=>{m.clone.remove();cb&&cb()};m.sp.to([m.sel.x,m.sel.y,12],{k:300,z:.9})}
    else{m.sp.done=()=>{m.clone.remove();m.it.el.style.visibility='';cb&&cb()};m.sp.to([m.sel.x,m.sel.y,100],{k:400,z:.8})}
  }else cb&&cb();
}
scrim.addEventListener('pointerdown',()=>closeMenu());
function openEmptyMenu(l){
  const el=document.createElement('div');el.className='menu';
  const rows=[];
  if(!clockIt)rows.push({k:'addclock',icon:'clockw',label:'Add clock'});
  rows.push({k:'theme',icon:theme==='dark'?'sun':'moon',label:theme==='dark'?'Light mode':'Dark mode'},{k:'reset',icon:'reset',label:'Reset home screen'});
  el.innerHTML=rows.map(r=>mi(r)).join('');
  menu={it:null,el,sel:null};showMenu(el,null,{x:l.x-20,y:l.y-10,w:40,h:20},true);
  el.addEventListener('click',e=>{const row=e.target.closest('.mi');if(!row)return;const k=row.dataset.k;
    closeMenu(()=>{if(k==='theme')setTheme(theme==='dark'?'light':'dark');else if(k==='reset')resetLayout();else if(k==='addclock')addClock()});});
}
function press(g){navigator.vibrate&&navigator.vibrate(14);try{home.setPointerCapture(g.id)}catch(e){}if(rz&&!g.it)return;if(g.it)openMenu(g.it);else openEmptyMenu(g.l0)}

/* ───────── remove / reset / add ───────── */
function removeItem(it){
  navigator.vibrate&&navigator.vibrate(8);
  if(it.dock){
    const before=new Map(dock.map(d=>[d,d.el.getBoundingClientRect().left]));
    dock=dock.filter(d=>d!==it);it.el.remove();dockEl.style.gridTemplateColumns=`repeat(${Math.max(1,dock.length)},87px)`;
    dock.forEach(d=>{const dx=(before.get(d)-d.el.getBoundingClientRect().left)/sc();if(Math.abs(dx)>1)d.el.animate([{translate:dx+'px 0'},{translate:'0 0'}],{duration:520,easing:'cubic-bezier(.2,1.1,.3,1)'})});
  }else{
    items=items.filter(i=>i!==it);it.el.remove();act.delete(it.sp);
    if(it===clockIt){clockIt=null;syncClock()}
    compactPages();
  }
  save();
}
function resetLayout(){
  const t=track.querySelectorAll('.it');buildAll(defaults());buildDock(['phone','messages','browser','camera']);
  items.forEach((i,k)=>i.el.animate([{opacity:0,scale:.7},{opacity:1,scale:1}],{duration:420,delay:k*18,easing:'cubic-bezier(.2,1.1,.3,1)',fill:'backwards'}));
  dock.forEach(d=>d.el.animate([{opacity:0,scale:.7},{opacity:1,scale:1}],{duration:420,easing:'cubic-bezier(.2,1.1,.3,1)'}));
  goPage(0);save();toast('Home screen reset');
}
function addClock(){
  const it={id:'c'+Date.now(),kind:'clock',w:4,h:2,page:cur,c:-1,r:-1};items.unshift(it);
  if(!autoplace(it,items.filter(o=>o!==it),cur)){it.w=2;it.h=2;autoplace(it,items.filter(o=>o!==it),cur)}
  pages=Math.max(pages,it.page+1);createItem(it);clockIt=it;place(it,true);syncClock();goPage(it.page);save();
}

/* ───────── drag & drop ───────── */
const ghost=document.createElement('div');ghost.className='ghost';track.append(ghost);
const ghostSp=new Sp(4,p=>{ghost.style.translate=p[0]+'px '+p[1]+'px';ghost.style.width=p[2]+'px';ghost.style.height=p[3]+'px'},320,.8);
function startDrag(g,e){
  const it=g.it,m=menu;if(!m)return;g.mode='drag';const d0=()=>{dragging.origin={c:it.c,r:it.r,page:it.page}};
  const p=local(e);dragging={it,grab:{x:p.x-m.sel.x,y:p.y-m.sel.y},clone:m.clone,sp:m.sp,pos:{x:m.sel.x,y:m.sel.y},slot:null,edge:0,et:0};
  const mm=menu;menu=null;
  mm.el.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.6)'}],{duration:160,fill:'forwards'}).onfinish=()=>mm.el.remove();
  scrim.classList.remove('on');scr.classList.remove('menu-open');
  d0();it.drag=true;navigator.vibrate&&navigator.vibrate(8);
  if(it.kind==='clock'){dragBox={x:m.sel.x,y:m.sel.y};scr.classList.add('drag-clock')}
  scr.classList.add('dragging');updateSlot();
}
function moveDrag(e){
  const d=dragging;if(!d)return;const p=local(e),x=p.x-d.grab.x,y=p.y-d.grab.y;d.pos={x,y};
  if(d.clone)d.sp.to([x,y,108],{k:650,z:.9});else{dragBox={x,y};syncClock()}
  updateSlot();
  const edge=p.x<24?-1:p.x>W-24?1:0;
  if(edge!==d.edge){d.edge=edge;clearTimeout(d.et);if(edge)d.et=setTimeout(()=>flip(edge),520)}
}
function flip(dir){
  const d=dragging;if(!d)return;const n=cur+dir;if(n<0)return;
  if(n>=pages){if(!items.some(o=>o!==d.it&&o.page===pages-1))return;pages++}
  goPage(n);navigator.vibrate&&navigator.vibrate(6);updateSlot();d.et=setTimeout(()=>flip(dir),720);
}
function bestSlot(it,cf,rf,page){
  let best=null,bd=1e9;
  for(let r=0;r+it.h<=ROWS;r++)for(let c=0;c+it.w<=4;c++){
    const hs=plan(it,c,r,it.w,it.h,page);if(!hs)continue;const d=(c-cf)*(c-cf)+(r-rf)*(r-rf)+hs.length*.35;if(d<bd){bd=d;best={c,r,page,hits:hs}}
  }
  return best;
}
function updateSlot(){
  const d=dragging;if(!d)return;const it=d.it,inset=!isIcon(it);
  const pageX=d.pos.x-(pxv+cur*W),cellX=pageX-(inset?IX:0),cellY=d.pos.y+(inset?IY:0);
  const s=bestSlot(it,(cellX-GX)/CWD,(cellY-GY0)/PITCH,cur),old=d.slot;d.slot=s;
  if(s){const b=boxRect(it,s.c,s.r);ghostSp.to([b.x+cur*W,b.y,b.w,b.h]);ghost.classList.add('on');
    if(!old||old.c!==s.c||old.r!==s.r||old.page!==s.page){ if(!ghostSp.ready)ghostSp.set([b.x+cur*W,b.y,b.w,b.h]); navigator.vibrate&&old&&navigator.vibrate(4)}}
  else ghost.classList.remove('on');
}
function dropDrag(){
  const d=dragging;if(!d)return;clearTimeout(d.et);dragging=null;const it=d.it;
  let s=d.slot;
  if(!s){const others=items.filter(o=>o!==it);const keep=free(it,it.c,it.r,it.w,it.h,it.page);
    if(keep)s={c:it.c,r:it.r,page:it.page};else{autoplace(it,others,cur);s={c:it.c,r:it.r,page:it.page}}}
  const hits=s.hits||[];it.c=s.c;it.r=s.r;it.page=s.page;it.drag=false;ghost.classList.remove('on');scr.classList.remove('dragging','drag-clock');
  pages=Math.max(pages,it.page+1);if(hits.length)displace(it,hits,d.origin);
  if(it.page!==cur)goPage(it.page);
  const b=boxRect(it),tpx=-cur*W;
  if(it.kind==='clock'){dragBox=null;place(it);syncClock();finish()}
  else{
    it.sp.set([b.x+it.page*W,b.y,b.w,b.h]);
    d.sp.done=()=>{d.clone.remove();it.el.style.visibility='';finish()};
    d.sp.to([b.x+it.page*W+tpx,b.y,100],{k:380,z:.78});
  }
  function finish(){compactPages();save();}
  navigator.vibrate&&navigator.vibrate(10);
}
function cancelDrag(){
  const d=dragging;if(!d)return;clearTimeout(d.et);dragging=null;d.it.drag=false;dragBox=null;ghost.classList.remove('on');scr.classList.remove('dragging','drag-clock');
  if(d.clone){d.clone.remove();act.delete(d.sp);d.it.el.style.visibility=''}
}

/* ───────── resize mode (handles snap to the grid, springy) ───────── */
const HD=['nw','n','ne','e','se','s','sw','w'];
function enterResize(it){
  exitResize(true);
  const frame=document.createElement('div');frame.className='rz';frame.innerHTML=HD.map(d=>`<i class="hd ${d}" data-d="${d}"><b></b></i>`).join('');
  it.el.append(frame);it.el.classList.add('rzing');rz={it,frame};scr.classList.add('rz-mode');
  frame.animate([{opacity:0,scale:.94},{opacity:1,scale:1}],{duration:320,easing:'cubic-bezier(.2,1.1,.3,1)'});
  frame.querySelectorAll('.hd').forEach(h=>{
    h.addEventListener('pointerdown',e=>{e.stopPropagation();h.setPointerCapture(e.pointerId);h._st={d:h.dataset.d,s0:{c:it.c,r:it.r,w:it.w,h:it.h},l0:local(e)};h.classList.add('act');navigator.vibrate&&navigator.vibrate(6)});
    h.addEventListener('pointermove',e=>{if(h._st)resizeMove(h._st,local(e))});
    const end=()=>{h._st=null;h.classList.remove('act')};h.addEventListener('pointerup',end);h.addEventListener('pointercancel',end);
  });
  bar(it);
}
function bar(it){
  rzbar.innerHTML=KINDS[it.kind].map(([w,h])=>`<button class="chip" data-s="${w}x${h}"><i style="--w:${w};--h:${h}"></i><span>${w}×${h}</span></button>`).join('')+'<button class="done">Done</button>';
  rzbar.classList.add('on');markChips();
  rzbar.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.classList.contains('done'))return exitResize();const [w,h]=b.dataset.s.split('x').map(Number);trySize(rz.it,w,h)};
}
const markChips=()=>{if(!rz)return;rzbar.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c.dataset.s===rz.it.w+'x'+rz.it.h))};
function geom(it,c,r,w,h){
  if(it.c===c&&it.r===r&&it.w===w&&it.h===h)return;
  const hits=plan(it,c,r,w,h)||[];
  it.c=c;it.r=r;it.w=w;it.h=h;classify(it);place(it);if(hits.length)displace(it,hits);markChips();save();navigator.vibrate&&navigator.vibrate(6);
}
function trySize(it,w,h){
  let best=null,bd=1e9;
  for(let r=0;r+h<=ROWS;r++)for(let c=0;c+w<=4;c++){const hs=plan(it,c,r,w,h);if(!hs)continue;const d=Math.abs(c-it.c)+Math.abs(r-it.r)+hs.length*3;if(d<bd){bd=d;best={c,r}}}
  if(!best)return toast('Not enough space');geom(it,best.c,best.r,w,h);
}
function resizeMove(st,l){
  const it=rz.it,{d,s0,l0}=st,dx=l.x-l0.x,dy=l.y-l0.y;
  let left=s0.c,right=s0.c+s0.w,top=s0.r,bot=s0.r+s0.h;
  if(d.includes('e'))right=Math.round(s0.c+s0.w+dx/CWD);if(d.includes('w'))left=Math.round(s0.c+dx/CWD);
  if(d.includes('s'))bot=Math.round(s0.r+s0.h+dy/PITCH);if(d.includes('n'))top=Math.round(s0.r+dy/PITCH);
  const rw=Math.max(1,right-left),rh=Math.max(1,bot-top);
  const cand=KINDS[it.kind].map(([aw,ah])=>({aw,ah,dist:(aw-rw)**2+(ah-rh)**2,da:Math.abs(aw*ah-rw*rh)})).sort((a,b)=>a.dist-b.dist||a.da-b.da);
  for(const k of cand){
    const c=d.includes('w')?s0.c+s0.w-k.aw:s0.c,r=d.includes('n')?s0.r+s0.h-k.ah:s0.r;
    if(plan(it,c,r,k.aw,k.ah)){geom(it,c,r,k.aw,k.ah);return}
  }
}
function exitResize(quick){
  if(!rz)return;const{it,frame}=rz;rz=null;it.el.classList.remove('rzing');scr.classList.remove('rz-mode');rzbar.classList.remove('on');
  if(quick)frame.remove();else frame.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'}).onfinish=()=>frame.remove();
  compactPages();save();
}
addEventListener('keydown',e=>{if(e.key==='Escape'){if(menu)closeMenu();else if(rz)exitResize()}if((e.key==='d'||e.key==='D')&&OUI.state==='home')setTheme(theme==='dark'?'light':'dark')});

/* ───────── state, rows, init ───────── */
let lastSt=OUI.state;
new MutationObserver(()=>{
  const st=scr.dataset.state;if(st===lastSt)return;const was=lastSt;lastSt=st;
  if(st!=='home'){
    closeMenu();exitResize(true);cancelDrag();
    if(was==='home'){clockSp.p[0]+=pxv;clockSp.fn(clockSp.p);lc.style.translate='0px 0';ld.style.translate='0px 0'}
    setTimeout(()=>{if(OUI.state!=='home'&&cur!==0){cur=0;act.delete(pageSp);pageSp.set([0]);renderDots()}},800);
  }else{
    if(cur!==0){cur=0;act.delete(pageSp);pageSp.set([0]);renderDots()}
    lc.style.translate=pxv+'px 0';ld.style.translate=pxv+'px 0';
  }
  syncClock();
}).observe(scr,{attributes:true,attributeFilter:['data-state']});

addEventListener('resize',()=>{const r=calcRows();if(r!==ROWS){ROWS=r;normalize();items.forEach(i=>place(i));compactPages();renderDots()}});

(function init(){
  ROWS=calcRows();
  let t=null;try{t=localStorage.getItem(TKEY)}catch(e){}
  setTheme(t||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'),true);
  const saved=load();
  buildAll(saved?saved.items.map(i=>({...i})):defaults());
  buildDock(saved&&saved.dock?saved.dock:['phone','messages','browser','camera']);
  stagger();syncClock();
  const tile=[...document.querySelectorAll('#cc .tile')].find(x=>x.textContent.includes('Dark mode'));
  if(tile){tile.classList.toggle('on',theme==='dark');tile.addEventListener('click',()=>setTimeout(()=>{theme=theme==='dark'?'light':'dark';setTheme(theme)},0))}
  OUI.relayout=()=>{items.forEach(i=>place(i))};
})();
})();
