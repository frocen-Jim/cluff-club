// CLUFF Promotion Center. Display-only fallback; requests require Supabase.
(() => {
  'use strict';
  const $ = (s, root=document) => root.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+({
    flame:'<path d="M12 22c4 0 7-3 7-7 0-3-2-6-5-8 0 3-1 4-2 5-2-3-3-6-2-10-5 4-7 9-7 13 0 4 4 7 9 7Z"/>',
    spark:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z"/>',
    crown:'<path d="m2 7 5 4 5-7 5 7 5-4-3 13H5L2 7Z"/><path d="M5 16h14"/>',
    check:'<path d="m5 12 4 4L19 6"/>'
  }[name]||'')+'</svg>';
  const seed = [
    ['boost-1','boost',1,3],['boost-7','boost',7,8],['premium-7','premium',7,15],
    ['premium-14','premium',14,28],['premium-28','premium',28,50],
    ['elite-7','elite',7,30],['elite-14','elite',14,55],['elite-28','elite',28,100]
  ].map(([id,tier,duration_days,price])=>({id,tier,duration_days,price,currency:'USDT'}));
  const copy = {
    th:{nav:'โปรโมตโปรไฟล์',heading:'ให้คนค้นพบคุณมากขึ้น',intro:'เลือกแพ็กเกจเพื่อจัดลำดับโปรไฟล์ของคุณในหน้าสมาชิก',tag:'โปรไฟล์โปรโมต',plans:'แพ็กเกจทั้งหมด',history:'รายการของฉัน',choose:'เลือก',day:'วัน',preview:'ตัวอย่างราคา — ระบบส่งคำขอยังไม่เชื่อมต่อ',manual:'ส่งคำขอให้แอดมินตรวจสอบก่อนเปิดแพ็กเกจ ยังไม่มีการตัดเงินหรือรับชำระเงินผ่านหน้านี้',footer:'การโปรโมตไม่รับประกันยอดเข้าชมหรือยอดติดต่อ และไม่ใช่การยืนยันตัวตน',loading:'กำลังโหลดข้อมูล…',none:'ยังไม่มีคำขอ',login:'เข้าสู่ระบบเพื่อส่งคำขอและดูประวัติ',missing:'ไม่สามารถโหลดแพ็กเกจจากระบบได้ ลองใหม่ภายหลัง',confirmTitle:'ตรวจสอบคำขอ',duration:'ระยะเวลา',total:'ราคาเสนอ',back:'ย้อนกลับ',confirm:'ส่งคำขอ',signIn:'เข้าสู่ระบบ',success:'ส่งคำขอสำเร็จ รอแอดมินติดต่อและตรวจสอบ',cancelled:'ยกเลิกคำขอแล้ว',cancel:'ยกเลิกคำขอ',cancelCheck:'ยืนยันยกเลิกคำขอนี้?',error:'ทำรายการไม่สำเร็จ ลองใหม่ภายหลัง',active:'คุณมีแพ็กเกจที่ยังไม่หมดอายุ รอให้หมดอายุก่อนส่งคำขอใหม่',pending:'คุณมีคำขอที่รอตรวจสอบอยู่แล้ว',public:'กรุณาสร้างโปรไฟล์สาธารณะก่อน',unavailable:'แพ็กเกจนี้ไม่เปิดรับคำขอแล้ว',refresh:'รีเฟรช',pendingStatus:'รอตรวจสอบ',approved:'อนุมัติแล้ว',declined:'ไม่อนุมัติ',cancelledStatus:'ยกเลิกแล้ว',expired:'หมดอายุ',close:'ปิด',start:'เริ่ม',end:'หมดอายุ',noCharge:'ยังไม่มีการชำระเงิน',tiers:{elite:['อันดับแรกในผลการค้นหาที่ตรงกัน','สัญลักษณ์โปรโมตระดับ Elite','อยู่เหนือ Premium และ Boost'],premium:['ลำดับรองจาก Elite','สัญลักษณ์โปรโมตระดับ Premium','อยู่เหนือ Boost และโปรไฟล์ทั่วไป'],boost:['ขึ้นก่อนโปรไฟล์ทั่วไป','สัญลักษณ์โปรโมต Boost','เหมาะสำหรับโปรโมตระยะสั้น']},desc:{elite:'การมองเห็นระดับสูงสุด',premium:'เพิ่มความโดดเด่นให้โปรไฟล์',boost:'เริ่มโปรโมตแบบยืดหยุ่น'}},
    en:{nav:'Promote profile',heading:'Get discovered more often',intro:'Choose a package to prioritize your profile in the member directory.',tag:'Promoted profiles',plans:'All packages',history:'My requests',choose:'Choose',day:'days',preview:'Sample pricing — request service is not connected',manual:'Submit a request for admin review before activation. No payments are collected on this page.',footer:'Promotion does not guarantee views or contact, and is separate from identity verification.',loading:'Loading…',none:'No requests yet',login:'Sign in to submit and view requests',missing:'Could not load packages. Please try again later.',confirmTitle:'Review your request',duration:'Duration',total:'Quoted price',back:'Back',confirm:'Submit request',signIn:'Sign in',success:'Request submitted. Await admin review and contact.',cancelled:'Request cancelled',cancel:'Cancel request',cancelCheck:'Cancel this request?',error:'Could not complete the request. Try again later.',active:'You already have an active promotion. Wait for it to expire.',pending:'You already have a pending request.',public:'Create a public profile first.',unavailable:'This package is no longer available.',refresh:'Refresh',pendingStatus:'Pending review',approved:'Approved',declined:'Declined',cancelledStatus:'Cancelled',expired:'Expired',close:'Close',start:'Starts',end:'Expires',noCharge:'No payment collected',tiers:{elite:['First among matching profiles','Elite promotion badge','Above Premium and Boost'],premium:['Second only to Elite','Premium promotion badge','Above Boost and regular profiles'],boost:['Above regular profiles','Boost promotion badge','Short-term promotion']},desc:{elite:'Highest placement priority',premium:'Make your profile stand out',boost:'Flexible short-term visibility'}}
  };
  const tierNames={elite:'ELITE',premium:'PREMIUM',boost:'BOOST'};
  const tierIcons={elite:'crown',premium:'spark',boost:'flame'};
  let api=null, plans=seed, ready=false, tab='plans', chosen={}, confirmPlan=null, requests=[], notice='', working=false, rev=0;
  const lang=()=>($('#languageSelect')?.value==='en'?'en':'th');
  const t=()=>copy[lang()];
  const dialog=document.createElement('dialog');dialog.className='promo-dialog';dialog.id='cluffPromotion';dialog.setAttribute('aria-labelledby','promoTitle');
  dialog.innerHTML='<div class="promo-inner"><header class="promo-header"><div class="promo-brand">cluff<b>.</b> <span style="font-size:13px;color:#d8b36a;letter-spacing:0;font-weight:600">Promotion</span></div><button class="promo-close" type="button" data-promo-close>×</button></header><section class="promo-intro"><div><h2 id="promoTitle"></h2><p id="promoIntro"></p></div><span class="promo-pill" id="promoTag"></span></section><div class="promo-tabs"><button type="button" data-tab="plans"></button><button type="button" data-tab="history"></button></div><p class="promo-notice" role="status" id="promoNotice"></p><div id="promoContent"></div><p class="promo-footer" id="promoFooter"></p></div>';
  document.body.append(dialog);
  const body=$('#promoContent',dialog);
  let lastOpener=null;
  dialog.addEventListener('close',()=>{++rev;confirmPlan=null;requests=[];lastOpener?.focus();});
  function labels(){
    document.querySelectorAll('[data-promo-open]').forEach(b=>{b.innerHTML=icon('flame')+'<span>'+esc(t().nav)+'</span>';});
    $('.promo-close',dialog).setAttribute('aria-label',t().close);
    $('#promoTitle',dialog).textContent=t().heading;$('#promoIntro',dialog).textContent=t().intro;
    $('#promoTag',dialog).textContent=t().tag;$('#promoFooter',dialog).textContent=t().footer;
    dialog.querySelectorAll('[data-tab]').forEach(b=>{b.textContent=t()[b.dataset.tab];b.setAttribute('aria-selected',String(tab===b.dataset.tab));});
  }
  function errorMessage(err){
    const s=String(err?.message||'');
    for(const [code,key] of [['PUBLIC_PROFILE_REQUIRED','public'],['PROMOTION_ALREADY_ACTIVE','active'],['REQUEST_ALREADY_PENDING','pending'],['PLAN_NOT_AVAILABLE','unavailable'],['SIGN_IN_REQUIRED','login']])if(s.includes(code))return t()[key];
    return t().error;
  }
  const price=p=>Number(p.price).toLocaleString('en-US',{maximumFractionDigits:2})+' '+p.currency;
  const day=p=>p.duration_days+' '+t().day;
  function draw(){
    labels();$('#promoNotice',dialog).textContent=notice||(!ready?t().preview:t().manual);
    if(confirmPlan){
      const p=confirmPlan;
      body.innerHTML='<h3 style="margin:0">'+esc(t().confirmTitle)+'</h3><div class="promo-summary"><span>'+esc(t().plans)+'</span><strong>CLUFF '+esc(tierNames[p.tier])+'</strong><span>'+esc(t().duration)+'</span><strong>'+esc(day(p))+'</strong><span>'+esc(t().total)+'</span><strong>'+esc(price(p))+'</strong></div><p class="promo-muted" style="margin-bottom:14px">'+esc(t().manual)+'</p><div class="promo-actions"><button class="promo-cancel" data-back type="button">'+esc(t().back)+'</button><button class="promo-confirm" data-confirm type="button" '+(working||!ready?'disabled':'')+'>'+esc(api?.getUser()?t().confirm:t().signIn)+'</button></div>';
      return;
    }
    if(tab==='history'){
      if(!api?.getUser()){
        body.innerHTML='<p class="promo-muted">'+esc(t().login)+'</p><button class="promo-submit" data-login type="button" style="max-width:220px;margin-top:15px">'+esc(t().signIn)+'</button>';
        return;
      }
      if(working){body.textContent=t().loading;return;}
      const status=p=>p.status==='approved'&&p.ends_at&&Date.parse(p.ends_at)<=Date.now()?t().expired:p.status==='pending'?t().pendingStatus:p.status==='cancelled'?t().cancelledStatus:t()[p.status]||p.status;
      const dt=v=>v?new Date(v).toLocaleString(lang()==='th'?'th-TH':'en-GB'):'—';
      body.innerHTML='<button class="promo-cancel" data-refresh type="button" style="margin-bottom:12px">'+esc(t().refresh)+'</button>'+(requests.length?requests.map(p=>'<article class="promo-order"><div><b>CLUFF '+esc(tierNames[p.tier]||p.tier)+'</b><small>'+esc(day(p)+' · '+price(p))+'</small><small>'+esc(dt(p.created_at))+'</small>'+(p.ends_at?'<small>'+esc(t().end+' '+dt(p.ends_at))+'</small>':'')+'</div><span class="promo-order-status">'+esc(status(p))+'</span>'+(p.status==='pending'?'<button class="promo-cancel" data-cancel="'+esc(p.id)+'" type="button">'+esc(t().cancel)+'</button>':'')+'</article>').join(''):'<p class="promo-muted">'+esc(t().none)+'</p>');
      return;
    }
    body.innerHTML='<div class="promo-cards">'+['boost','premium','elite'].map(tier=>{
      const options=plans.filter(p=>p.tier===tier).sort((a,b)=>a.duration_days-b.duration_days);
      if(!options.length)return '';
      if(!options.some(p=>p.id===chosen[tier]))chosen[tier]=options[0].id;
      return '<section class="promo-card" data-tier="'+tier+'"><div class="promo-card-top"><span class="promo-tier-icon">'+icon(tierIcons[tier])+'</span><h3>'+tierNames[tier]+'</h3></div><p class="promo-card-desc">'+esc(t().desc[tier])+'</p><ul class="promo-features">'+t().tiers[tier].map(f=>'<li>'+icon('check')+'<span>'+esc(f)+'</span></li>').join('')+'</ul><div class="promo-options">'+options.map(p=>'<label class="promo-option"><input type="radio" name="promo-'+tier+'" value="'+esc(p.id)+'" '+(chosen[tier]===p.id?'checked':'')+'><span>'+esc(day(p))+'</span><strong>'+esc(price(p))+'</strong></label>').join('')+'</div><button type="button" class="promo-submit" data-choose="'+tier+'">'+esc(t().choose+' '+tierNames[tier])+'</button></section>';
    }).join('')+'</div>'+(plans.length?'':'<p class="promo-muted">'+esc(t().unavailable)+'</p>');
  }
  async function loadPlans(){
    if(!api)return; const token=++rev;ready=false;notice='';draw();
    try{
      const {data,error}=await api.supabase.from('cluff_promotion_plans').select('id,tier,duration_days,price,currency').order('duration_days');
      if(token!==rev||!dialog.open)return;
      if(error)throw error;
      plans=(data||[]).filter(p=>tierNames[p.tier]&&Number.isFinite(Number(p.price))&&Number(p.price)>0&&Number.isInteger(p.duration_days));ready=true;draw();
    }catch(e){if(token!==rev)return;plans=seed;ready=false;notice=t().missing;draw();}
  }
  async function loadHistory(message=''){
    const token=++rev;requests=[];notice=message; if(!api?.getUser()){working=false;draw();return;}
    const uid=api.getUser().id;working=true;draw();
    try{
      const {data,error}=await api.supabase.from('cluff_promotion_requests').select('id,tier,duration_days,price,currency,status,created_at,ends_at').eq('profile_id',uid).order('created_at',{ascending:false}).limit(50);
      if(token!==rev||!dialog.open||api?.getUser()?.id!==uid)return;
      if(error)throw error;requests=data||[];
    }catch(e){if(token!==rev)return;notice=errorMessage(e);}
    if(token===rev){working=false;draw();}
  }
  function open(opener){
    if(dialog.open)return;lastOpener=opener;tab='plans';confirmPlan=null;notice='';working=false;ready=false;plans=seed;draw();dialog.showModal();loadPlans();
  }
  function login(){dialog.close();if(api)api.login();else $('#loginBtn')?.click();}
  document.addEventListener('click',e=>{
    const opener=e.target.closest('[data-promo-open]');if(!opener)return;
    e.preventDefault();$('#accountMenu')?.classList.remove('show');open(opener);
  });
  dialog.addEventListener('change',e=>{const r=e.target;if(r.matches('input[type=radio]'))chosen[r.name.replace('promo-','')]=r.value;});
  dialog.addEventListener('click',async e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-promo-close')){dialog.close();return;}
    if(b.hasAttribute('data-login')){login();return;}
    if(b.dataset.tab){if(working)return;tab=b.dataset.tab;confirmPlan=null;notice='';if(tab==='history')await loadHistory();else{draw();await loadPlans();}return;}
    if(b.hasAttribute('data-back')){if(working)return;confirmPlan=null;notice='';draw();return;}
    if(b.dataset.choose){confirmPlan=plans.find(p=>p.id===chosen[b.dataset.choose]);if(confirmPlan)draw();return;}
    if(b.hasAttribute('data-refresh')){await loadHistory();return;}
    if(b.hasAttribute('data-confirm')){
      if(working||!ready||!confirmPlan)return;if(!api.getUser()){login();return;}
      const p=confirmPlan,uid=api.getUser().id,token=++rev;working=true;notice='';draw();
      try{
        const {error}=await api.supabase.rpc('cluff_request_promotion',{p_plan_id:p.id,p_expected_price:Number(p.price),p_expected_days:p.duration_days});
        if(error)throw error;
        if(token!==rev||api.getUser()?.id!==uid||!dialog.open)return;
        confirmPlan=null;tab='history';working=false;await loadHistory(t().success);
      }catch(err){if(token!==rev)return;working=false;notice=errorMessage(err);draw();}
      return;
    }
    if(b.dataset.cancel&&!working&&window.confirm(t().cancelCheck)){
      const token=++rev;working=true;draw();
      try{const {error}=await api.supabase.rpc('cluff_cancel_promotion',{p_request_id:b.dataset.cancel});if(error)throw error;if(token!==rev)return;await loadHistory(t().cancelled);}
      catch(err){if(token!==rev)return;working=false;notice=errorMessage(err);draw();}
    }
  });
  $('#languageSelect')?.addEventListener('change',draw);
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  labels();
  window.CluffPromotion={connect(value){api=value;if(dialog.open)loadPlans();},sync(){if(dialog.open){if(tab==='history')loadHistory();else if(!working)draw();}},language:draw};
})();
