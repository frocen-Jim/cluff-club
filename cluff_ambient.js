/* CLUFF living atmosphere. Time is local to each visitor; weather is opt-in. */
(() => {
  'use strict';
  const MIN=60000,HOUR=60*MIN;
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
  const hex=a=>'#'+a.map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join('');
  const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
  const palette={
    night:{light:[23,35,65],sky:[10,15,29],edge:[31,23,46],disc:[201,216,236],sun:0,moon:1,stars:.86},
    twilight:{light:[66,54,88],sky:[23,26,51],edge:[67,37,64],disc:[224,163,136],sun:.08,moon:.22,stars:.32},
    dawn:{light:[123,72,66],sky:[48,43,69],edge:[103,54,48],disc:[239,168,116],sun:.65,moon:.04,stars:.04},
    morning:{light:[116,99,64],sky:[41,66,83],edge:[71,77,64],disc:[249,216,155],sun:1,moon:0,stars:0},
    day:{light:[83,114,129],sky:[41,75,91],edge:[100,80,49],disc:[255,234,185],sun:1,moon:0,stars:0},
    gold:{light:[151,91,44],sky:[53,47,65],edge:[127,60,44],disc:[255,186,104],sun:.86,moon:0,stars:0},
    dusk:{light:[77,43,76],sky:[28,31,54],edge:[98,52,63],disc:[232,138,113],sun:.03,moon:.38,stars:.36}
  };
  const interpolate=(a,b,t)=>{
    const out={};
    for(const key of Object.keys(a))out[key]=Array.isArray(a[key])?mix(a[key],b[key],t):a[key]+(b[key]-a[key])*t;
    return out;
  };
  function classifyWeather(code,precipitation) {
    if(!Number.isFinite(code))return 'unknown';
    if([95,96,99].includes(code))return 'storm';
    if([71,73,75,77,85,86].includes(code))return 'snow';
    if([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code)||Number(precipitation)>0.1)return 'rain';
    if([45,48].includes(code))return 'fog';
    if([1,2,3].includes(code))return 'cloudy';
    return code===0?'clear':'unknown';
  }
  function resolveSolar(date,weather) {
    const t=date.getTime(),daily=weather?.daily;
    if(Array.isArray(daily?.time)){
      const times=daily.time.map(x=>Number.isFinite(x)?x*1000:NaN);
      for(let i=0;i<times.length;i++){
        const next=times[i+1]??times[i]+24*HOUR;
        if(t>=times[i]&&t<next){
          const r=daily.sunrise?.[i],s=daily.sunset?.[i];
          if(Number.isFinite(r)&&Number.isFinite(s)&&s>r&&(s-r)*1000>=HOUR&&(s-r)*1000<=23*HOUR)return {rise:r*1000,set:s*1000,actual:true};
        }
      }
    }
    const r=new Date(date),s=new Date(date);r.setHours(6,0,0,0);s.setHours(18,0,0,0);
    return {rise:r.getTime(),set:s.getTime(),actual:false};
  }
  function atmosphere(t,solar,weather='unknown'){
    const r=solar.rise,s=solar.set,day=s-r,mid=r+day*.52,edge=Math.min(75*MIN,day*.15);
    const stops=[
      [r-90*MIN,palette.night],[r-35*MIN,palette.twilight],[r,palette.dawn],
      [r+edge,palette.morning],[mid,palette.day],[s-edge,palette.gold],
      [s,palette.gold],[s+25*MIN,palette.dusk],[s+95*MIN,palette.night]
    ];
    let state={...palette.night};
    for(let i=1;i<stops.length;i++){
      const [end,b]=stops[i],[start,a]=stops[i-1];
      if(t>=start&&t<=end){state=interpolate(a,b,smooth((t-start)/(end-start)));break;}
    }
    let phase=t<r-45*MIN||t>=s+50*MIN?'night':t<r+45*MIN?'dawn':t<r+day*.32?'morning':t<s-75*MIN?'day':'sunset';
    let cloud=0,rain=0;
    if(weather==='cloudy'){cloud=.64;state.light=mix(state.light,[54,64,79],.34);state.stars*=.48;state.sun*=.65;}
    if(weather==='fog'){cloud=.95;state.light=mix(state.light,[63,74,80],.64);state.stars*=.14;state.sun*=.22;}
    if(['rain','storm','snow'].includes(weather)){
      const storm=weather==='storm';cloud=1;rain=storm?.75:weather==='snow'?.52:.52;
      state.light=mix(state.light,storm?[32,43,68]:[52,72,88],.69);
      state.sky=mix(state.sky,[13,25,38],.55);
      state.edge=mix(state.edge,[33,51,68],.60);
      state.stars*=.08;state.sun*=.22;state.moon*=.35;
    }
    const progress=clamp((t-r)/day),arc=Math.sin(progress*Math.PI);
    const x=state.sun>.1?16+progress*67:81,y=state.sun>.1?24-arc*12:14;
    return {phase,weather,light:hex(state.light),sky:hex(state.sky),edge:hex(state.edge),disc:hex(state.disc),sun:state.sun,moon:state.moon,stars:state.stars,x,y,cloud,rain};
  }
  function roundedLocation(coords){
    if(!Number.isFinite(coords?.latitude)||!Number.isFinite(coords?.longitude)||Math.abs(coords.latitude)>90||Math.abs(coords.longitude)>180)return null;
    return {lat:Math.round(coords.latitude*10)/10,lon:Math.round(coords.longitude*10)/10};
  }
  if(typeof module==='object'&&module.exports){module.exports={classifyWeather,resolveSolar,atmosphere,roundedLocation};return;}

  const root=document.documentElement,config=window.CluffAmbientConfig||{},q=new URLSearchParams(location.search);
  const previewPhases=['dawn','morning','day','sunset','night'],previewWeathers=['clear','cloudy','rain','storm','snow','fog'];
  const previewPhase=previewPhases.includes(q.get('ambient'))?q.get('ambient'):null;
  const previewWeather=previewWeathers.includes(q.get('weather'))?q.get('weather'):null;
  const preview=Boolean(previewPhase||previewWeather),localHost=['localhost','127.0.0.1','::1','[::1]'].includes(location.hostname);
  const freeEndpoint='https://api.open-meteo.com/v1/forecast';
  let endpoint='';
  try{
    if(config.weatherEndpoint){const u=new URL(config.weatherEndpoint,location.href);if(u.protocol==='https:'||(localHost&&u.origin===location.origin))endpoint=u.href;}
    else if(localHost||config.allowPublicNonCommercial===true)endpoint=freeEndpoint;
  }catch{}
  const storageKey='cluff.ambient.approximate-location.v1';
  let coords=null,weatherData=null,weatherFetchedAt=0,lastAttemptAt=0,pending=false,status='',sequence=0,controller=null;
  const txt={
    th:{title:'บรรยากาศตามเวลา',dawn:'ฟ้าสาง',morning:'เช้า',day:'กลางวัน',sunset:'พระอาทิตย์ตก',night:'กลางคืน',clear:'ท้องฟ้าโปร่ง',cloudy:'มีเมฆ',rain:'ฝนตก',storm:'พายุฝน',snow:'หิมะตก',fog:'หมอก',unknown:'ตามเวลาเครื่อง',enable:'เปิดใช้สภาพอากาศจริง',disable:'ปิดการใช้ตำแหน่ง',refresh:'อัปเดตตำแหน่ง',consent:'ใช้ตำแหน่งโดยประมาณเพื่อขอข้อมูลอากาศจากผู้ให้บริการภายนอกเท่านั้น ไม่บันทึกลงโปรไฟล์',needProvider:'ระบบเวลาอัตโนมัติทำงานได้แล้ว ส่วนสภาพอากาศบนเว็บสาธารณะต้องตั้งค่าผู้ให้บริการก่อน',loading:'กำลังตรวจสอบสภาพอากาศ…',permission:'กำลังขอตำแหน่ง…',denied:'ไม่สามารถใช้ตำแหน่งได้ ใช้บรรยากาศตามเวลาเครื่องแทน',failed:'ยังรับข้อมูลอากาศไม่ได้ ใช้บรรยากาศตามเวลาเครื่องแทน',live:'ข้อมูลอากาศล่าสุด',stale:'ข้อมูลอากาศล่าสุดไม่พร้อมใช้งาน',preview:'โหมดตัวอย่าง · ไม่ใช่อากาศจริง',solar:'พระอาทิตย์ขึ้น / ตก',estimated:'เวลาพระอาทิตย์ขึ้น–ตกโดยประมาณ',source:'ข้อมูลอากาศ:',device:'เวลาเครื่อง'},
    en:{title:'Living atmosphere',dawn:'Dawn',morning:'Morning',day:'Daytime',sunset:'Sunset',night:'Night',clear:'Clear sky',cloudy:'Cloudy',rain:'Rain',storm:'Thunderstorm',snow:'Snow',fog:'Fog',unknown:'Device time',enable:'Enable local weather',disable:'Turn off location',refresh:'Update location',consent:'An approximate location is sent only to the weather provider. It is not saved to your CLUFF profile.',needProvider:'Automatic time themes work now. A weather provider must be configured before public deployment.',loading:'Checking the weather…',permission:'Requesting location…',denied:'Location unavailable. Using device time instead.',failed:'Weather unavailable. Using device time instead.',live:'Latest weather data',stale:'Latest weather data is unavailable',preview:'Preview · not real weather',solar:'Sunrise / sunset',estimated:'Approximate sunrise and sunset',source:'Weather data:',device:'Device time'}
  };
  const t=k=>txt[root.lang==='en'?'en':'th'][k]||k;
  txt.th.lastKnown='อัปเดตไม่สำเร็จ · ใช้ข้อมูลอากาศครั้งล่าสุด';
  txt.en.lastKnown='Update failed · showing last available weather';
  const el=id=>document.getElementById(id);
  function validWeather(){return weatherData&&Date.now()-weatherFetchedAt<=90*MIN?weatherData:null;}
  function clock(date,zone){try{return new Intl.DateTimeFormat(root.lang==='en'?'en-GB':'th-TH',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',...(zone?{timeZone:zone}:{})}).format(date);}catch{return String(date.getHours()).padStart(2,'0')+':'+String(date.getMinutes()).padStart(2,'0');}}
  function timeForPreview(now,solar){
    const d=solar.set-solar.rise;return {dawn:solar.rise,morning:solar.rise+d*.2,day:solar.rise+d*.52,sunset:solar.set-20*MIN,night:solar.set+3*HOUR}[previewPhase]??now.getTime();
  }
  function render(){
    const now=new Date(),data=preview?null:validWeather(),solar=resolveSolar(now,data),weather=previewWeather||classifyWeather(data?.current?.weather_code,data?.current?.precipitation);
    const time=preview?timeForPreview(now,solar):now.getTime(),state=atmosphere(time,solar,weather);
    root.dataset.ambient=state.phase;root.dataset.weather=weather;
    for(const key of ['light','sky','edge','disc','sun','moon','stars','cloud','rain'])root.style.setProperty('--ambient-'+key,String(state[key]));
    root.style.setProperty('--ambient-x',state.x+'%');root.style.setProperty('--ambient-y',state.y+'%');
    if(!el('ambientControl'))return;
    const symbols={dawn:'◒',morning:'☀',day:'☀',sunset:'◓',night:'☾',clear:state.phase==='night'?'☾':'☀',cloudy:'☁',rain:'☂',storm:'ϟ',snow:'❄',fog:'≋'};
    const icon=weather==='unknown'?symbols[state.phase]:symbols[weather];
    el('ambientIcon').textContent=icon||symbols[state.phase];
    el('ambientSummary').textContent=preview?t('preview').split(' · ')[0]:Number.isFinite(data?.current?.temperature_2m)?Math.round(data.current.temperature_2m)+'°C':t(state.phase);
    el('ambientSummaryButton').setAttribute('aria-label',t('title')+' · '+t(state.phase));
    el('ambientTitle').textContent=t('title');
    el('ambientPhase').textContent=t(state.phase)+(weather!=='unknown'?' · '+t(weather):'');
    el('ambientClock').textContent=clock(new Date(time),data?.timezone);
    el('ambientSolar').textContent=(solar.actual?t('solar'):t('estimated'))+' '+clock(new Date(solar.rise),data?.timezone)+' / '+clock(new Date(solar.set),data?.timezone);
    el('ambientInfo').textContent=preview?t('preview'):!endpoint?t('needProvider'):t('consent');
    el('ambientStatus').textContent=preview?t('preview'):status==='lastKnown'&&!data?t('failed'):status?t(status)+(status==='lastKnown'&&data?' · '+clock(new Date(weatherFetchedAt),data.timezone):''):data?t('live')+' · '+clock(new Date(weatherFetchedAt),data.timezone):t('device');
    el('ambientEnable').textContent=t('enable');el('ambientRefresh').textContent=t('refresh');el('ambientDisable').textContent=t('disable');
    el('ambientEnable').hidden=preview||Boolean(coords)||!endpoint;
    el('ambientEnable').disabled=pending;el('ambientRefresh').hidden=preview||!coords;el('ambientRefresh').disabled=pending;
    el('ambientDisable').hidden=preview||!coords;el('ambientSource').hidden=!data;
    el('ambientSourceLabel').textContent=t('source')+' ';
    el('ambientAttribution').textContent=config.attributionName||'Open-Meteo';
    try{const u=new URL(config.attributionUrl||'https://open-meteo.com/');el('ambientAttribution').href=u.protocol==='https:'?u.href:'https://open-meteo.com/';}catch{el('ambientAttribution').href='https://open-meteo.com/';}
  }
  async function fetchWeather(){
    if(!coords||!endpoint||preview||pending)return;
    const request=++sequence,snapshot={...coords};pending=true;status='loading';lastAttemptAt=Date.now();render();
    const abort=new AbortController();controller=abort;const timeout=setTimeout(()=>abort.abort(),10000);
    try{
      const url=new URL(endpoint);
      const params={latitude:String(snapshot.lat),longitude:String(snapshot.lon),current:'temperature_2m,weather_code,precipitation',daily:'sunrise,sunset',timezone:'auto',timeformat:'unixtime',forecast_days:'2'};
      for(const [k,v] of Object.entries(params))url.searchParams.set(k,v);
      const response=await fetch(url,{signal:abort.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
      if(!response.ok)throw new Error('Weather HTTP '+response.status);
      const data=await response.json();
      if(!Number.isFinite(data?.current?.weather_code)||typeof data?.timezone!=='string')throw new Error('Invalid weather response');
      if(request!==sequence)return;
      weatherData=data;weatherFetchedAt=Date.now();status='';
    }catch(error){if(request===sequence){console.warn('CLUFF ambient weather:',error.message);status=validWeather()?'lastKnown':'failed';if(!validWeather())weatherData=null;}}
    finally{clearTimeout(timeout);if(request===sequence){controller=null;pending=false;render();}}
  }
  function requestLocation(){
    if(preview||!endpoint||pending)return;
    if(!navigator.geolocation){status='denied';render();return;}
    const request=++sequence;pending=true;status='permission';render();
    navigator.geolocation.getCurrentPosition(position=>{
      if(request!==sequence)return;
      const approximate=roundedLocation(position.coords);pending=false;
      if(!approximate){status='denied';render();return;}
      coords=approximate;weatherData=null;status='';
      try{sessionStorage.setItem(storageKey,JSON.stringify(coords));}catch{}
      void fetchWeather();
    },()=>{if(request!==sequence)return;disableWeather();status='denied';render();},{enableHighAccuracy:false,timeout:12000,maximumAge:300000});
  }
  function disableWeather(){
    sequence++;controller?.abort();controller=null;coords=null;weatherData=null;pending=false;status='';lastAttemptAt=0;weatherFetchedAt=0;
    try{sessionStorage.removeItem(storageKey);}catch{}render();
  }
  function addVisuals(){
    const hero=document.querySelector('.cluff-winter-hero');
    if(hero){
      const sky=document.createElement('div');sky.className='ambient-hero-sky';sky.setAttribute('aria-hidden','true');
      for(const cls of ['ambient-sun-disc','ambient-moon-disc']){const item=document.createElement('span');item.className=cls;sky.append(item);}
      for(let i=0;i<29;i++){
        const star=document.createElement('span');star.className='ambient-star';
        const vals={'--x':((i*37+13)%97+1)+'%','--y':((i*23+7)%70+4)+'%','--s':(1+(i%4)*.45)+'px','--alpha':String(.19+(i%5)*.11),'--d':(6+i%8)+'s','--delay':(-i*.7)+'s'};
        for(const [k,v] of Object.entries(vals))star.style.setProperty(k,v);sky.append(star);
      }
      const clouds=document.createElement('div');clouds.className='ambient-clouds';
      for(let i=0;i<3;i++){const cloud=document.createElement('span');cloud.className='ambient-cloud-shape';clouds.append(cloud);}
      sky.append(clouds);hero.prepend(sky);
    }
    const layer=document.createElement('div');layer.className='ambient-weather-layer';layer.setAttribute('aria-hidden','true');
    for(let i=0;i<34;i++){
      const drop=document.createElement('span');drop.className='ambient-drop';
      const vals={'--x':((i*41+7)%108+3)+'%','--len':(20+(i*11)%42)+'px','--alpha':String(.1+(i%6)*.035),'--d':(.78+(i%8)*.12)+'s','--delay':(-i*.29)+'s','--snow':(2+i%3*.8)+'px','--snow-d':(12+i%8*2)+'s'};
      for(const [k,v] of Object.entries(vals))drop.style.setProperty(k,v);layer.append(drop);
    }
    document.body.prepend(layer);
  }
  function tick(){if(document.hidden)return;render();if(coords&&endpoint&&!preview&&!pending&&Date.now()-lastAttemptAt>=20*MIN)void fetchWeather();}
  function mount(){
    if(!el('ambientControl'))return;
    addVisuals();
    el('ambientEnable').addEventListener('click',requestLocation);el('ambientRefresh').addEventListener('click',requestLocation);el('ambientDisable').addEventListener('click',disableWeather);
    document.addEventListener('pointerdown',event=>{if(!el('ambientControl').contains(event.target))el('ambientControl').open=false;});
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&el('ambientControl').open){el('ambientControl').open=false;el('ambientSummaryButton').focus();}});
    new MutationObserver(render).observe(root,{attributes:true,attributeFilter:['lang']});
    if(endpoint&&!preview){try{const saved=JSON.parse(sessionStorage.getItem(storageKey));if(saved)coords=roundedLocation({latitude:saved.lat,longitude:saved.lon});}catch{}}
    render();requestAnimationFrame(()=>requestAnimationFrame(()=>{root.dataset.ambientReady='true';}));
    if(coords)void fetchWeather();
    setInterval(tick,20000);
    document.addEventListener('visibilitychange',tick);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
