/* OplusUI 17 — Settings app: pages, state, theme, CC sync */
window.OUI=window.OUI||{};
(()=>{
const $=s=>document.querySelector(s),scr=$('#screen');
const KEY='oui-settings-v1';
let S={};try{S=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

/* ───── icons (24×24, flat colour like the reference) ───── */
const sv=(b)=>`<svg viewBox="0 0 24 24">${b}</svg>`;
const B='#3a3ae0',G='#1fb853';
const IC={
plane:sv(`<path fill="#f6b400" d="M21.5 15.5v-2L13.5 8.6V4a1.5 1.5 0 0 0-3 0v4.600l-8 4.900v2l8-2.400V19l-2 1.500V22l3.500-1 3.500 1v-1.500l-2-1.500v-5.900z"/>`),
wifi:sv(`<g fill="none" stroke="${G}" stroke-width="2.500" stroke-linecap="round"><path d="M2.500 9a14 14 0 0 1 19 0M5.700 12.500a9.500 9.500 0 0 1 12.600 0M8.900 16a5 5 0 0 1 6.200 0"/></g><circle cx="12" cy="19.500" r="1.600" fill="${G}"/>`),
bt:sv(`<path d="M7 7.500l10 9-5 4.500V3l5 4.500-10 9" fill="none" stroke="${G}" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/>`),
mob:sv(`<g fill="none" stroke="${B}" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4.500v14M4.200 14.800L8 18.600l3.800-3.800M16 19.500v-14M12.200 9.200L16 5.400l3.800 3.800"/></g>`),
dc:sv(`<circle cx="12" cy="12" r="2.800" fill="${B}"/><circle cx="12" cy="12" r="6.200" fill="none" stroke="#7d7df5" stroke-width="1.800" stroke-dasharray="3 2"/><circle cx="12" cy="12" r="9.800" fill="none" stroke="#b9b9fb" stroke-width="1.600"/>`),
home:sv(`<rect x="2.500" y="6" width="4" height="12" rx="1.500" fill="#ffb9a3"/><rect x="17.500" y="6" width="4" height="12" rx="1.500" fill="#ffb9a3"/><rect x="7.500" y="2.500" width="9" height="19" rx="2.200" fill="#ff5a2a"/><rect x="9.500" y="4.500" width="5" height="1.600" rx=".8" fill="#fff" opacity=".6"/>`),
disp:sv(`<circle cx="12" cy="12" r="4.600" fill="#ffc21a"/><g stroke="#ffc21a" stroke-width="2" stroke-linecap="round"><path d="M12 2.500v2.300M12 19.200v2.300M2.500 12h2.300M19.200 12h2.300M5.300 5.300l1.600 1.600M17.100 17.100l1.600 1.600M5.300 18.700l1.600-1.600M17.100 6.900l1.600-1.600"/></g>`),
snd:sv(`<path d="M3.500 9.500H7l5-4.500v14l-5-4.500H3.500z" fill="${B}"/><g fill="none" stroke="${B}" stroke-width="2" stroke-linecap="round"><path d="M15 9a4 4 0 0 1 0 6M17.800 6.500a7.600 7.600 0 0 1 0 11"/></g>`),
bell:sv(`<path d="M12 3a6 6 0 0 0-6 6v4l-2 3.500h16L18 13V9a6 6 0 0 0-6-6zM9.500 19a2.500 2.500 0 0 0 5 0z" fill="${G}"/><circle cx="18.500" cy="5" r="2.200" fill="#8be3a6"/>`),
sec:sv(`<path d="M12 2l8.200 3v6.300c0 5-3.500 8.800-8.200 10.700-4.700-1.900-8.200-5.700-8.200-10.700V5z" fill="${G}"/><circle cx="12" cy="9.800" r="2.600" fill="#fff"/><path d="M6.800 17c.8-2.400 2.900-3.600 5.200-3.600s4.400 1.200 5.200 3.600c-1.500 1.600-3.200 2.700-5.200 3.600-2-.9-3.700-2-5.200-3.600z" fill="#fff"/>`),
sos:sv(`<rect x="0" y="4.500" width="24" height="15" rx="7.500" fill="#e8312f"/><text x="12" y="15.300" font-family="Arial,sans-serif" font-size="8.500" font-weight="800" fill="#fff" text-anchor="middle">SOS</text>`),
loc:sv(`<ellipse cx="12" cy="21" rx="6" ry="1.800" fill="#ffe29a"/><path d="M12 2a7 7 0 0 0-7 7c0 5 7 11.500 7 11.500S19 14 19 9a7 7 0 0 0-7-7z" fill="#ffb800"/><circle cx="12" cy="9" r="2.700" fill="#fff"/>`),
wb:sv(`<circle cx="12" cy="12" r="9.400" fill="none" stroke="${B}" stroke-width="2.200"/><circle cx="12" cy="8.500" r="2.200" fill="${B}"/><path d="M12 19.500s-5-3-5-6.400c0-1.700 1.300-2.700 2.700-2.700 1 0 1.800.5 2.300 1.300.5-.8 1.300-1.300 2.300-1.300 1.400 0 2.700 1 2.700 2.700 0 3.400-5 6.400-5 6.400z" fill="${B}"/>`),
apps:sv(`<rect x="3" y="3" width="8" height="8" rx="2.200" fill="${B}"/><rect x="13" y="3" width="8" height="8" rx="2.200" fill="#b3b3ff"/><rect x="3" y="13" width="8" height="8" rx="2.200" fill="${B}"/><rect x="13" y="13" width="8" height="8" rx="2.200" fill="${B}"/>`),
batt:sv(`<rect x="1.500" y="6.500" width="19" height="11" rx="3.200" fill="#dfe0ff" stroke="${B}" stroke-width="1.800"/><rect x="3.500" y="8.500" width="13" height="7" rx="1.600" fill="${B}"/><rect x="21.500" y="10" width="1.500" height="4" rx=".7" fill="${B}"/>`),
snap:sv(`<path d="M1.800 12h6M5 8.800L8.200 12 5 15.200" fill="none" stroke="${G}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/><rect x="11" y="3" width="9" height="18" rx="2" fill="#b8f0c6" stroke="${G}" stroke-width="1.800"/><rect x="14" y="6" width="3" height="12" rx="1" fill="${G}" opacity=".55"/>`),
acc:sv(`<path d="M12 3.200a2.600 2.600 0 1 1 0 5.200 2.600 2.600 0 0 1 0-5.200zM3.500 9.600c0-.7.700-1.200 1.400-1 2.200.7 4.400 1.100 7.100 1.100s4.900-.4 7.100-1.100c.7-.2 1.400.3 1.400 1 0 .5-.3.900-.8 1.100l-4.700 1.600V21a1.100 1.100 0 0 1-2.200 0v-5H11.200v5a1.100 1.100 0 0 1-2.200 0v-7.700L4.300 10.700c-.5-.2-.8-.6-.8-1.100z" fill="#ff6a2a"/>`),
ai:sv(`<path d="M12 1.800l2.100 4.700 4.700-2 -1.900 4.800 4.700 2.100-4.800 1.800 1.800 4.900-4.700-2L12 22.200l-2.100-4.700-4.700 2 1.900-4.800L2.400 12.600l4.800-1.800-1.800-4.900 4.700 2z" fill="none" stroke="${B}" stroke-width="1.900" stroke-linejoin="round"/><circle cx="12" cy="12" r="2.300" fill="${B}"/>`),
sys:sv(`<circle cx="12" cy="12" r="9.600" fill="none" stroke="${B}" stroke-width="3" stroke-dasharray="2.600 2.900"/><circle cx="12" cy="12" r="7.200" fill="none" stroke="${B}" stroke-width="2"/><path d="M12 6.600v5.400l4.700 2.700M12 12L7.300 14.700" fill="none" stroke="${B}" stroke-width="1.800" stroke-linecap="round"/>`),
about:sv(`<rect x="6" y="2.500" width="12" height="19" rx="2.800" fill="#dfe0ff" stroke="${B}" stroke-width="1.900"/><path d="M10 18.200h4" stroke="${B}" stroke-width="1.900" stroke-linecap="round"/>`),
accts:sv(`<circle cx="12" cy="12" r="9.600" fill="none" stroke="${G}" stroke-width="2"/><circle cx="12" cy="9.600" r="3" fill="${G}"/><path d="M6.200 18.200c1.200-2.300 3.300-3.600 5.800-3.600s4.600 1.300 5.800 3.600c-1.500 1.400-3.500 2.200-5.800 2.200s-4.300-.8-5.800-2.200z" fill="${G}"/>`),
goog:sv(`<text x="12" y="20" font-family="Arial,sans-serif" font-size="24" font-weight="800" fill="${G}" text-anchor="middle">G</text>`),
help:sv(`<path d="M3.500 6.500l8.500 2.800 8.500-2.800v12l-8.500 3-8.500-3z" fill="#ff7a2a"/><path d="M12 9.300v11.500" stroke="#fff" stroke-width="1.200"/><path d="M14.500 12.500h4M14.500 15.300h4" stroke="#fff" stroke-width="1.400" stroke-linecap="round"/><rect x="8.500" y="2" width="7" height="5.500" rx="2" fill="#ffc9a3"/>`)
};
const MINI={sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>',
 spk:'<path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z"/><path d="M15.500 9a4 4 0 0 1 0 6"/>',bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4"/>'};
const CH='<svg class="ch" viewBox="0 0 8 14"><path d="M1.200 1.200L6.800 7l-5.600 5.800"/></svg>';
const CK='<svg class="ck" viewBox="0 0 20 20"><path d="M4 10.500l4 4 8-9"/></svg>';

/* ───── page data ───── */
const SW=(label,key,def=false,o={})=>({t:'sw',label,key,def,...o});
const LK=(label,to,o={})=>({t:'link',label,to,...o});
const PK=(label,key,opts,def,o={})=>({t:'pick',label,key,opts,def,...o});
const SL=(label,key,def,o={})=>({t:'sl',label,key,def,...o});
const RD=(label,key,value,o={})=>({t:'rd',label,key,value,...o});
const VL=(label,val,o={})=>({t:'val',label,val,...o});
const NT=text=>({t:'note',text});
const BT=(label,fn,o={})=>({t:'btn',label,fn,...o});
const sec=(title,items,o={})=>({title,items,...o});
const dev=(n,i)=>({t:'dev',label:n,key:'btd'+i});
const net=(n,lock)=>({t:'net',name:n,lock,show:()=>S.ssid!==n});
const nets=[['Airtel_bela_0880',1],['JioFiber-5G_2F81',1],['Home_5GHz',1],['TP-Link_A1F4',1],['Cafe Guest',0],['ACT_Fibernet',1]];
const AP=['Messages','Phone','Photos','Play Store','Weather','Calculator','Browser','Camera','Notes','Wallet','Videos','Theme Store','Game Center'];
const lockT=['None','Swipe','Pattern','PIN','Password'];

const PG={
main:{title:'Settings',secs:[
 sec(null,[{t:'sw',icon:'plane',label:'Aeroplane mode',key:'air',def:false},
  LK('Wi-Fi','wifi',{icon:'wifi',val:()=>S.wifi?(S.ssid||'Not connected'):'Off'}),
  LK('Bluetooth','bluetooth',{icon:'bt',val:()=>S.bt?'On':'Off'}),
  LK('Mobile network','mobile',{icon:'mob'}),LK('Device Connect','devconn',{icon:'dc'})]),
 sec(null,[LK('Home screen, Lock screen & style','homels',{icon:'home'}),LK('Display & brightness','display',{icon:'disp'}),
  LK('Sound & vibration','sound',{icon:'snd'}),LK('Notifications & Quick Settings','notif',{icon:'bell'})]),
 sec(null,[LK('Security and privacy','security',{icon:'sec'}),LK('Safety & emergency','safety',{icon:'sos'}),
  LK('Location','location',{icon:'loc'}),LK('Digital Wellbeing & parental controls','wellbeing',{icon:'wb'})]),
 sec(null,[LK('Apps','apps',{icon:'apps'}),LK('Battery','battery',{icon:'batt'}),LK('Snap Key','snapkey',{icon:'snap'}),LK('Accessibility & care','access',{icon:'acc'})]),
 sec(null,[LK('OnePlus AI','oneai',{icon:'ai'})]),
 sec(null,[LK('System & update','system',{icon:'sys'}),LK('About device','about',{icon:'about'}),LK('Accounts & backup','accounts',{icon:'accts'}),
  LK('Google Services','google',{icon:'goog'}),LK('Help & feedback','help',{icon:'help'})])]},

wifi:{title:'Wi-Fi',secs:[
 sec(null,[SW('Wi-Fi','wifi',true)]),
 sec('Connected network',[{t:'net',name:()=>S.ssid,cur:1}],{show:()=>S.wifi&&!!S.ssid}),
 sec('Available networks',nets.map(n=>net(n[0],n[1])),{show:()=>S.wifi}),
 sec(null,[LK('Saved networks','saved'),LK('Wi-Fi preferences','wifipref'),LK('Add network','addnet')],{show:()=>S.wifi}),
 {note:'Turn on Wi-Fi to see nearby networks.',show:()=>!S.wifi}]},
saved:{title:'Saved networks',secs:[sec(null,[VL('Airtel_bela_0880','Connected'),VL('Home_5GHz','Saved'),VL('Cafe Guest','Saved')])]},
wifipref:{title:'Wi-Fi preferences',secs:[sec(null,[SW('Turn on Wi-Fi automatically','wfauto',true),SW('Notify for public networks','wfnotify',true),SW('Wi-Fi+ (switch to mobile data)','wfplus',true),SW('Wi-Fi 6 / 7','wf6',true)])]},
addnet:{title:'Add network',secs:[sec(null,[VL('Network name','Enter name'),PK('Security','wsec',['None','WPA/WPA2','WPA3'],'WPA/WPA2')]),BT('Save',()=>{toast('Network saved');back()})]},

bluetooth:{title:'Bluetooth',secs:[
 sec(null,[SW('Bluetooth','bt',false)]),
 sec(null,[VL('Device name','OnePlus 15')],{show:()=>S.bt}),
 sec('Paired devices',[dev('OnePlus Buds Pro 3',0),dev('Car Audio',1)],{show:()=>S.bt}),
 sec('Available devices',[dev('JBL Flip 6',2),dev('Redmi Buds 5',3),dev('Mi Band 9',4)],{show:()=>S.bt}),
 sec(null,[SW('Bluetooth scanning','bscan',false)],{show:()=>S.bt})]},

mobile:{title:'Mobile network',secs:[
 sec(null,[SW('Mobile data','mdata',true),LK('SIM 1 · Airtel','sim1',{sub:'5G · VoNR on'}),LK('SIM 2','sim2',{val:'Empty'})]),
 sec(null,[PK('Preferred network type','nettype',['5G (recommended)','4G','3G','2G'],'5G (recommended)'),SW('Data roaming','roam',false),SW('Data saver','dsaver',false)]),
 sec(null,[LK('Data usage','dusage',{val:'5.31 GB'}),LK('Personal hotspot','hotspot',{val:()=>S.hot?'On':'Off'})])]},
sim1:{title:'SIM 1 · Airtel',secs:[sec(null,[SW('SIM 1','sim1on',true),SW('VoLTE','volte',true),SW('VoNR (5G calls)','vonr',true),SW('Wi-Fi calling','wfc',false),SW('Show 5G icon','show5g',true)]),sec(null,[VL('Phone number','+91 ••••• •••••'),VL('Network','Airtel 5G')])]},
sim2:{title:'SIM 2',secs:[sec(null,[VL('SIM 2','No SIM card inserted')])]},
dusage:{title:'Data usage',secs:[sec(null,[{t:'hero',kind:'data'}],{plain:1}),sec(null,[VL('Mobile data','5.31 GB'),VL('Wi-Fi','12.84 GB'),VL('Data warning','Off')])]},
hotspot:{title:'Personal hotspot',secs:[sec(null,[SW('Portable Wi-Fi hotspot','hot',false)]),sec(null,[VL('Network name','OnePlus 15'),PK('Security','hsec',['WPA2','WPA3','None'],'WPA3'),PK('AP band','hband',['2.4 GHz','5 GHz'],'5 GHz'),VL('Connected devices',()=>S.hot?'1':'0')],{show:()=>S.hot})]},

devconn:{title:'Device Connect',secs:[
 sec(null,[LK('Bluetooth','bluetooth',{val:()=>S.bt?'On':'Off'}),SW('NFC','nfc',false),SW('Quick Share','qshare',true)]),
 sec(null,[LK('Cast','cast'),LK('Printing','print'),LK('Android Auto','auto'),PK('USB preferences','usb',['Charging only','File transfer','USB tethering','MIDI'],'Charging only')])]},

homels:{title:'Home screen, Lock screen & style',secs:[
 sec('Home screen',[PK('Layout','hlayout',['4 × 6','5 × 6','4 × 5'],'4 × 6'),PK('Icon size','isize',['Small','Medium','Large'],'Medium'),SW('Notification dots','ndots',true),SW('Swipe down for notification shade','swd',true),SW('Show app suggestions','appsug',true),SW('Lock home screen layout','lockhome',false)]),
 sec('Lock screen',[LK('Wallpapers & style','wp'),LK('Always-on display','aod',{val:()=>S.aodOn?'On':'Off'}),PK('Clock style','clockst',['Glass','Classic','Bold','Minimal'],'Glass'),SW('Notifications on lock screen','lsn',true),SW('Wake on lift','r2w',true)])]},
wp:{title:'Wallpapers & style',secs:[sec(null,[PK('Wallpaper type','wptype',['Static','Live','Gallery'],'Static'),SW('Dim wallpaper in dark mode','wpdim',true),SW('Wallpaper parallax','wppar',true)]),sec(null,[PK('Accent colour','accent',['Blue','Green','Purple','Orange','Red'],'Blue')])]},
aod:{title:'Always-on display',secs:[sec(null,[SW('Always-on display','aodOn',true),PK('Display mode','aodm',['Tap to show','All day','Scheduled'],'All day'),SW('Show music info','aodmus',true)])]},

display:{title:'Display & brightness',secs:[
 sec(null,[{t:'themes'}]),
 sec(null,[SW('Auto dark mode at sunset','autodark',false),SL('Brightness','bright',80,{ic:'sun'}),SW('Auto brightness','abr',true)]),
 sec(null,[SW('Eye comfort','eyec',false,{sub:'Warmer tone for night reading'}),PK('Screen refresh rate','hz',['Auto (up to 120 Hz)','60 Hz','120 Hz'],'Auto (up to 120 Hz)'),PK('Screen timeout','tmo',['15 seconds','30 seconds','1 minute','2 minutes','5 minutes'],'30 seconds'),SW('Auto-rotate screen','rot',false)]),
 sec(null,[LK('Font size & display size','fontsz'),LK('Always-on display','aod',{val:()=>S.aodOn?'On':'Off'})])]},
fontsz:{title:'Font size & display size',secs:[sec(null,[SL('Font size','fsize',50,{ic:'sun'}),SL('Display size','dsize',50,{ic:'sun'})]),sec(null,[SW('Bold text','bold',false)])]},

sound:{title:'Sound & vibration',secs:[
 sec(null,[SL('Ring volume','vRing',70,{ic:'bell'}),SL('Media volume','vMedia',45,{ic:'spk'}),SL('Alarm volume','vAlarm',80,{ic:'bell'})]),
 sec(null,[PK('Ring mode','ringm',['Ring','Vibrate','Silent'],'Ring'),SW('Vibrate on ring','vibr',true),LK('Do Not Disturb','dndp',{val:()=>S.dnd?'On':'Off'})]),
 sec(null,[PK('Phone ringtone','rt',['Reflection','Cosmic','Morning dew','Pulse'],'Reflection'),PK('Notification sound','ns',['Bubble','Chime','Drop','Ping'],'Bubble'),PK('Alarm sound','as',['Sunrise','Beacon','Digital'],'Sunrise')]),
 sec(null,[SW('Dial pad tones','dtone',false),SW('Touch sounds','tsound',true),SW('Screen lock sound','lsound',true),SW('Touch vibration','tvib',true)])]},
dndp:{title:'Do Not Disturb',secs:[sec(null,[SW('Do Not Disturb','dnd',false)]),sec(null,[PK('Calls from','dcalls',['Everyone','Contacts','Starred contacts','No one'],'Starred contacts'),PK('Messages from','dmsg',['Everyone','Contacts','Starred contacts','No one'],'Contacts'),SW('Allow repeat callers','rep',true)]),sec(null,[LK('Schedules','dsch')])]},
dsch:{title:'Schedules',secs:[sec(null,[SW('Sleeping','dsleep',false,{sub:'10:00 PM – 7:00 AM'}),SW('Weekend','dwk',false,{sub:'Sat, Sun'})])]},

notif:{title:'Notifications & Quick Settings',secs:[
 sec('Notifications',[SW('Lock screen notifications','lsn',true),SW('Floating notifications','float',true),SW('App icon badges','badge',true),PK('Badge style','bstyle',['Count','Dot'],'Count'),SW('Notification history','nhist',true)]),
 sec('Quick Settings',[PK('Panel layout','qsl',['Default','Compact'],'Default'),SW('Show battery percentage','bpct',true),SW('Show network speed','netspd',false),SW('Swipe down anywhere on Home','swd',true)])]},

security:{title:'Security and privacy',secs:[
 sec(null,[LK('Screen lock','slock',{val:()=>S.lockm}),LK('Fingerprint','fp',{val:'1 fingerprint'}),LK('Face unlock','face',{val:()=>S.faceon?'On':'Not set up'}),SW('App lock','applock',false)]),
 sec(null,[LK('Permission manager','perm'),LK('Privacy dashboard','pdash'),SW('Show passwords briefly','showpw',false),SW('Hide notifications content','hidecont',false)]),
 sec(null,[VL('Security update','5 December 2026'),VL('Play system update','1 November 2026'),LK('Find my device','fmd',{val:'On'})])]},
slock:{title:'Screen lock',secs:[sec(null,lockT.map(x=>RD(x,'lockm',x)))]},
fp:{title:'Fingerprint',secs:[sec(null,[VL('Fingerprint 1','Added')]),sec(null,[SW('Unlock device','fpunlock',true),SW('App payments','fppay',true),SW('Show animation','fpanim',true)])]},
face:{title:'Face unlock',secs:[sec(null,[SW('Face unlock','faceon',false),SW('Unlock on lift','faceup',false)]),NT('Face unlock may be less secure than a strong PIN.')]},
perm:{title:'Permission manager',secs:[sec(null,[['Camera','12 apps'],['Contacts','9 apps'],['Location','14 apps'],['Microphone','11 apps'],['Phone','6 apps'],['Storage','21 apps']].map(x=>LK(x[0],null,{val:x[1]})))]},
pdash:{title:'Privacy dashboard',secs:[sec(null,[VL('Camera','Used 6 times today'),VL('Microphone','Used 3 times today'),VL('Location','Used 24 times today')])]},
fmd:{title:'Find my device',secs:[sec(null,[SW('Find my device','fmdon',true),SW('Show on lock screen','fmdlock',true)])]},

safety:{title:'Safety & emergency',secs:[
 sec(null,[SW('Emergency SOS','sos',true,{sub:'Press the power button 5 times'}),SW('Emergency location service','els',true),SW('Crash detection','crash',false)]),
 sec(null,[LK('Emergency contacts','econ',{val:'1 contact'}),LK('Medical information','medinfo'),SW('Earthquake alerts','eq',true),LK('Wireless emergency alerts','wea')])]},
econ:{title:'Emergency contacts',secs:[sec(null,[VL('Contact 1','Mom')]),BT('Add contact',()=>toast('Contacts not available in simulator'))]},
medinfo:{title:'Medical information',secs:[sec(null,[VL('Blood type','Not set'),VL('Allergies','Not set'),VL('Medications','Not set')])]},
wea:{title:'Wireless emergency alerts',secs:[sec(null,[SW('Extreme threats','weaext',true),SW('Severe threats','weasev',true),SW('AMBER alerts','weaamb',true),SW('Test alerts','weatest',false)])]},

location:{title:'Location',secs:[
 sec(null,[SW('Use location','loc',true)]),
 sec(null,[LK('App location permissions','perm',{val:'14 apps'}),SW('Wi-Fi scanning','wscan',true),SW('Bluetooth scanning','bscan',false),SW('Google Location Accuracy','gla',true),SW('Share location in emergencies','locemg',true)],{show:()=>S.loc}),
 {note:'Apps that have permission can use your location when this is on.',show:()=>S.loc}]},

wellbeing:{title:'Digital Wellbeing & parental controls',secs:[
 sec(null,[{t:'hero',kind:'wb'}],{plain:1}),
 sec(null,[LK('Dashboard','wbdash'),SW('Bedtime mode','bedtime',false),SW('Focus mode','focus',false),SW('Do Not Disturb','dnd',false)]),
 sec(null,[LK('Parental controls','parental')])]},
wbdash:{title:'Dashboard',secs:[sec(null,[VL('Phone','1 h 12 m'),VL('Messages','48 m'),VL('Browser','39 m'),VL('Photos','22 m'),VL('Play Store','15 m')])]},
parental:{title:'Parental controls',secs:[sec(null,[LK('Get started',null)]),NT('Set screen time limits and content filters for your child’s account.')]},

apps:{title:'Apps',secs:[
 sec(null,[LK('App management','appmgmt',{val:'13 apps'}),LK('Default apps','defapps'),LK('App permissions','perm'),SW('Dual apps','dual',false)]),
 sec(null,[SW('Auto-start apps','autostart',true),SW('Pause app activity if unused','pauseapp',true),LK('Special app access','specacc')])]},
appmgmt:{title:'App management',secs:[sec(null,AP.map((a,i)=>LK(a,null,{val:[48,32,215,160,12,6,310,185,22,40,64,95,128][i]+' MB'})))]},
defapps:{title:'Default apps',secs:[sec(null,[PK('Browser','dbrowser',['Browser','Chrome'],'Browser'),PK('Phone app','dphone',['Phone','Google Phone'],'Phone'),PK('Messages app','dmsgapp',['Messages','Google Messages'],'Messages'),PK('Home app','dhome',['System launcher'],'System launcher'),PK('Digital assistant','dassist',['Breeno','Google Assistant','None'],'Breeno')])]},
specacc:{title:'Special app access',secs:[sec(null,[LK('Display over other apps',null,{val:'4 apps'}),LK('Install unknown apps',null,{val:'2 apps'}),LK('Unrestricted data',null,{val:'0 apps'})])]},

battery:{title:'Battery',secs:[
 sec(null,[{t:'hero',kind:'battery'}],{plain:1}),
 sec(null,[SW('Power saving mode','saver',false),SW('High performance mode','hp',false),SW('Optimised charging','optchg',true,{sub:'Learns your routine to slow charging past 80%'})]),
 sec(null,[LK('Battery usage','busage'),SW('Show battery percentage','bpct',true),VL('Battery health','Normal')])]},
busage:{title:'Battery usage',secs:[sec(null,[['Screen','38%'],['Browser','14%'],['Messages','9%'],['Photos','7%'],['Phone','5%'],['Android System','4%']].map(x=>VL(x[0],x[1])))]},

snapkey:{title:'Snap Key',secs:[
 sec(null,[PK('Single press','sk1',['Camera','Torch','Voice recorder','Screenshot','Do Not Disturb'],'Camera'),PK('Double press','sk2',['Camera','Torch','Voice recorder','Screenshot','Do Not Disturb'],'Torch'),PK('Press and hold','sk3',['Breeno','Voice recorder','Camera'],'Breeno')]),
 sec(null,[SW('Wake screen with Snap Key','skwake',true),SW('Haptic feedback','skhap',true)])]},

access:{title:'Accessibility & care',secs:[
 sec('Vision',[SW('TalkBack','tb',false),LK('Font size & display size','fontsz'),SW('Colour correction','colcor',false),SW('High contrast text','hc',false),SW('Remove animations','noanim',false)]),
 sec('Interaction',[PK('Touch & hold delay','thold',['Short','Medium','Long'],'Medium'),SW('Mono audio','mono',false),SW('Flash for notifications','flashn',false)]),
 sec('Care',[SW('Auto-clean storage','autoclean',true),SW('Cooling reminder','coolrem',true),LK('Phone care',null,{val:'Good'})])]},

oneai:{title:'OnePlus AI',secs:[
 sec(null,[SW('Breeno assistant','ai_breeno',true),SW('AI Writer','ai_writer',true),SW('AI Eraser','ai_eraser',true),SW('AI Summary','ai_sum',true),SW('Call summary','ai_call',true),SW('AI Translation','ai_tr',true),SW('AI Recorder','ai_rec',true)]),
 sec(null,[LK('AI Mind Space',null),LK('Privacy & data','aipriv')])]},
aipriv:{title:'Privacy & data',secs:[sec(null,[SW('Process on device when possible','ai_local',true),SW('Improve AI features','ai_improve',false)])]},

system:{title:'System & update',secs:[
 sec(null,[LK('Software update','sysupd',{val:'Up to date'}),LK('Language & region','lang',{val:()=>S.langv}),LK('Date & time','dt'),LK('Keyboard','kb',{val:'Gboard'})]),
 sec(null,[PK('System navigation','nav',['Gestures','Buttons'],'Gestures'),LK('Storage','storage',{val:'212 GB used'}),LK('Backup & reset','reset'),LK('Developer options','devopt',{show:()=>S.devon})])]},
sysupd:{title:'Software update',secs:[sec(null,[{t:'hero',kind:'update'}],{plain:1}),BT('Check for updates',()=>{toast('Checking for updates…');setTimeout(()=>toast('Your system is up to date'),1400)}),sec(null,[SW('Auto-download over Wi-Fi','autodl',true),SW('Update overnight','updnight',true)])]},
lang:{title:'Language & region',secs:[sec(null,[PK('Language','langv',['English (India)','English (US)','हिन्दी','Español'],'English (India)'),PK('Region','reg',['India','United States','United Kingdom'],'India'),PK('Temperature unit','tunit',['°C','°F'],'°C'),PK('First day of week','fdow',['Sunday','Monday','Saturday'],'Sunday')])]},
dt:{title:'Date & time',secs:[sec(null,[SW('Automatic date & time','autodt',true),SW('Automatic time zone','autotz',true),SW('24-hour format','h24',false),PK('Time zone','tz',['(GMT+05:30) India Standard Time','(GMT+00:00) London','(GMT-05:00) New York'],'(GMT+05:30) India Standard Time')])]},
kb:{title:'Keyboard',secs:[sec(null,[PK('Current keyboard','kbd',['Gboard','OnePlus Keyboard'],'Gboard'),SW('Spell check','spell',true),SW('Auto-capitalisation','autocap',true),SW('Key press sound','kbsnd',false),SW('Key press vibration','kbvib',true)])]},
storage:{title:'Storage',secs:[sec(null,[{t:'hero',kind:'storage'}],{plain:1}),sec(null,[VL('Apps','64 GB'),VL('Photos & videos','98 GB'),VL('Audio','11 GB'),VL('System','39 GB')])]},
reset:{title:'Backup & reset',secs:[sec(null,[LK('Reset network settings',null),LK('Reset app preferences',null),LK('Erase all data (factory reset)',null)]),NT('These actions are disabled in the simulator.')]},
devopt:{title:'Developer options',secs:[sec(null,[SW('Developer options','devon',false),SW('USB debugging','usbdbg',false),SW('Stay awake while charging','stayawake',false),SW('Show touches','showtouch',false),PK('Animation scale','animsc',['Off','0.5×','1×','1.5×','2×'],'1×')])]},

about:{title:'About device',secs:[
 sec(null,[{t:'hero',kind:'about'}],{plain:1}),
 sec(null,[VL('Android version','16'),VL('OplusUI version','OplusUI 17.0'),VL('Model number','CPH2745'),LK('Status','status'),{t:'build'}]),
 sec(null,[VL('Processor','Snapdragon 8 Elite Gen 5'),VL('RAM','16 GB'),VL('Storage','512 GB')]),
 sec(null,[LK('Legal information',null),LK('Regulatory labels',null)])]},
status:{title:'Status',secs:[sec(null,[VL('IP address','192.168.1.34'),VL('Wi-Fi MAC address','a4:3b:fa:••:••:••'),VL('Bluetooth address','a4:3b:fa:••:••:••'),VL('Up time','2 h 14 m')])]},

accounts:{title:'Accounts & backup',secs:[
 sec(null,[LK('Google','google',{val:'Signed in'}),LK('OnePlus account',null,{val:'Sign in'})]),
 sec(null,[SW('Back up to Google One','gbackup',true),SW('Automatic restore','autorestore',true),LK('Clone phone',null),LK('Cloud sync',null)])]},
google:{title:'Google Services',secs:[
 sec(null,[LK('Autofill','gautofill'),LK('Backup','accounts'),LK('Find My Device','fmd',{val:'On'}),LK('Nearby Share',null),LK('Personalise via Google',null)]),
 sec(null,[SW('Usage & diagnostics','diag',true),SW('Ads personalisation','ads',false)])]},
gautofill:{title:'Autofill',secs:[sec(null,[PK('Autofill service','afs',['Google','None'],'Google'),SW('Autofill passwords','afpw',true)])]},

help:{title:'Help & feedback',secs:[sec(null,[LK('FAQs',null),LK('Send feedback',null),LK('Customer support',null),LK('Service centres',null),LK('Community',null)]),sec(null,[VL('App version','17.0.0.100')])]},

search:{title:'Search',secs:[]}
};
/* default values */
(function(){const w=o=>{if(o.key&&S[o.key]===undefined&&(o.def!==undefined))S[o.key]=o.def;if(o.items)o.items.forEach(w)};
 Object.values(PG).forEach(p=>p.secs.forEach(w));
 const d={air:false,wifi:true,ssid:'Airtel_bela_0880',bt:false,dark:false,lockm:'PIN',btd0:true,btd1:false,aodOn:true,devon:false,langv:'English (India)'};
 for(const k in d)if(S[k]===undefined)S[k]=d[k];})();

/* ───── helpers ───── */
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const toast=m=>OUI.toast&&OUI.toast(m);
let root=null,stack=[],busy=0,BIND=[],SHOW=[];
const call=v=>typeof v==='function'?v():v;
const bind=(e,v)=>{if(typeof v==='function'){e._f=v;BIND.push(e);e.textContent=v()}else e.textContent=v==null?'':v};

/* ───── effects + Control-Centre sync ───── */
const dim=el('div');dim.id='stDim';const warm=el('div');warm.id='stWarm';scr.append(dim,warm);
const tiles=()=>document.querySelectorAll('#cc .tile');
const CCMAP={mdata:()=>tiles()[0],loc:()=>tiles()[2],hot:()=>tiles()[3],rot:()=>tiles()[4],dnd:()=>tiles()[5],saver:()=>tiles()[6],dark:()=>tiles()[7],nfc:()=>tiles()[12],eyec:()=>tiles()[15],wifi:()=>$('#pWifi'),bt:()=>$('#pBt'),air:()=>$('#pAir')};
function toCC(k,v){const e=CCMAP[k]&&CCMAP[k]();if(!e)return;e.classList.toggle('on',!!v);if(k==='bt'){const s=e.querySelector('small');if(s)s.textContent=v?'On':'Off'}}
let lock=0;
function fx(k,v){
  if(k==='dark')applyTheme();
  if(k==='bright'||k==='abr'){dim.style.opacity=Math.max(0,Math.min(.55,(70-S.bright)/70*.55))}
  if(k==='eyec')warm.style.opacity=v?1:0;
  if(k==='air'&&v){setS('wifi',false);setS('bt',false)}
  if((k==='wifi'||k==='bt')&&v&&S.air)setS('air',false);
  if(k==='wifi'&&v&&!S.ssid)S.ssid='Airtel_bela_0880';
  if(k==='dnd')toCC('dnd',v);
}
function setS(k,v,fromCC){if(S[k]===v)return;S[k]=v;save();if(!fromCC)toCC(k,v);fx(k,v);}
const set=(k,v)=>{setS(k,v);refresh()};
Object.keys(CCMAP).forEach(k=>{const e=CCMAP[k]();if(!e)return;
  new MutationObserver(()=>{const v=e.classList.contains('on');if(v!==!!S[k]){setS(k,v,true);refresh()}}).observe(e,{attributes:true,attributeFilter:['class']})});
function initCC(){Object.keys(CCMAP).forEach(k=>{if(S[k]!==undefined)toCC(k,S[k])});
  [['mdata'],['loc'],['rot'],['dnd'],['saver'],['hot'],['nfc'],['eyec']].forEach(([k])=>{if(S[k]===undefined)S[k]=!!(CCMAP[k]()&&CCMAP[k]().classList.contains('on'))});
  fx('bright',S.bright);fx('eyec',S.eyec);applyTheme()}

function applyTheme(){
  const d=!!S.dark;OUI.dark=d;
  if(root){root.classList.toggle('dark',d);root.classList.toggle('light',!d)}
  const w=document.querySelector('.appwin');if(root&&w)w.style.background=d?'#000':'#f1f2f6';
  if(root){scr.classList.toggle('st-light',!d);$('#handleZone').classList.toggle('dark',!d)}
  document.dispatchEvent(new CustomEvent('oui-theme',{detail:d}));
}

/* ───── refresh widgets from state ───── */
function refresh(){
  BIND=BIND.filter(e=>e.isConnected);BIND.forEach(e=>{e.textContent=e._f()});
  if(!root)return;
  root.querySelectorAll('.st-sw[data-k]').forEach(e=>e.classList.toggle('on',!!S[e.dataset.k]));
  root.querySelectorAll('.rd[data-k]').forEach(e=>e.classList.toggle('on',S[e.dataset.k]===e.dataset.v));
  root.querySelectorAll('.slw[data-k]').forEach(e=>{const v=S[e.dataset.k];e.querySelector('.slf').style.width=v+'%';e.querySelector('em').textContent=v+'%'});
  root.querySelectorAll('.thm').forEach(e=>e.classList.toggle('on',(e.dataset.v==='d')===!!S.dark));
  SHOW=SHOW.filter(x=>x.e.isConnected);SHOW.forEach(x=>x.e.classList.toggle('hide',!x.f()));
  root.querySelectorAll('.net:not(.cur)').forEach(e=>{const n=e.dataset.n;e.querySelector('.rs').textContent=S.ssid===n?'Connected':(e.dataset.l==='1'?'Secured':'Open')});
  root.querySelectorAll('.dv[data-k]').forEach(e=>e.querySelector('.rs').textContent=S[e.dataset.k]?'Connected':'Paired');
}

/* ───── bottom sheet ───── */
let sheetEl=null;
function sheet(title,opts,cur,cb){
  const sh=el('div','st-sheet',`<div class="scr"></div><div class="pn"><h3></h3><div class="ol"></div><div class="cnb">Cancel</div></div>`);
  sh.querySelector('h3').textContent=title;const ol=sh.querySelector('.ol');
  opts.forEach(o=>{const r=el('div','op'+(o===cur?' on':''),'<span></span><i class="rr"></i>');r.firstChild.textContent=o;r.onclick=()=>{cb(o);closeSheet()};ol.append(r)});
  sh.querySelector('.scr').onclick=sh.querySelector('.cnb').onclick=closeSheet;
  root.append(sh);sheetEl=sh;requestAnimationFrame(()=>requestAnimationFrame(()=>sh.classList.add('on')));
}
function closeSheet(){if(!sheetEl)return false;const s=sheetEl;sheetEl=null;s.classList.remove('on');setTimeout(()=>s.remove(),340);return true}

/* ───── row builders ───── */
let buildTaps=0;
function row(it){
  const r=el('div','st-row'+(it.icon?' hasic':''));
  if(it.icon)r.append(el('i','ri',IC[it.icon]));
  if(it.t==='net'){return netRow(it,r)}
  if(it.t==='dev'){const m=el('div','rl','<div class="lb"></div><div class="rs"></div>');m.firstChild.textContent=it.label;r.append(m);r.classList.add('dv');r.dataset.k=it.key;r.onclick=()=>{set(it.key,!S[it.key]);toast((S[it.key]?'Connected to ':'Disconnected from ')+it.label)};return r}
  const m=el('div','rl','<div class="lb"></div>');bind(m.firstChild,it.label);
  if(it.sub!=null){const s=el('div','rs');bind(s,it.sub);m.append(s)}
  r.append(m);
  if(it.t==='sw'){const s=el('i','st-sw');s.dataset.k=it.key;r.append(s);r.onclick=()=>set(it.key,!S[it.key])}
  else if(it.t==='link'){
    if(it.val!=null){const v=el('span','st-rv');bind(v,it.val);r.append(v)}
    r.insertAdjacentHTML('beforeend',CH);
    r.onclick=()=>{if(it.to&&PG[it.to])push(it.to);else toast('Not available in simulator')}}
  else if(it.t==='pick'){const v=el('span','st-rv');bind(v,()=>S[it.key]);r.append(v);r.insertAdjacentHTML('beforeend',CH);
    r.onclick=()=>sheet(it.label,it.opts,S[it.key],o=>set(it.key,o))}
  else if(it.t==='rd'){r.classList.add('rd');r.dataset.k=it.key;r.dataset.v=it.value;r.insertAdjacentHTML('beforeend',CK);r.onclick=()=>set(it.key,it.value)}
  else if(it.t==='val'){r.classList.add('static');const v=el('span','st-rv');bind(v,it.val);v.style.maxWidth='60%';r.append(v)}
  return r;
}
function netRow(it,r){
  const n=call(it.name);r.classList.add('net');r.dataset.n=n;r.dataset.l=it.lock?'1':'0';
  const m=el('div','rl','<div class="lb"></div><div class="rs"></div>');
  if(it.cur){bind(m.firstChild,it.name);r.dataset.n='';m.lastChild.textContent='Connected';r.onclick=()=>toast('Network details'); r.classList.add('cur')}
  else{m.firstChild.textContent=n;r.onclick=()=>{if(S.ssid===n)return;toast('Connecting to '+n+'…');setTimeout(()=>{set('ssid',n);toast('Connected to '+n)},700)}}
  r.append(m);
  if(it.lock)r.insertAdjacentHTML('beforeend','<svg class="ch" style="width:13px;height:15px;stroke-width:1.6;margin-right:2px" viewBox="0 0 14 16"><rect x="2" y="7" width="10" height="7.500" rx="2"/><path d="M4.500 7V5a2.500 2.500 0 0 1 5 0v2"/></svg>');
  return r;
}
function sliderRow(it){
  const w=el('div','slw',`<div class="sltl"><span></span><em></em></div><div class="slt"><div class="slf"></div><i class="sli"><svg viewBox="0 0 24 24">${MINI[it.ic]||MINI.sun}</svg></i></div>`);
  w.dataset.k=it.key;w.querySelector('span').textContent=it.label;
  const t=w.querySelector('.slt');let d=0;
  const mv=e=>{const r=t.getBoundingClientRect();set(it.key,Math.round(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*100))};
  t.addEventListener('pointerdown',e=>{d=1;t.setPointerCapture(e.pointerId);mv(e)});
  t.addEventListener('pointermove',e=>{if(d)mv(e)});
  const up=()=>{d=0};t.addEventListener('pointerup',up);t.addEventListener('pointercancel',up);
  return w;
}
function heroHTML(k){
  const pct=($('#battPct')||{}).textContent||'71';
  if(k==='battery')return `<div class="hero"><div class="big">${pct}%</div><div class="sm">About 1 day 4 h remaining</div><div class="bats"><i style="width:${pct}%;background:var(--acc)"></i></div></div>`;
  if(k==='wb')return `<div class="hero"><div class="sm">Screen time today</div><div class="big">3 h 26 m</div><div class="bars">${[40,62,35,70,50,58,66].map((h,i)=>`<i class="${i==6?'t':''}" style="height:${h}%"></i>`).join('')}</div><div class="bl">${'MTWTFSS'.split('').map(x=>`<span>${x}</span>`).join('')}</div></div>`;
  if(k==='about')return `<div class="hero"><div class="phg"></div><div class="nm">OnePlus 15</div><div class="sm">OplusUI 17.0</div></div>`;
  if(k==='update')return `<div class="hero"><div class="big" style="font-size:30px">OplusUI 17.0</div><div class="sm">Android 16 · Security patch 5 December 2026</div><div class="sm" style="margin-top:12px">Your system is up to date</div></div>`;
  if(k==='storage')return `<div class="hero"><div class="big" style="font-size:34px">212 GB</div><div class="sm">used of 512 GB</div><div class="bats"><i style="width:12%;background:#ff7a2a"></i><i style="width:19%;background:var(--acc)"></i><i style="width:2%;background:#1fb853"></i><i style="width:8%;background:#999"></i></div></div>`;
  if(k==='data')return `<div class="hero"><div class="sm">Mobile data this month</div><div class="big">5.31 GB</div></div>`;
  return '';
}
function themesRow(){
  const w=el('div','thms',`<div class="thm" data-v="l"><div class="thp l"><b></b><i></i><i></i><i></i></div><span>Light</span><div class="dot"><svg viewBox="0 0 12 12"><path d="M2 6.300l2.800 2.800L10 3"/></svg></div></div><div class="thm" data-v="d"><div class="thp d"><b></b><i></i><i></i><i></i></div><span>Dark</span><div class="dot"><svg viewBox="0 0 12 12"><path d="M2 6.300l2.800 2.800L10 3"/></svg></div></div>`);
  w.querySelectorAll('.thm').forEach(t=>t.onclick=()=>set('dark',t.dataset.v==='d'));return w;
}

/* ───── page builder ───── */
function buildPage(id){
  const P=PG[id],pg=el('div','st-page'),sc=el('div','st-sc'+(id==='main'?' main':''));pg.append(sc);
  if(id==='main'){
    pg.append(el('div','st-top'));
    const s=el('div','st-search',`<svg viewBox="0 0 24 24"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/></svg><span>Search</span>`);s.onclick=()=>push('search');pg.append(s);
  }else if(id==='search'){return buildSearch(pg,sc)}
  else{
    const h1=el('h1','st-h');h1.textContent=P.title;sc.append(h1);
    const bar=el('div','st-bar',`<div class="st-back"><svg viewBox="0 0 12 21"><path d="M10 1.500L2 10.500l8 9"/></svg></div><div class="st-bt"></div>`);
    bar.querySelector('.st-bt').textContent=P.title;bar.querySelector('.st-back').onclick=()=>back();
    sc.addEventListener('scroll',()=>bar.classList.toggle('sc',sc.scrollTop>40),{passive:true});pg.append(bar);
  }
  P.secs.forEach(s=>{
    if(s.note){const n=el('div','st-note');n.textContent=s.note;sc.append(n);if(s.show)SHOW.push({e:n,f:s.show});return}
    if(s.t==='btn'){const b=el('div','st-btn'+(s.ghost?' ghost':''));b.textContent=s.label;b.onclick=s.fn;sc.append(b);return}
    if(s.t==='note'){const n=el('div','st-note');n.textContent=s.text;sc.append(n);return}
    const wrap=el('div');
    if(s.title){const t=el('div','st-sec');t.textContent=s.title;wrap.append(t)}
    const card=el('div','st-card'+(s.plain?' plain':''));
    s.items.forEach(it=>{
      let e;
      if(it.t==='hero')e=el('div','',heroHTML(it.kind));
      else if(it.t==='themes')e=themesRow();
      else if(it.t==='sl')e=sliderRow(it);
      else if(it.t==='note'){e=el('div','st-note');e.textContent=it.text;e.style.margin='10px 16px'}
      else if(it.t==='btn'){e=el('div','st-btn');e.textContent=it.label;e.onclick=it.fn;e.style.margin='8px'}
      else if(it.t==='build'){e=row({t:'val',label:'Build number',val:'CPH2745_17.0.0.100'});e.classList.remove('static');e.style.cursor='pointer';e.onclick=()=>{
        if(S.devon)return toast('You are already a developer');buildTaps++;
        if(buildTaps>=7){set('devon',true);toast('You are now a developer!')}else if(buildTaps>=3)toast((7-buildTaps)+' more taps to enable developer options')}}
      else e=row(it);
      if(it.show)SHOW.push({e,f:it.show});
      card.append(e);
    });
    wrap.append(card);if(s.show)SHOW.push({e:wrap,f:s.show});sc.append(wrap);
  });
  pg.append(el('div','st-edge'));
  return pg;
}
/* ───── search ───── */
let INDEX=null;
function index(){if(INDEX)return INDEX;INDEX=[];const seen=new Set();
  Object.entries(PG).forEach(([pid,P])=>{if(pid==='search')return;P.secs.forEach(s=>(s.items||[]).forEach(it=>{
    if(typeof it.label!=='string'||!it.label)return;
    const to=it.t==='link'&&it.to&&PG[it.to]?it.to:null,k=it.label+'|'+(to||pid);if(seen.has(k))return;seen.add(k);
    if(pid==='main'&&!to)return;INDEX.push({label:it.label,path:pid==='main'?'Settings':P.title,go:to||pid,icon:it.icon})}))});
  return INDEX}
function buildSearch(pg,sc){
  sc.classList.add('srch');pg.append(sc);
  const sb=el('div','st-sbox',`<div class="in"><svg viewBox="0 0 24 24"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/></svg><input placeholder="Search settings" autocomplete="off" spellcheck="false"></div><span class="cn">Cancel</span>`);
  pg.append(sb);const inp=sb.querySelector('input'),out=el('div');sc.append(out);
  sb.querySelector('.cn').onclick=()=>back();
  const render=()=>{const q=inp.value.trim().toLowerCase();out.innerHTML='';if(!q)return;
    const res=index().filter(x=>x.label.toLowerCase().includes(q)).slice(0,30);
    if(!res.length){const e=el('div','st-empty');e.textContent='No results found';out.append(e);return}
    const card=el('div','st-card');res.forEach(x=>{const r=el('div','st-row'+(x.icon?' hasic':''));if(x.icon)r.append(el('i','ri',IC[x.icon]));
      const m=el('div','rl','<div class="lb"></div><div class="pth"></div>');m.firstChild.textContent=x.label;m.lastChild.textContent=x.path;r.append(m);
      r.onclick=()=>{inp.blur();push(x.go)};card.append(r)});out.append(card)};
  inp.addEventListener('input',render);setTimeout(()=>inp.focus({preventScroll:true}),340);
  pg.append(el('div','st-edge'));return pg;
}

/* ───── navigation (push / pop / edge-swipe) ───── */
let anim=0;
const place=(top,prev,p)=>{top.style.transform=p>0?`translateX(${p*360}px)`:'';prev.style.transform=p<1?`translateX(${-(1-p)*96}px)`:'';top.classList.toggle('sh',p>0&&p<1)};
function tween(a,b,ms,step,done){cancelAnimationFrame(anim);const t0=performance.now();busy=1;
  const f=n=>{const k=Math.min(1,(n-t0)/ms),e=1-Math.pow(1-k,4);step(a+(b-a)*e);if(k<1)anim=requestAnimationFrame(f);else{busy=0;done&&done()}};anim=requestAnimationFrame(f)}
function push(id){
  if(busy||!PG[id])return;const prev=stack[stack.length-1].el,pg=buildPage(id);
  root.append(pg);stack.push({id,el:pg});root.classList.add('deep');refresh();place(pg,prev,1);
  tween(1,0,330,p=>place(pg,prev,p),()=>{prev.style.visibility='hidden';place(pg,prev,0)});
}
function back(){
  if(closeSheet())return true;
  if(busy)return true;if(stack.length<2)return false;
  const t=stack.pop(),prev=stack[stack.length-1].el;prev.style.visibility='';
  const ae=document.activeElement;if(ae&&ae.blur)ae.blur();
  tween(0,1,300,p=>place(t.el,prev,p),()=>{t.el.remove();prev.style.transform='';root.classList.toggle('deep',stack.length>1)});
  return true;
}
function edgeSwipe(e){
  const ed=e.target.closest&&e.target.closest('.st-edge');if(!ed||stack.length<2||busy)return;
  const t=stack[stack.length-1].el,prev=stack[stack.length-2].el,k=root.getBoundingClientRect().width/360;
  prev.style.visibility='';ed.setPointerCapture(e.pointerId);let p=0,x0=e.clientX,t0=performance.now();
  const mv=ev=>{p=Math.max(0,Math.min(1,(ev.clientX-x0)/k/360));place(t,prev,p)};
  const up=()=>{ed.removeEventListener('pointermove',mv);ed.removeEventListener('pointerup',up);ed.removeEventListener('pointercancel',up);
    const fast=p>.04&&performance.now()-t0<260;
    if(p>.33||fast){stack.pop();tween(p,1,220,q=>place(t,prev,q),()=>{t.remove();prev.style.transform='';root.classList.toggle('deep',stack.length>1)})}
    else tween(p,0,200,q=>place(t,prev,q),()=>{prev.style.visibility='hidden'})};
  ed.addEventListener('pointermove',mv);ed.addEventListener('pointerup',up);ed.addEventListener('pointercancel',up);
}

/* ───── public API ───── */
OUI.Settings={
  bg:()=>S.dark?'#000':'#f1f2f6',
  mount(host){
    root=el('div','st '+(S.dark?'dark':'light'));host.append(root);stack=[];BIND=[];SHOW=[];busy=0;buildTaps=0;sheetEl=null;INDEX=null;
    const m=buildPage('main');root.append(m);stack.push({id:'main',el:m});
    root.addEventListener('pointerdown',edgeSwipe);refresh();
  },
  onOpen(){scr.classList.add('st-light');applyTheme()},
  onClose(){scr.classList.remove('st-light');root=null;stack=[];closeSheet()},
  back
};
initCC();
})();
