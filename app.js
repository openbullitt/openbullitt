import {initCommunity} from './community.js'
import {read,popup,options,localAdvisory} from './shared.js'
import {init,trafficMode,linkViewer,setForecast,areaControl} from './traffic.js'
import {url} from './config.js'
const $=id=>document.getElementById(id)
const paths={pump:'M3 21h12M5 21V4q0-1 1-1h7q1 0 1 1v17M5 10h9m0 3h2q1 0 1 1v3a2 2 0 0 0 4 0V8l-4-4m4 7h-2q-1 0-1-1V6',traffic:'M4 11l2-6h12l2 6M4 11h16l2 3v4H2v-4ZM4 18v2m16-2v2M6 14h2m8 0h2',refresh:'M20 11a8 8 0 1 0-1 5M20 4v7h-7',logo:'M1 14h14a4 4 0 1 0-1-7A6 6 0 0 0 3 10M2 18h13a2.5 2.5 0 1 1-2 4M6 10h6M20 17h2',bell:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4ZM10 20q2 3 4 0',info:'M12 11v6m0-10v.4M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',radar:'M19 5a10 10 0 1 0 2.7 5M16 8a5.8 5.8 0 1 0 1.8 4M12 12l9-9M13 12a1 1 0 1 0-2 0 1 1 0 1 0 2 0',cube:'M12 2l9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10',layers:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',plus:'M4 12h16M12 4v16',minus:'M4 12h16',close:'M6 6l12 12M6 18L18 6',gauge:'M3 18a10 10 0 1 1 18 0H3ZM12 15l5-6',cal:'M4 5h16v16H4ZM8 3v5m8-5v5M4 11h16',play:'M6 3l14 9-14 9Z',pause:'M7 4v16M17 4v16',wind:'M2 8h9a3 3 0 1 0-3-3M3 12h16a3 3 0 1 0-2-5M2 16h11a3 3 0 1 1-3 3',humid:'M12 2Q4 12 5 16a7.2 7.2 0 0 0 14 0Q20 12 12 2ZM9 15q0 2 2 3',rain:'M5 14a4 4 0 0 1 1-8 6 6 0 0 1 11 2 4 4 0 0 1 2 7M8 13l-2 5M13 15l-2 6m6-4-1 3',eye:'M1 12Q12-3 23 12 12 27 1 12ZM16 12a4 4 0 1 0-8 0 4 4 0 0 0 8 0'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.icon)))
const fmt=(s,opts)=>new Date(s*1000).toLocaleString('en-US',{timeZone:'America/Chicago',...opts}),clock=s=>fmt(s,{hour:'numeric',minute:'2-digit'}),hour=s=>fmt(s,{hour:'numeric'}),date=s=>fmt(s,{month:'short',day:'numeric'}),now=()=>Date.now()/1000,round=Math.round
const tick=()=>$('clock').textContent=clock(now())+' CT';tick();setInterval(tick,10000)
const condition=n=>['Clear','Mostly clear','Partly cloudy','Overcast'][n]??(n<50?'Fog':n<56?'Drizzle':n<58?'Freezing drizzle':n<66?n===65?'Heavy rain':'Rain':n<68?'Freezing rain':n<80?'Snow':n<83?'Showers':n<90?'Snow showers':'Thunderstorms')
function symbol(w){
 const n=w.weather_code,day=w.is_day,wet=n>=50,snow=n>=71&&n<=77||n===85||n===86
 return '<svg role="img" aria-label="'+condition(n)+'" viewBox="0 0 52 48">'+(n<3?'<g transform="translate('+(n<2?'26 24':'32 16')+') scale('+(n<2?1.05:.82)+')">'+(day?'<circle r="11" fill="#ffd071"/><path d="M0 -20v4M0 16v4M-20 0h4M16 0h4M-14-14l3 3M11 11l3 3M-14 14l3-3M11-11l3-3" stroke="#ffdb89" stroke-width="3" stroke-linecap="round"/>':'<path d="M-3-16A16 16 0 1 0 16 4 15 15 0 0 1-3-16" fill="#ffe6a3"/><path d="M10-16l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z" fill="white"/>')+'</g>':'')+(n>0?'<g transform="translate(0 '+(wet?-6:0)+')"><path d="M12 37a9 9 0 1 1 1-18 13 13 0 0 1 25 3 8 8 0 1 1 1 15Z" fill="#b9d4eb"/><path d="M11 34a8 8 0 1 1 2-16 11.7 11.7 0 0 1 22 3 7 7 0 1 1 3 13Z" fill="'+(n>=3?'#e0eaf6':'#f4fbff')+'"/></g>':'')+(wet?(n>=95?'<path fill="#ffd364" d="M25 24h9l-6 10h5L19 48l4-11h-5Z"/>':snow?'<g fill="white"><circle cx="16" cy="36" r="2.6"/><circle cx="26" cy="42" r="2.6"/><circle cx="36" cy="36" r="2.6"/></g>':'<path d="M17 34l-3 6m13-5-4 9m14-10-3 6" stroke="#69cfff" stroke-linecap="round" stroke-width="4"/>'):n===45||n===48?'<path d="M4 38h36M13 44h35" stroke="white" stroke-width="2"/>':'')+'</svg>'
}
let wx,selected=0,items=[],view,mode=false,alerts=null,checked=0,ok=false
function indexAt(times,stamp){
 let i=times.length-1
 while(i>0&&times[i]>stamp)i--
 return i
}
if(!CSS.supports('height','100dvh')){
 const fit=()=>document.documentElement.style.setProperty('--screen',innerHeight+'px')
 fit();addEventListener('resize',fit)
}
const dialog=document.querySelector('dialog')
$('close').onclick=()=>dialog.close?dialog.close():(dialog.removeAttribute('open'),dialog.dispatchEvent(new Event('close')))
// Each observation expires independently. No background price feed is implied.
const fuel=[]
const recentFuel=()=>[]
function fuelContent(){
 const stations=recentFuel()
 const rows=stations.map(([name,street,price,time])=>{
  const t=Date.parse(time)/1000,destination=encodeURIComponent(street+', Murray, KY 40047')
  return '<div class="station"><div><b>'+name+'</b><span>'+street+'</span><small>'+date(t)+' · '+clock(t)+' CT</small></div><div><strong>$'+price.toFixed(2)+'</strong><a href="https://www.google.com/maps/dir/?api=1&destination='+destination+'" aria-label="Directions to '+name+' on '+street+'" target="_blank" rel="noopener">Directions</a></div></div>'
 }).join('')
 return '<div id="fuel"><p>Murray, KY · Regular per gallon</p>'+
 (stations.length?rows+'<p>Saved GasWiser reports expire after 48 hours. Check the latest prices before driving.</p>':'<p>No saved reports in the past 48 hours. Check both local listings for the latest prices by station and fuel grade.</p>')+
 '<h3>Latest listings on GasWiser</h3><a class="fuelLink" href="https://www.gaswiser.com/city/murray-ky" target="_blank" rel="noopener">Bardstown Rd, KY 44 &amp; nearby</a><a class="fuelLink" href="https://www.gaswiser.com/city/murray-ky" target="_blank" rel="noopener">More Murray stations</a></div>'
}

function expireFuel(){
 if(dialog.hasAttribute('open')&&$('fuel')&&document.querySelectorAll('.station').length!==recentFuel().length)$('contents').innerHTML=fuelContent()
}
document.addEventListener('visibilitychange',expireFuel)
setInterval(expireFuel,60000)
const dir=n=>['N','NE','E','SE','S','SW','W','NW'][round(n/45)%8]
function render(){
 if(!wx)return
 const H=wx.hourly,D=wx.daily,cur=wx.current,idx=indexAt(H.time,cur.time),at=i=>Object.fromEntries(Object.keys(H).map(k=>[k,H[k][i]]))
 items=[{...at(idx),...cur},...H.time.slice(idx+1,idx+25).map((_,j)=>at(idx+1+j))]
 selected=items.some(i=>i.time===selected)?selected:0
 let w=items.find(i=>i.time===selected)||items[0],d=indexAt(D.time,w.time)
 setForecast(!!selected)
 let fresh=ok&&Math.abs(now()-cur.time)<3600
 $('status').className=selected?'future':fresh?'live':''
 $('status').textContent=selected?'Forecast · '+hour(selected)+' · Back to '+(fresh?'now':'snapshot'):fresh?'Updated '+clock(cur.time)+' CT':'Saved · '+date(cur.time)+' '+clock(cur.time)+' · Retry'
 $('dock').querySelector('b').textContent=fresh?'Next 24 hours':'Forecast · '+date(cur.time)
 const vis=(w.visibility/5280).toFixed(1)+' mi',wind=dir(w.wind_direction_10m)+' '+round(w.wind_speed_10m)+' mph'
 const stats=[['wind','Wind',wind],['humid','Humidity',w.relative_humidity_2m+'%'],['rain','Precip. chance',w.precipitation_probability+'%'],['eye','Visibility',vis]]
 $('weather').innerHTML='<div class="reading"><b>'+round(w.temperature_2m)+'°</b>'+symbol(w)+'</div><h2>'+condition(w.weather_code)+'</h2><p>Feels like '+round(w.apparent_temperature)+'° &nbsp; · &nbsp; H '+round(D.temperature_2m_max[d])+'° &nbsp; L '+round(D.temperature_2m_min[d])+'°</p><div class="metrics">'+stats.map(([k,n,v])=>'<div>'+icon(k)+'<span><small>'+n+'</small>'+v+'</span></div>').join('')+'</div>'
 const row=$('hours'),left=row.scrollLeft
 row.innerHTML=items.map((i,j)=>'<button aria-pressed="'+(w===i)+'" title="'+date(i.time)+' · '+condition(i.weather_code)+' · '+i.precipitation_probability+'% precipitation">'+(j?hour(i.time):fresh?'Now':clock(i.time)) +symbol(i)+'<b>'+round(i.temperature_2m)+'°</b><small>'+i.precipitation_probability+'%</small></button>').join('')
 row.scrollLeft=left
 Array.from(row.children).forEach((b,j)=>b.onclick=()=>{selected=j?items[j].time:0;render();row.children[j].scrollIntoView({block:'nearest',inline:'nearest'})})
 view?.weather(w,D.sunrise[d],D.sunset[d])
 $('details').onclick=()=>popup((selected?'Forecast':'Conditions')+' · '+date(w.time)+' '+clock(w.time),[...stats.map(([k,n,v])=>[n,v]),['Gusts',round(w.wind_gusts_10m)+' mph'],['Dew point',round(w.dew_point_2m)+' °F'],['Cloud cover',w.cloud_cover+'%'],['Sea level pressure',(w.pressure_msl*.02953).toFixed(2)+' inHg'],['UV index',w.uv_index],[selected?'Precipitation · 1 hr':'Precipitation · 15 min',w.precipitation.toFixed(2)+' in'],['Sunrise',clock(D.sunrise[d])],['Sunset',clock(D.sunset[d])]].map(([n,v])=>'<div class="day"><span>'+n+'</span><b>'+v+'</b></div>').join('')+'<p>Open-Meteo model estimates. Visibility, UV and precipitation chance are hourly. Times are Eastern.</p>')
 $('week').onclick=()=>popup('7-day forecast',D.time.map((t,j)=>'<div class="day"><span>'+fmt(t,{weekday:'short'})+'<br><small>'+date(t)+'</small></span>'+symbol({weather_code:D.weather_code[j],is_day:true})+'<span class="prob">'+D.precipitation_probability_max[j]+'%</span><span><b>'+round(D.temperature_2m_max[j])+'°</b> &nbsp; '+round(D.temperature_2m_min[j])+'°</span></div>').join('')+'<p>Daily high and low in °F. Percentages show the highest hourly precipitation chance.</p>')
}
async function update(){
 try{let v=await read(url);if(!v.current||!v.daily||!v.hourly)throw Error();wx=v;ok=true;try{localStorage.setItem('meteo',JSON.stringify(v))}catch{}}
 catch{ok=false}
 render()
}
$('status').onclick=()=>{if(selected){selected=0;render();$('hours').scrollLeft=0}else{update();check()}}
async function check(){
 try{const data=await read('https://api.weather.gov/alerts/active?point=36.6103,-88.3148')
 if(!Array.isArray(data.features))throw Error()
 alerts=data.features.map(a=>a.properties);checked=now()}catch{alerts=null}
 showAlertStatus()
}
function showAlertStatus(){
 const local=!!localAdvisory()
 $('alerts').classList.toggle('warn',local||!!alerts?.length)
 $('alerts').querySelector('span').textContent=alerts?.length?alerts.length+(local?' NWS + local':' alert'+(alerts.length===1?'':'s')):local?'Local alert':alerts===null?'NWS offline':'No alerts'
 $('alerts').setAttribute('aria-label','Murray alerts · '+$('alerts').textContent+(alerts===null?' · NWS unavailable':''))
 $('alerts').classList.toggle('offline',alerts===null)
}
const escape=s=>{let e=document.createElement('div');e.textContent=s;return e.innerHTML}
$('alerts').onclick=()=>popup('Murray alerts',localAdvisory()+'<h3>National Weather Service</h3>'+(alerts===null?'<p>The alert feed is unavailable. Check the National Weather Service directly.</p>':'<p>Checked the town center at '+clock(checked)+' ET.</p>'+(alerts.length?alerts.map(a=>'<h3>'+escape(a.headline||a.event)+'</h3><p style="white-space:pre-line">'+escape(a.description)+'\n'+escape(a.instruction||'')+'</p>').join(''):'<p>No active weather alerts returned for this location.</p>'))+'<p><a href="https://forecast.weather.gov/MapClick.php?lat=36.6103&lon=-88.3148" target="_blank">National Weather Service forecast and alerts</a></p><p>Keep official warning notifications enabled. This display can be delayed.</p><button id="retry">Refresh alerts</button>')
$('contents').onclick=async e=>{if(e.target.id==='retry'){e.target.textContent='Checking…';await check();if(e.target.isConnected)$('alerts').click()}}
$('info').onclick=()=>popup('ABOUT','<p><strong>This page is published by Sam Boyd. All info is CC by 4.0. For inquiries, email <a href="mailto:sam@samboyd.us">sam@samboyd.us</a></strong></p><p>Traffic shows selected KYTC reports. Tap a report to focus it or choose Area map to look beyond town. Unmarked roads have no data. </p><p>On a computer, drag to move the map, right-drag to rotate and scroll to zoom. On a phone, one finger rotates, two fingers move and pinching zooms. Tap the compass to return downtown.</p><p>Tap an hour to preview the forecast. The percentages show precipitation chances. Tap the time above the temperature to return or refresh.</p><p>The 3D scene illustrates a single forecast point at 36.611° N, 88.315° W. Building colors, heights and windows are estimates. Many trees are decoration, not real locations. Business positions may be approximate.</p><p><a href="https://open-meteo.com/">Open-Meteo</a> model estimates refresh every 5 minutes. <a href="https://www.weather.gov/pah/">NWS Paducah</a> point alerts refresh every 2 minutes. <a href="https://www.rainviewer.com/">RainViewer</a> shows past radar scans. Data can be delayed. All times are Central.</p><p>Roads, buildings and places <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a> (ODbL). Building outlines also from Microsoft (ODbL). Elevation: USGS.</p>')
$('layers').onclick=()=>options($('options').hidden)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('options').hidden){options(false);$('layers').focus()}})
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#options,#layers'))options(false)})
let map,frames=[],timer,layer,frameIndex=-1
function stop(){clearInterval(timer);timer=null;$('play').innerHTML=icon('play');$('play').ariaLabel='Play radar loop'}
function frame(i){
 if(document.hidden||!frames[i])return
 const f=frames[i];frameIndex=i;$('slider').value=i
 let label=date(f.time)+' · '+clock(f.time)+' CT'
 $('rtime').textContent='Loading…'
 if(layer)map.removeLayer(layer)
 const tile=L.tileLayer('https://tilecache.rainviewer.com'+f.path+'/256/{z}/{x}/{y}/2/1_1.png',{opacity:.78,maxNativeZoom:7,maxZoom:12,attribution:'<a href="https://rainviewer.com">RainViewer</a>',keepBuffer:1})
 let failed=false
 tile.on('tileerror',()=>{failed=true}).on('load',()=>{if(tile===layer)$('rtime').textContent=failed?'Radar incomplete':label})
 layer=tile;tile.addTo(map)
}
async function getRadar(){
 try{const data=await read('https://api.rainviewer.com/public/weather-maps.json')
 if(!data.radar.past.length)throw Error()
 frames=data.radar.past;$('slider').max=frames.length-1;if(!timer)frame(frames.length-1)}
 catch{$('rtime').textContent='Radar unavailable'}
}
$('play').onclick=()=>{if(timer)return stop();if(!frames.length)return getRadar();$('play').innerHTML=icon('pause');$('play').ariaLabel='Pause radar';timer=setInterval(()=>frame((frameIndex+1)%frames.length),1200)}
$('slider').oninput=e=>{stop();frame(+e.target.value)}
$('latest').onclick=()=>{stop();getRadar()}
const home=[36.61057,-88.31522]
function toggle(r,traffic=false){
 if(traffic&&selected){selected=0;render()}
 const was=bodyTraffic()
 trafficMode(traffic)
 if(was&&!traffic)view?.reset()

 mode=r;document.body.classList.toggle('radar',r);$('town').classList.toggle('active',!r&&!traffic);$('radar').classList.toggle('active',r)
 for(const b of document.querySelectorAll('nav button.active,nav button[aria-pressed]'))b.setAttribute('aria-pressed',String(b.classList.contains('active')))
 options(false);stop()
 if(!r){view?.resize();return}
 if(!map){map=L.map('map',{zoomControl:false,minZoom:5,maxZoom:12}).setView(home,innerWidth<600?8:9)
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{className:'street',attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map)
 if(window.ResizeObserver)new ResizeObserver(()=>{if(mode)map.invalidateSize()}).observe($('map'))
 L.marker(home,{icon:L.divIcon({className:'pin',iconSize:[15,15]})}).bindTooltip('Murray',{direction:'top',offset:[0,-8]}).addTo(map)}
 map.invalidateSize();getRadar()
}
function bodyTraffic(){return document.body.classList.contains('traffic')}
$('traffic').onclick=()=>toggle(false,true)
$('town').onclick=()=>toggle(false);$('radar').onclick=()=>toggle(true)
$('plus').onclick=()=>areaControl('in')|| (mode?map.zoomIn():view?.zoom(.77))
$('minus').onclick=()=>areaControl('out')|| (mode?map.zoomOut():view?.zoom(1.3))
$('north').onclick=()=>areaControl('home')|| (mode?map.setView(home,innerWidth<600?8:9):view?.reset())
initCommunity();init();check();update()
if(localAdvisory()){
 showAlertStatus()
 const key='greentree-water-2026-12-17'
 let dismissed=false
 try{dismissed=sessionStorage.getItem(key)==='yes'}catch{}
 if(!dismissed&&!dialog.hasAttribute('open')){
  popup('Murray',localAdvisory()+'<button id="dismissLocal">Dismiss</button>')
  $('dismissLocal').onclick=()=>$('close').click()
  dialog.addEventListener('close',()=>{try{sessionStorage.setItem(key,'yes')}catch{}},{once:true})
 }
}
setInterval(()=>{if(!document.hidden)check()},120000);setInterval(()=>{if(document.hidden)return;update();if(mode)getRadar()},300000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden){check();update();if(mode)getRadar()}})

import('./scene.js').then(async m=>{view=await m.create();$('loading').hidden=true}).catch(e=>{console.error(e);$('loading').textContent='3D view unavailable. Use Radar or Traffic.'})
