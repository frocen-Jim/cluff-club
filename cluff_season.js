/* Select the seasonal visual theme using the calendar in Laos. */
(() => {
  'use strict';
  const TIME_ZONE = 'Asia/Vientiane';
  const themes = ['default','winter','halloween','lunar-new-year','lao-new-year','valentine'];
  const gregorian = new Intl.DateTimeFormat('en-US-u-ca-gregory-nu-latn', {timeZone:TIME_ZONE, month:'numeric', day:'numeric'});
  let lunar;
  try { lunar = new Intl.DateTimeFormat('en-US-u-ca-chinese-nu-latn', {timeZone:TIME_ZONE, month:'numeric', day:'numeric'}); } catch (_) { lunar = null; }

  function parts(format, date) {
    return Object.fromEntries(format.formatToParts(date).filter(part=>part.type==='month'||part.type==='day').map(part=>[part.type,part.value]));
  }
  function getSeason(date = new Date()) {
    const {month,day}=parts(gregorian,date);
    const m=Number(month), d=Number(day);
    // The first 15 days of the Chinese lunar year take precedence over other
    // nearby visual themes when the calendar windows overlap.
    if(lunar && lunar.resolvedOptions().calendar==='chinese') {
      const lunarDate=parts(lunar,date);
      if(lunarDate.month==='1' && Number(lunarDate.day)>=1 && Number(lunarDate.day)<=15) return 'lunar-new-year';
    }
    if((m===12&&d>=15)||(m===1&&d<=7)) return 'winter';
    if((m===10&&d>=24)||(m===11&&d<=2)) return 'halloween';
    if(m===4&&d>=12&&d<=18) return 'lao-new-year';
    if(m===2&&d>=10&&d<=14) return 'valentine';
    return 'default';
  }

  // Export the pure date calculation for local tests without a browser.
  if(typeof module==='object' && module.exports) {module.exports={getSeason};return;}
  const requested=new URLSearchParams(location.search).get('season');
  // Preview URLs are temporary, and never change the automatic setting.
  const override=themes.includes(requested)?requested:null;
  const glyphs={default:'✦',winter:'❄',halloween:'✦','lunar-new-year':'✦','lao-new-year':'·',valentine:'♡'};
  function applySeason() {
    const season=override||getSeason();
    document.documentElement.dataset.season=season;
    for(const flake of document.querySelectorAll('.winter-flake.crystal')) flake.textContent=glyphs[season];
  }
  applySeason();
  document.addEventListener('DOMContentLoaded',applySeason,{once:true});
  // Update a page that stays open when the local day changes.
  if(!override) {
    setInterval(applySeason,60000);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)applySeason();});
  }
})();
