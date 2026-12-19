/* two-page home with horizontal swipe */
(()=>{
const home=document.querySelector('#home'),OUI=window.OUI;
const pc=document.createElement('div');pc.id='pgClock';
['#dateLine','#bigClock'].forEach(s=>pc.append(document.querySelector(s)));home.prepend(pc);
/* reveal stagger */
const add=(el,d)=>{el.classList.add('rv');el.style.setProperty('--d',d)};
add(document.querySelector('#dateLine'),0);add(document.querySelector('#bigClock'),20);
document.querySelectorAll('.wgt').forEach((e,i)=>add(e,60+i*50));
document.querySelectorAll('#grid .cell').forEach((e,i)=>add(e,150+i*38));
document.querySelectorAll('#grid2 .cell').forEach((e,i)=>add(e,150+i*38));
document.querySelectorAll('#dock .cell').forEach((e,i)=>add(e,330+i*45));
add(document.querySelector('#xiaobu'),420);
const sc=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--s'))||1;
let page=0,x0=null,y0=null,dx=0,drag=false,movedFlag=false;
const dots=[...document.querySelectorAll('#pdots i')];
const px=v=>home.style.setProperty('--px',v+'px');
function snap(p){page=p;home.classList.add('snap');px(-360*p);dots.forEach((d,i)=>d.classList.toggle('on',i===p))}
home.addEventListener('pointerdown',e=>{if(OUI.state!=='home')return;x0=e.clientX;y0=e.clientY;dx=0;drag=false;movedFlag=false});
home.addEventListener('pointermove',e=>{if(x0==null)return;const mx=(e.clientX-x0)/sc(),my=(e.clientY-y0)/sc();
  if(!drag&&Math.abs(mx)>8&&Math.abs(mx)>Math.abs(my)){drag=true;movedFlag=true;home.classList.remove('snap');home.setPointerCapture(e.pointerId)}
  if(drag){dx=mx;let v=-360*page+dx;if(v>0)v*=.3;if(v<-360)v=-360+(v+360)*.3;px(v)}});
const up=()=>{if(x0==null)return;x0=null;if(drag){let p=page;if(dx<-60)p=1;else if(dx>60)p=0;snap(p)}drag=false;setTimeout(()=>movedFlag=false,60)};
home.addEventListener('pointerup',up);home.addEventListener('pointercancel',up);
OUI.moved=()=>movedFlag;
OUI.homePage=snap;
})();
