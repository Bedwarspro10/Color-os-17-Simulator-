/* AOD → Lock → Home state machine, outlined condensed clock, unlock gesture */
(()=>{
const $=s=>document.querySelector(s),scr=$('#screen');
/* condensed outline digits (24x100 centre-lines, drawn horizontally squeezed) */
const six='<path d="M19 8C6 -2 4 22 4 70c0 34 16 34 16 2 0-32-16-30-16-2"/>';
const DIG={0:'<rect x="4" y="4" width="16" height="92" rx="8"/>',1:'<path d="M6 22L20 4V96"/>',
 2:'<path d="M4 24C4 -2 20 -2 20 26c0 26-16 46-16 70h17"/>',3:'<path d="M5 6h14L11 42c11 0 10 12 10 28 0 28-18 28-18 6"/>',
 4:'<path d="M17 96V4L4 66h18"/>',5:'<path d="M20 4H6L5 44c15-6 16 12 16 26 0 30-18 28-18 8"/>',
 6:six,7:'<path d="M4 4h16L10 96"/>',8:'<ellipse cx="12" cy="25" rx="8" ry="21"/><ellipse cx="12" cy="73" rx="9" ry="23"/>',
 9:`<g transform="rotate(180 12 50)">${six}</g>`};
const SX=.64,GW=24*SX,GAP=7,CW=9;
function clockSVG(t){
  const [a,b,c,d]=t.replace(':','').split('');let x=0,A='',B='';
  const g=(ch)=>{const s=`<g transform="translate(${x} 0) scale(${SX} 1)">${DIG[ch]}</g>`;x+=GW+GAP;return s};
  A=g(a);B=g(b);x+=CW+GAP;B+=g(c)+g(d);
  const W=x-GAP,def=(id,gl)=>`<g id="${id}" stroke-linecap="round" stroke-linejoin="round" fill="none">${gl}</g>`;
  return `<svg viewBox="-2 -4 ${W+4} 108" preserveAspectRatio="xMidYMid meet"><defs><linearGradient id="ge" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="100"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".5" stop-color="#fff" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity=".8"/></linearGradient><linearGradient id="gf" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="100"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".55" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#fff" stop-opacity=".3"/></linearGradient>${def('gA',A)}${def('gB',B)}
   <mask id="cmask" maskUnits="userSpaceOnUse" x="-10" y="-10" width="${W+20}" height="130"><use href="#gA" class="so" stroke="#fff"/><use href="#gB" class="so" stroke="#fff"/><use href="#gA" class="si" stroke="#000"/><use href="#gB" class="si" stroke="#000"/></mask></defs>
   <g mask="url(#cmask)"><use href="#gA" class="so" style="stroke:var(--c0)"/><use href="#gB" class="so" style="stroke:var(--col)"/></g><use href="#gA" class="sf"/><use href="#gB" class="sf"/>
   <g style="fill:var(--col)">${[36,64].map(y=>`<circle cx="${(GW*2+GAP*2)+CW/2}" cy="${y}" r="3.2"/>`).join('')}</g></svg>`;
}
/* the colon is drawn once via .dots; strip duplicate */
let last='';
function tick(){
  const d=new Date();let h=d.getHours()%12||12;const t=String(h).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
  if(t===last)return;last=t;$('#lClock').innerHTML=clockSVG(t);
}
const lc=$('#lClock');scr.insertBefore(lc,$('#lock').nextSibling);
const ld=document.createElement('div');ld.id='lDate';scr.insertBefore(ld,lc);
function dtick(){ld.textContent=new Date().toLocaleDateString('en',{weekday:'short',month:'short',day:'numeric'})}
dtick();setInterval(dtick,30000);
tick();setInterval(tick,1000);
$('.lkbtn.l').innerHTML='<svg viewBox="0 0 24 24"><path d="M9 3h6l-1 6H10zM10 9h4v12h-4z"/></svg>';
$('.lkbtn.r').innerHTML='<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="3.500"/><circle cx="12" cy="13.500" r="3.500"/><path d="M8.500 7l1.500-3h4l1.500 3"/></svg>';

/* states */
const OUI=window.OUI;OUI.state='aod';
function set(s){
  if(OUI.state===s)return;const from=OUI.state;OUI.state=s;scr.dataset.state=s;
  const wp=$('#wallpaper');
  if(from==='lock'&&s==='home')wp.animate([{filter:'blur(16px)',transform:'scale(1.12)'},{filter:'blur(0px)',transform:'scale(1)'}],{duration:1000,easing:'cubic-bezier(.22,1,.36,1)'});
  if(s!=='home'){OUI.closeCC&&OUI.closeCC(true);OUI.hasApp&&OUI.hasApp()&&OUI.closeApp()}
  if(s==='lock'){const l=$('#lock');l.style.transform='';l.style.opacity=''}
}
OUI.set=set;OUI.sleep=()=>set('aod');OUI.wake=()=>set('lock');OUI.unlock=()=>set('home');
scr.dataset.state='aod';

/* gestures on lock layer */
const L=$('#lock');let y0=null,dy=0,moved=false;
const sc=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--s'))||1;
L.addEventListener('pointerdown',e=>{if(OUI.state==='aod'){OUI.wake();y0=null;return}if(OUI.state!=='lock')return;y0=e.clientY;dy=0;moved=false;L.setPointerCapture(e.pointerId);L.style.transition='none'});
L.addEventListener('pointermove',e=>{if(y0==null)return;dy=Math.max(0,(y0-e.clientY)/sc());if(dy>4)moved=true;
  L.style.transform=`translateY(${-dy*.55}px) scale(${1+dy/2600})`;lc.style.transition='none';lc.style.transform=`translateY(${-dy*.18}px)`;ld.style.opacity=Math.max(0,1-dy/200);L.style.opacity=Math.max(0,1-dy/330);L.style.filter=`blur(${dy/40}px)`});
const rel=()=>{if(y0==null)return;L.style.transition='';lc.style.transition='';lc.style.transform='';ld.style.opacity='';const go=dy>90;y0=null;L.style.transform='';L.style.opacity='';L.style.filter='';if(go)OUI.unlock();else if(!moved)0};
L.addEventListener('pointerup',rel);L.addEventListener('pointercancel',rel);
/* swipe-up from handle on lock also unlocks */
$('#handleZone').addEventListener('pointermove',e=>{});
let hy=null;const hz=$('#handleZone');
hz.addEventListener('pointerdown',e=>{if(OUI.state==='lock')hy=e.clientY});
hz.addEventListener('pointermove',e=>{if(hy!=null&&OUI.state==='lock'&&(hy-e.clientY)/sc()>60){hy=null;OUI.unlock()}});
hz.addEventListener('pointerup',()=>hy=null);

/* sleep: power button, key P, double-tap empty home */
$('#pwr').addEventListener('click',()=>OUI.state==='aod'?OUI.wake():OUI.sleep());
addEventListener('keydown',e=>{if(e.key==='p'||e.key==='P')OUI.state==='aod'?OUI.wake():OUI.sleep();if((e.key===' '||e.key==='Enter')&&OUI.state==='aod')OUI.wake();if(e.key==='ArrowUp'&&OUI.state==='lock')OUI.unlock()});
let tp=0;$('#home').addEventListener('pointerup',e=>{if(OUI.state!=='home'||e.target.closest('.cell,.wgt,.it,.menu,#xiaobu')||(OUI.busy&&OUI.busy())||(OUI.moved&&OUI.moved()))return;const n=performance.now();if(n-tp<320)OUI.sleep();tp=n});
})();
