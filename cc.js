(()=>{
const $=s=>document.querySelector(s),scr=$('#screen'),cc=$('#cc'),OUI=window.OUI;
const I={
wifi:'<path d="M2.500 9a14 14 0 0 1 19 0M5.500 12.500a9.500 9.500 0 0 1 13 0M8.700 16a5 5 0 0 1 6.600 0"/><circle cx="12" cy="19.500" r="1" fill="currentColor"/>',
bt:'<path d="M7 7.500l10 9-5 4.500V3l5 4.500-10 9"/>',
note:'<path d="M9 18V6l10-2v12" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="6.500" cy="18" r="2.800"/><circle cx="16.500" cy="16" r="2.800"/>',
airplay:'<circle cx="12" cy="11" r="2" fill="#fff"/><path d="M8 15a5.500 5.500 0 1 1 8 0M5 18a9.500 9.500 0 1 1 14 0"/>',
prev:'<path d="M5 5h2v14H5zM19 5L9 12l10 7z"/>',play:'<path d="M7 4l13 8-13 8z"/>',next:'<path d="M17 5h2v14h-2zM5 5l10 7-10 7z"/>',
sun:'<circle cx="12" cy="12" r="4.500" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900l2.100 2.100M17 17l2.100 2.100M4.900 19.100L7 17M17 7l2.100-2.100" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
spk:'<path d="M4 9.500h3.500L12 5.500v13L7.500 14.500H4z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
plane:'<path d="M21 15.500v-2L13.500 9V3.800a1.500 1.500 0 0 0-3 0V9L3 13.500v2l7.500-2.200v4.700L8.500 19.500V21l3.500-1 3.500 1v-1.500l-2-1.500v-4.700z" fill="currentColor" stroke="none"/>',
bell:'<path d="M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6zM10 19a2 2 0 0 0 4 0z"/>',
vib:'<rect x="8" y="3.500" width="8" height="17" rx="2"/><path d="M4.500 8v8M19.500 8v8M2 10.500v3M22 10.500v3"/>',
mute:'<path d="M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6z"/><path d="M3 3l18 18"/>',
data:'<path d="M8 20V5M4.500 8.500L8 5l3.500 3.500M16 4v15M12.500 15.500L16 19l3.500-3.500" stroke-width="2.600"/>',
torch:'<path d="M8 3h8l-1 5H9zM9 8h6v13H9z" fill="currentColor"/><path d="M12 11v3" stroke="#000" stroke-opacity=".35"/>',
pin:'<path d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11z" fill="currentColor"/><circle cx="12" cy="10" r="2.500" fill="#fff" stroke="none"/>',
hot:'<path d="M9 12.500a4.200 4.200 0 0 1 6 0M6.500 9.500a8 8 0 0 1 11 0"/><circle cx="12" cy="15.500" r="1" fill="currentColor"/><path d="M3 21l2.500-4h13l2.500 4z" fill="currentColor"/>',
rot:'<path d="M5 12a7 7 0 0 1 12-5l2 2M19 12a7 7 0 0 1-12 5l-2-2M19 4v5h-5M5 20v-5h5"/>',
moon:'<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z" fill="currentColor"/>',
batt:'<rect x="3" y="7" width="16" height="10" rx="2.500"/><path d="M21 10.500v3"/>',
dark:'<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500a8.500 8.500 0 0 1 0 17z" fill="currentColor"/>',
rec:'<rect x="3" y="6" width="14" height="12" rx="3" fill="currentColor"/><path d="M17 10.500l4-2.500v8l-4-2.500z" fill="currentColor"/><circle cx="10" cy="12" r="2" fill="#000" fill-opacity=".45" stroke="none"/>',
share:'<circle cx="12" cy="12" r="9"/><path d="M8 10h7l-2-2M16 14H9l2 2"/>',
qr:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><rect x="8" y="8" width="3" height="3"/><rect x="13" y="8" width="3" height="3"/><rect x="8" y="13" width="3" height="3"/><path d="M13 13h3v3"/>',
ir:'<rect x="8" y="9" width="8" height="12" rx="3" fill="currentColor"/><circle cx="12" cy="13" r="1.200" fill="#000" fill-opacity=".5" stroke="none"/><path d="M9.500 6a3.500 3.500 0 0 1 5 0M7.500 3.800a6.500 6.500 0 0 1 9 0"/>',
pen:'<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
gear:'<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7.500"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>',
nfc:'<path d="M6 8a8 8 0 0 1 0 8M10 6a12 12 0 0 1 0 12M14 4a16 16 0 0 1 0 16"/>',
shot:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M8 12h8"/>',
eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
cast:'<path d="M3 18a3 3 0 0 1 3 3M3 14a7 7 0 0 1 7 7M3 10a11 11 0 0 1 11 11M3 6h17v14h-5"/>'};
const S=(k,x='')=>`<svg viewBox="0 0 24 24" ${x}>${I[k]}</svg>`;
const T1=[['data','Data','5.31 GB','#1fa34a',1,1],['torch','Torch','','#222',0,1],['pin','Location','','#1f6bff',1],['hot','Hotspot','1 device','#1fa34a',1,1],
 ['rot','Auto-rotate','','#222'],['moon','Do Not Disturb','','#222',0,1],['batt','Power saving mode','','#222'],['dark','Dark mode','','#222'],
 ['rec','Screen recording','','#222',0,1],['share','Quick Share','','#222'],['qr','QR code','','#222'],['ir','IR Remote','','#222']];
const T2=[['nfc','NFC','','#222'],['shot','Screenshot','','#222'],['cast','Cast','','#222'],['eye','Reading mode','','#222']];
const tile=t=>`<div class="tile${t[4]?' on':''}" style="--c:${t[3]}"><i class="tc">${S(t[0])}</i><span>${t[1]}${t[5]?'<em>⌄</em>':''}${t[2]&&t[0]!=='hot'?'':''}</span></div>`;
const tileL=t=>tile(t).replace(`${t[1]}`,t[2]?t[2]:t[1]);
cc.innerHTML=`
<i class="cc-a ccbtn e glassb">${S('pen')}</i><i class="cc-a ccbtn g glassb">${S('gear')}</i>
<div class="cc-a" id="ccCarrier">airtel</div>
<div class="cc-a" id="ccStat"><svg viewBox="0 0 24 24"><path d="M7 7.500l10 9-5 4.500V3l5 4.500-10 9" fill="none" stroke="#fff" stroke-width="2.200"/></svg><span>5G</span><svg viewBox="0 0 20 20"><path d="M2 15h2.400v3H2zM6.600 12H9v6H6.600zM11.200 8.500h2.400V18h-2.400zM15.800 4h2.400v14h-2.400z"/></svg><span class="bt">42</span></div>
<div class="cc-a pill glassb" id="pWifi"><i class="ci">${S('wifi')}</i><div><b>Wi-Fi</b></div></div>
<div class="cc-a pill glassb on" id="pBt"><i class="ci" style="--c:#2563ff">${S('bt')}</i><div><b>Bluetooth</b><small class="s">On</small></div></div>
<div class="cc-a glassb" id="media"><i class="nt"><svg viewBox="0 0 24 24">${I.note}</svg></i><i class="ap"><svg viewBox="0 0 24 24">${I.airplay}</svg></i><div class="np">Not playing</div><div class="ctl"><svg viewBox="0 0 24 24">${I.prev}</svg><svg viewBox="0 0 24 24">${I.play}</svg><svg viewBox="0 0 24 24">${I.next}</svg></div></div>
<div class="cc-a sl" id="sl1" data-v="50"><div class="f"></div><div class="ic2"><svg viewBox="0 0 24 24">${I.sun}</svg></div></div>
<div class="cc-a sl" id="sl2" data-v="31"><div class="f"></div><div class="ic2"><svg viewBox="0 0 24 24">${I.spk}</svg></div></div>
<div class="cc-a pill glassb" id="pAir"><i class="ci">${S('plane')}</i><div><b>Aeroplane<br>mode</b></div></div>
<div class="cc-a pill glassb" id="pRing"><i class="rg on b"><svg viewBox="0 0 24 24">${I.bell}</svg></i><i class="rg v"><svg viewBox="0 0 24 24">${I.vib}</svg></i><i class="rg m"><svg viewBox="0 0 24 24">${I.mute}</svg></i></div>
<div class="cc-a" id="tiles"><div class="pg pg1">${T1.map(tile).join('')}</div><div class="pg pg2">${T2.map(tile).join('')}</div></div>
<div class="cc-a" id="cDots"><i class="on"></i><i></i></div>`;
/* labels: show data amount / device count as sub-label like the reference */
cc.querySelectorAll('.tile')[0].querySelector('span').firstChild.textContent='5.31 GB';
cc.querySelectorAll('.tile')[3].querySelector('span').firstChild.textContent='1 device';

/* toggles */
cc.querySelectorAll('.tile').forEach(t=>t.addEventListener('click',()=>t.classList.toggle('on')));
$('#pWifi').addEventListener('click',e=>e.currentTarget.classList.toggle('on'));
$('#pBt').addEventListener('click',e=>{const p=e.currentTarget;p.classList.toggle('on');p.querySelector('small').textContent=p.classList.contains('on')?'On':'Off'});
$('#pAir').addEventListener('click',e=>e.currentTarget.classList.toggle('on'));
cc.querySelectorAll('#pRing .rg').forEach(r=>r.addEventListener('click',e=>{e.stopPropagation();cc.querySelectorAll('#pRing .rg').forEach(x=>x.classList.remove('on'));r.classList.add('on')}));
/* dots / pages */
const dots=[...cc.querySelectorAll('#cDots i')];dots.forEach((d,i)=>d.addEventListener('click',()=>{$('#tiles').classList.toggle('p2',!!i);dots.forEach((x,j)=>x.classList.toggle('on',i===j))}));
/* sliders */
cc.querySelectorAll('.sl').forEach(s=>{
  const f=s.querySelector('.f'),sc=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--s'))||1;
  const set=v=>{v=Math.max(0,Math.min(100,v));f.style.height=v+'%';s.dataset.v=v};set(+s.dataset.v);let on=false;
  const at=e=>{const r=s.getBoundingClientRect();set((r.bottom-e.clientY)/r.height*100)};
  s.addEventListener('pointerdown',e=>{on=true;s.setPointerCapture(e.pointerId);at(e);e.stopPropagation()});
  s.addEventListener('pointermove',e=>{if(on)at(e)});s.addEventListener('pointerup',()=>on=false);s.addEventListener('pointercancel',()=>on=false);
});
/* stagger: lower items start a touch later (--d is read by cc.css) */
cc.querySelectorAll('.cc-a').forEach(e=>e.style.setProperty('--d',Math.min(.4,(parseFloat(getComputedStyle(e).top)||0)/1900).toFixed(3)));
cc.querySelectorAll('.pg').forEach(pg=>pg.querySelectorAll('.tile').forEach((t,i)=>{const d=(.2+Math.floor(i/4)*.035+(i%4)*.012).toFixed(3);t.querySelector('.tc').style.setProperty('--d',d);t.querySelector('span').style.setProperty('--d',d)}));
/* open / close with interactive drag — everything is driven by --p on #screen */
let clr=0;
const setP=v=>scr.style.setProperty('--p',v);
function paint(p){clearTimeout(clr);scr.classList.add('ccv','ccdrag');scr.classList.remove('ccclosing');setP(p)}
function open(){clearTimeout(clr);OUI.ccOpen=true;cc.classList.add('open');scr.classList.add('ccv','cc-open');scr.classList.remove('ccdrag','ccclosing');setP(1)}
function close(instant){OUI.ccOpen=false;scr.classList.remove('cc-open');cc.classList.remove('open');clearTimeout(clr);
  if(instant){scr.classList.add('ccdrag');setP(0);scr.classList.remove('ccv','ccclosing');return}
  scr.classList.remove('ccdrag');scr.classList.add('ccclosing');setP(0);
  clr=setTimeout(()=>scr.classList.remove('ccv','ccclosing'),480)}
OUI.closeCC=close;OUI.openCC=open;
OUI.ccDrag=(p,reset)=>{if(reset){open();return}paint(1-p*.9)};
close(true);
/* pull down from the top edge */
const z=$('#ccZone');let y0=null,p=0;const sc=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--s'))||1;
z.addEventListener('pointerdown',e=>{if(OUI.state!=='home'||(OUI.hasApp&&OUI.hasApp()))return;y0=e.clientY;p=0;z.setPointerCapture(e.pointerId)});
z.addEventListener('pointermove',e=>{if(y0==null)return;p=Math.max(0,Math.min(1,(e.clientY-y0)/sc()/260));paint(p)});
const up=()=>{if(y0==null)return;y0=null;if(p>.28)open();else close()};
z.addEventListener('pointerup',up);z.addEventListener('pointercancel',up);
/* swipe up on empty CC background to close */
let cy=null;cc.addEventListener('pointerdown',e=>{if(e.target===cc)cy=e.clientY});
cc.addEventListener('pointermove',e=>{if(cy!=null&&(cy-e.clientY)/sc()>50){cy=null;close()}});cc.addEventListener('pointerup',()=>cy=null);
addEventListener('keydown',e=>{if(e.key==='c'||e.key==='C')OUI.ccOpen?close():OUI.state==='home'&&open()});
})();
