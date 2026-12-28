/* CLUFF unified member studio. Test credits only; all privileged actions use checked RPCs. */
(() => {
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const th=()=>$('#languageSelect')?.value!=='en', L=(a,b)=>th()?a:b;
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+({
 wallet:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 8V5l14-3v3m4 6h-6v5h6"/>',
 promotion:'<path d="M12 22c4 0 7-3 7-7 0-3-2-6-5-8 0 3-1 4-2 5-2-3-3-6-2-10-5 4-7 9-7 13 0 4 4 7 9 7Z"/>',
 agency:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 9h3m4 0h3M7 13h3m4 0h3m-7 8v-4h4v4"/>',
 reels:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="m10 9 5 3-5 3Z"/>',
 video:'<rect x="2" y="5" width="15" height="14" rx="2"/><path d="m17 10 5-3v10l-5-3"/>',
 verification:'<path d="m12 2 3 2 4 1 1 4 2 3-2 3-1 4-4 1-3 2-3-2-4-1-1-4-2-3 2-3 1-4 4-1Z"/><path d="m8 12 3 3 5-6"/>',
 admin:'<path d="m12 2 8 4v6c0 5-3 8-8 10-5-2-8-5-8-10V6Z"/><path d="m8 12 3 3 5-6"/>',elite:'<path d="m2 7 5 4 5-7 5 7 5-4-3 13H5Z"/>',premium:'<path d="M12 2 22 9l-10 13L2 9Z"/><path d="M2 9h20"/>',plus:'<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/>',boost:'<path d="M12 22c4 0 7-3 7-7 0-3-2-6-5-8 0 3-1 4-2 5-2-3-3-6-2-10-5 4-7 9-7 13 0 4 4 7 9 7Z"/>',check:'<path d="m5 12 4 4L19 6"/>',free:'<circle cx="12" cy="8" r="4"/><path d="M4 22v-3a8 8 0 0 1 16 0v3"/>'
}[k]||'')+'</svg>';
const tabs=['wallet','promotion','agency','reels','video','verification','admin'];
const memberTabs=new Set(['wallet','promotion','agency','verification','admin']);
const names=()=>({wallet:L('กระเป๋าเงิน','Wallet'),promotion:L('โปรโมตโปรไฟล์','Promotion'),agency:L('สังกัด','Agencies'),reels:'Moments',video:L('วิดีโอ','Videos'),verification:L('ยืนยันตัวตน','Verification'),admin:'Admin'});
const seed=[
 ['boost-7','promotion','boost',7,19900],['boost-14','promotion','boost',14,37900],['boost-28','promotion','boost',28,69900],
 ['plus-7','promotion','plus',7,39900],['plus-14','promotion','plus',14,74900],['plus-28','promotion','plus',28,139900],
 ['premium-7','promotion','premium',7,79900],['premium-14','promotion','premium',14,149900],['premium-28','promotion','premium',28,279900],
 ['elite-7','promotion','elite',7,129900],['elite-14','promotion','elite',14,244900],['elite-28','promotion','elite',28,459900],
 ['agency-standard','agency','standard',30,49900,20],['agency-premium','agency','premium',30,99900,50],['agency-elite','agency','elite',30,199900,150]
].map(([id,service,tier,days,cost,member_limit])=>({id,service,tier,days,cost,member_limit}));
const money=n=>'฿'+(Number(n||0)/100).toLocaleString(th()?'th-TH':'en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const date=v=>v?new Date(v).toLocaleString(th()?'th-TH':'en-GB'):'—';
const stat=s=>({"pending":L('รอตรวจสอบ','Pending'),"approved":L('อนุมัติแล้ว','Approved'),"rejected":L('ไม่อนุมัติ','Rejected'),"active":L('ใช้งานอยู่','Active'),"suspended":L('ถูกระงับ','Suspended'),"published":L('เผยแพร่แล้ว','Published'),"removed":L('นำออกแล้ว','Removed'),"left":L('ออกจากสังกัด','Left'),"resolved":L('จัดการแล้ว','Resolved'),"dismissed":L('ปิดรายงาน','Dismissed')}[s]||s);
const profileTier=p=>Date.parse(p?.boost_until)>Date.now()&&['elite','premium','plus','boost'].includes(p?.promotion_tier)?p.promotion_tier:Date.parse(p?.boost_until)>Date.now()?'boost':'free';
const limits=p=>({free:60,boost:180,plus:300,premium:600,elite:900}[profileTier(p)]);
const videoLimitText=p=>L('สูงสุด '+limits(p)/60+' นาที · '+'4K'+' · MP4/WebM ไม่เกิน 50 MB','Up to '+limits(p)/60+' min · '+'4K'+' · MP4/WebM up to 50 MB');
let uploadOnOpen=false;
let api=null, enabled=false, admin=false, plans=seed, tab='wallet', notice='', busy=false, seq=0, state={}, selection={}, roomId=null, videoMode='all', videoFocus=null, profileFilter=null, videoPageSize=12, opener=null, observer=null, lastUser=null, previewUrl=null;
const user=()=>api?.getUser?.(), canWrite=()=>enabled&&Boolean(api);
const isAdmin=()=>!!user()&&admin&&lastUser===user().id;
const allowed=k=>tabs.includes(k)&&(!memberTabs.has(k)||!!user())&&(k!=='admin'||isAdmin());
const dialog=document.createElement('dialog');dialog.id='cluffHub';dialog.className='hub-dialog';dialog.setAttribute('aria-labelledby','hubTitle');
dialog.innerHTML='<header class="hub-head"><div><span class="hub-brand">cluff<b>.</b></span><small>MEMBER STUDIO</small></div><button type="button" class="hub-iconbtn" data-hub-action="close" aria-label="Close">✕</button></header><div class="hub-layout"><nav class="hub-tabs" id="hubTabs" aria-label="Member studio"></nav><main class="hub-main"><div class="hub-title-row"><h2 id="hubTitle"></h2><button type="button" class="hub-iconbtn" data-hub-action="refresh" aria-label="Refresh">↻</button></div><p class="hub-note hub-notice" id="hubStatus" role="status"></p><div id="hubBody"></div></main></div>';
document.body.append(dialog);const body=$('#hubBody',dialog), status=$('#hubStatus',dialog);
const btn=(text,action,data='',cls='',disabled=false)=>'<button type="button" class="hub-button '+cls+'" data-hub-action="'+esc(action)+'" '+data+(disabled?' disabled':'')+'>'+esc(text)+'</button>';
const empty=(msg)=>'<p class="hub-muted">'+esc(msg||L('ยังไม่มีรายการ','No items yet'))+'</p>';
const row=(title,sub,action='')=>'<div class="hub-row"><div><strong>'+esc(title)+'</strong><small>'+esc(sub)+'</small></div>'+action+'</div>';
const pill=s=>'<span class="hub-pill">'+esc(stat(s))+'</span>';
const formField=(label,html)=>'<label class="hub-field"><span>'+esc(label)+'</span>'+html+'</label>';
const guest=()=>'<div class="hub-card"><p class="hub-muted">'+esc(L('สมัครสมาชิกฟรีและเข้าสู่ระบบเพื่อใช้บริการ','Create a free account and sign in to use this service.'))+'</p>'+btn(L('เข้าสู่ระบบ','Sign in'),'login')+'</div>';
const accessNote=()=>'<p class="hub-note">'+esc(L('โหมดทดสอบ: ใช้เครดิตจำลองเท่านั้น ไม่ใช่เงินฝากจริง ห้ามโอนเงินจริง','Test mode: simulated credits only. Do not send real money.'))+'</p>';
const profileLink=(id,name)=>btn(name||L('ดูโปรไฟล์','Profile'),'profile','data-id="'+esc(id)+'"','alt');
function labels(){
 dialog.dataset.member=String(!!user());
 $$('[data-hub-open]:not([data-video-id]):not([data-profile-id])').forEach(b=>{
  const n=b.dataset.hubOpen, upload=b.dataset.hubUpload==='true';
  b.innerHTML=icon(n)+'<span>'+esc(upload?L('＋ สร้างวิดีโอ','＋ Create video'):names()[n]||n)+'</span>';
  b.hidden=!allowed(n)||(upload&&!user());
 });
 $('#hubTabs',dialog).innerHTML=tabs.filter(k=>k!=='video'&&allowed(k)).map(k=>'<button type="button" data-hub-tab="'+k+'" aria-selected="'+String(tab===k)+'">'+icon(k)+esc(names()[k])+'</button>').join('');
 $('#hubTitle',dialog).textContent=names()[tab]||'CLUFF';
 status.textContent=notice||(!enabled?L('ตัวอย่างระบบ · ต้องเปิด Beta ใน Supabase ก่อนจึงจะส่งข้อมูลได้','Preview · enable Beta in Supabase to activate actions.'):L('BETA · เครดิตทดสอบเท่านั้น ไม่รับเงินจริง','BETA · test credits only; no real payments'));
}
async function rpc(name,args={}){const {data,error}=await api.supabase.rpc('cluff_hub_'+name,args);if(error)throw error;return data;}
async function rows(table,fn=q=>q){let q=api.supabase.from('cluff_hub_'+table).select('*');const {data,error}=await fn(q);if(error)throw error;return data||[];}
async function own(table,fn=q=>q){if(!user())return [];return rows(table,q=>fn(q.eq('profile_id',user().id)));}
async function members(ids){
 const unique=[...new Set(ids.filter(Boolean))];if(!unique.length)return {};
 const {data,error}=await api.supabase.from('member_directory').select('id,display_name,photo_url,boost_until,promotion_tier,is_verified').in('id',unique);
 if(error)return {};return Object.fromEntries((data||[]).map(p=>[p.id,p]));
}
async function urls(videos){const out={};await Promise.all(videos.map(async v=>{try{const {data,error}=await api.supabase.storage.from('cluff-beta-videos').createSignedUrl(v.storage_path,600);if(!error&&data?.signedUrl)out[v.id]=data.signedUrl;}catch{}}));return out;}
function errText(e){const s=String(e?.message||'');const msgs={BETA_DISABLED:L('ระบบ Beta ยังไม่เปิด','Beta is disabled'),INSUFFICIENT_CREDIT:L('เครดิตไม่เพียงพอ','Not enough test credits'),PROMOTION_ACTIVE:L('แพ็กเกจปัจจุบันยังไม่หมดอายุ','Existing promotion is still active'),PUBLIC_PROFILE_REQUIRED:L('กรุณาสร้างโปรไฟล์สาธารณะก่อน','Create a public profile first'),ALREADY_IN_AGENCY:L('คุณมีสังกัดอยู่แล้ว กรุณาออกจากสังกัดเดิมก่อน','You already belong to an agency'),AGENCY_FULL:L('สังกัดเต็มแล้ว','Agency is full'),VIDEO_LIMIT:L('วิดีโอเกินเงื่อนไขแพ็กเกจ','Video exceeds package limits'),PENDING_LIMIT:L('มีวิดีโอรอตรวจสอบครบ 3 รายการแล้ว','Three videos are already pending'),PHOTO_CHANGED:L('รูปโปรไฟล์เปลี่ยน กรุณาปฏิเสธและขอใหม่','Photo changed; reject and request again'),PHOTO_REQUIRED_OR_ALREADY_VERIFIED:L('ต้องมีรูปโปรไฟล์และยังไม่ผ่านการยืนยัน','A photo is required and profile must be unverified'),PLAN_CHANGED:L('ราคาเปลี่ยน กรุณาโหลดรายการใหม่','Price changed; refresh plans')};return Object.keys(msgs).find(k=>s.includes(k))?msgs[Object.keys(msgs).find(k=>s.includes(k))]:L('ไม่สามารถทำรายการได้ กรุณาตรวจสอบข้อมูลและลองใหม่','Request failed; check your data and try again');}
async function setup(){
 if(!api){enabled=false;admin=false;return;}
 const uid=user()?.id||null;
 try{const result=await Promise.all([rpc('enabled'),rpc('is_admin'),rows('plans',q=>q.eq('enabled',true).order('days'))]);if(uid!==(user()?.id||null))return;enabled=result[0]===true;admin=result[1]===true;plans=result[2].length?result[2]:seed;}
 catch{if(uid===(user()?.id||null)){enabled=false;admin=false;plans=seed;}}
}
async function load(next=tab,message=''){
 if(!allowed(next)){if(dialog.open)dialog.close();return;}
 tab=next;notice=message;state={};const token=++seq;const uid=user()?.id;observer?.disconnect();clearPreview();labels();
 body.innerHTML='<p class="hub-muted">'+esc(L('กำลังโหลด…','Loading…'))+'</p>';
 if(!api||!enabled){draw();return;}
 try{
  let result={};
  if(next==='wallet'&&uid){
    const [wallet,ledger,topups]=await Promise.all([own('wallets'),own('ledger',q=>q.order('created_at',{ascending:false}).limit(30)),own('topups',q=>q.order('created_at',{ascending:false}).limit(20))]);result={wallet:wallet[0],ledger,topups};
  }else if(next==='promotion'&&uid){
    const [wallet,promotions]=await Promise.all([own('wallets'),own('promotions',q=>q.order('created_at',{ascending:false}).limit(20))]);result={wallet:wallet[0],promotions};
  }else if(next==='agency'){
    const [agencies,mine,memberships]=await Promise.all([rows('agencies',q=>q.eq('status','active').gt('expires_at',new Date().toISOString()).order('created_at',{ascending:false}).limit(100)),uid?rows('agencies',q=>q.eq('owner_id',uid).order('created_at',{ascending:false}).limit(20)):[],uid?own('agency_members',q=>q.order('created_at',{ascending:false}).limit(30)):[]]);
    const owned=mine.find(a=>['pending','active','suspended'].includes(a.status));
    const applications=owned?await rows('agency_members',q=>q.eq('agency_id',owned.id).order('created_at',{ascending:false}).limit(200)):[];
    result={agencies,mine,owned,memberships,applications,people:await members([...agencies.map(a=>a.owner_id),...applications.map(m=>m.profile_id)])};
    if(roomId){
      const agency=agencies.find(a=>a.id===roomId)||mine.find(a=>a.id===roomId);
      if(agency){const [roster,allowed]=await Promise.all([rpc('agency_roster',{p_id:roomId}),rpc('room_access',{p_id:roomId})]);const posts=allowed?await rows('agency_posts',q=>q.eq('agency_id',roomId).order('created_at',{ascending:false}).limit(40)):[];
       result.room={agency,roster,allowed,posts,people:await members(posts.map(p=>p.profile_id))};}
      else roomId=null;
    }
  }else if(next==='verification'&&uid){result={requests:await own('verifications',q=>q.order('created_at',{ascending:false}).limit(15))};}
  else if((next==='reels'||next==='video')){
    const kind=next==='reels'?'reel':'video';
    const [likes,saves]=uid?await Promise.all([own('video_likes'),own('video_saves')]):[[],[]];
    const savedIds=saves.map(v=>v.video_id);
    let vids=videoMode==='saved'&&!savedIds.length?[]:await rows('videos',q=>{
      q=q.eq('kind',kind).order('created_at',{ascending:false}).limit(videoPageSize);
      if(videoFocus)q=q.eq('id',videoFocus);
      if(profileFilter)q=q.eq('profile_id',profileFilter);
      if(videoMode==='mine'&&uid)q=q.eq('profile_id',uid);else q=q.eq('status','published');
      if(videoMode==='saved')q=q.in('id',savedIds);
      return q;
    });
    const [people,media,counts]=await Promise.all([members(vids.map(v=>v.profile_id)),urls(vids),vids.length?rpc('video_counts',{p_ids:vids.map(v=>v.id)}):[]]);
    result={videos:vids,people,media,likes:new Set(likes.map(v=>v.video_id)),saves:new Set(savedIds),counts:Object.fromEntries((counts||[]).map(c=>[c.video_id,c]))};
  }else if(next==='admin'&&admin){
    const [topups,agencies,verifications,videos,reports,verified,active]=await Promise.all([
      rows('topups',q=>q.eq('status','pending').order('created_at').limit(100)),
      rows('agencies',q=>q.eq('status','pending').order('created_at').limit(100)),
      rows('verifications',q=>q.eq('status','pending').order('created_at').limit(100)),
      rows('videos',q=>q.eq('status','pending').order('created_at').limit(25)),
      rows('reports',q=>q.eq('status','pending').order('created_at').limit(100)),
      api.supabase.from('member_directory').select('id,display_name').eq('is_verified',true).limit(100),
      rows('agencies',q=>q.eq('status','active').limit(100))
    ]);
    if(verified.error)throw verified.error;
    const reportIds=[...new Set(reports.map(r=>r.video_id))];const reported=reportIds.length?await rows('videos',q=>q.in('id',reportIds)):[];
    result={topups,agencies,verifications,videos,reports,reported,verified:verified.data||[],active,media:await urls([...videos,...reported]),people:await members([...topups.map(x=>x.profile_id),...agencies.map(x=>x.owner_id),...verifications.map(x=>x.profile_id),...videos.map(x=>x.profile_id),...reports.map(x=>x.reporter)])};
  }
  if(token!==seq||uid!==user()?.id||!dialog.open)return;state=result;draw();
 }catch(e){if(token!==seq||!dialog.open)return;notice=errText(e);labels();body.innerHTML=empty(notice)+btn(L('ลองอีกครั้ง','Retry'),'refresh');}
}
function open(next='reels',trigger=null,options={}){
 if(!allowed(next)){if(dialog.open)dialog.close();if(!user()&&memberTabs.has(next))api?.login?.();return;}
 if(next==='video'&&!options.videoId&&!options.profileId&&!user()){api?.login?.();return;}
 if(options.upload&&!user()){api?.login?.();return;}
 if(dialog.open)$$('video',dialog).forEach(v=>v.pause());
 else if(typeof document.querySelectorAll==='function')$$('#cluffFeedPage video').forEach(v=>v.pause());
 opener=trigger||document.activeElement;roomId=null;
 uploadOnOpen=Boolean(options.upload);
 videoMode=next==='video'&&!options.videoId&&!options.profileId?'mine':'all';
 videoFocus=options.videoId||null;profileFilter=options.profileId||null;videoPageSize=12;notice='';tab=next;
 if(!dialog.open)dialog.showModal();void load(next);
}
function authRequired(){if(!user()){dialog.close();api?.login?.();return false;}if(!user().profile?.is_public){dialog.close();api?.editProfile?.();return false;}return true;}
function clearPreview(){if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null;}}
function drawWallet(){
 if(!user())return accessNote()+guest();
 const balance=state.wallet?.balance||0;
 return accessNote()+'<div class="hub-balance"><div><div class="hub-muted">'+esc(L('เครดิตทดสอบคงเหลือ','Test credit balance'))+'</div><div class="hub-money">'+money(balance)+'</div></div>'+btn(L('ขอเครดิตทดสอบ','Request test credit'),'showTopup','', '',!canWrite())+'</div><div id="hubTopupForm"></div><section class="hub-section"><h3>'+esc(L('คำขอเติมเครดิต','Credit requests'))+'</h3>'+((state.topups||[]).map(x=>row(money(x.amount),date(x.created_at),pill(x.status))).join('')||empty())+'</section><section class="hub-section"><h3>'+esc(L('ประวัติรายการ','Transaction history'))+'</h3>'+((state.ledger||[]).map(x=>row((x.delta>0?'+':'−')+money(Math.abs(x.delta)),x.description+' · '+date(x.created_at))).join('')||empty())+'</section>';
}
const tierFeature=t=>({free:[L('โพสต์ข้อความ รูป และวิดีโอ','Post text, photos and video'),L('ใช้งานฟรี • ลำดับสมาชิกทั่วไป','Free · regular placement')],boost:[L('แสดงเหนือสมาชิกทั่วไป','Above free members'),L('วิดีโอสูงสุด 3 นาที','Video up to 3 min')],plus:[L('แสดงเหนือ BOOST','Above Boost'),L('วิดีโอสูงสุด 5 นาที','Video up to 5 min')],premium:[L('แสดงรองจาก ELITE','Second to Elite'),L('วิดีโอสูงสุด 10 นาที','Video up to 10 min')],elite:[L('อันดับสูงสุดในผลค้นหาที่ตรงกัน','Highest matching directory placement'),L('วิดีโอสูงสุด 15 นาที','Video up to 15 min')]}[t]||[]);
function drawPromotion(){
 const rank=profileTier(user()?.profile);
 const cards=['elite','premium','plus','boost'].map(t=>{
  const options=plans.filter(p=>p.service==='promotion'&&p.tier===t).sort((a,b)=>a.days-b.days);if(!options.length)return '';
  if(!options.some(p=>p.id===selection[t]))selection[t]=options[0].id;
  return '<article class="hub-card hub-plan" data-tier="'+t+'"><h3>'+icon(t)+t.toUpperCase()+'</h3>'+tierFeature(t).map(f=>'<div class="hub-feature">'+icon('check')+esc(f)+'</div>').join('')+options.map(p=>'<label class="hub-choice"><input type="radio" name="plan-'+t+'" value="'+esc(p.id)+'" '+(selection[t]===p.id?'checked':'')+'><span>'+p.days+' '+L('วัน','days')+'</span><strong>'+money(p.cost)+'</strong></label>').join('')+btn(L('ใช้เครดิตทดสอบ','Use test credits'),'buyPromo','data-tier="'+t+'"','',!canWrite())+'</article>';
 }).join('');
 return accessNote()+'<div class="hub-row"><div><strong>'+esc(L('ระดับปัจจุบัน','Current tier'))+' · '+rank.toUpperCase()+'</strong><small>'+esc(rank==='free'?L('สมัครฟรีและโพสต์ได้','Free members can post'):L('หมดอายุ ','Expires ')+date(user()?.profile?.boost_until))+'</small></div>'+btn(L('เปิดกระเป๋าเงิน','Open wallet'),'tab','data-tab="wallet"','alt')+'</div><p class="hub-muted">'+esc(L('ลำดับ: ELITE → PREMIUM → PLUS → BOOST → FREE • ไม่รับประกันยอดเข้าชม • Verified แยกต่างหาก','Rank: ELITE → PREMIUM → PLUS → BOOST → FREE · no guaranteed views · verification is separate'))+'</p><div class="hub-grid">'+cards+'<article class="hub-card hub-plan" data-tier="free"><h3>'+icon('free')+'FREE</h3>'+tierFeature('free').map(f=>'<div class="hub-feature">'+icon('check')+esc(f)+'</div>').join('')+'<strong>'+money(0)+'</strong></article></div><section class="hub-section"><h3>'+esc(L('ประวัติแพ็กเกจใหม่','New package history'))+'</h3>'+((state.promotions||[]).map(p=>row(p.tier.toUpperCase()+' · '+money(p.cost),date(p.starts_at)+' → '+date(p.ends_at))).join('')||empty())+'</section>';
}
function drawAgency(){
 const a=state.owned;
 const cards=(state.agencies||[]).map(x=>'<article class="hub-card"><div class="hub-agency-symbol">'+icon('agency')+'</div><h3>'+esc(x.name)+'</h3><span class="hub-pill">'+esc(x.tier.toUpperCase())+'</span><p class="hub-muted">'+esc(x.bio||L('สังกัด CLUFF','CLUFF agency'))+'</p><div class="hub-muted">'+esc(L('เจ้าของ: ','Owner: ')+(state.people?.[x.owner_id]?.display_name||L('สมาชิก','Member')))+'</div>'+btn(L('เปิดสังกัด','Open agency'),'room','data-id="'+esc(x.id)+'"','alt')+'</article>').join('');
 const listPlans=plans.filter(p=>p.service==='agency');
 const myMembership=(state.memberships||[]).filter(m=>['pending','approved'].includes(m.status)).map(m=>row(state.agencies?.find(x=>x.id===m.agency_id)?.name||L('สังกัด','Agency'),stat(m.status),btn(L('ออก / ยกเลิก','Leave / cancel'),'leaveAgency','data-id="'+esc(m.id)+'"','danger',!canWrite()))).join('');
 if(state.room){
  const {agency,roster,allowed,posts,people}=state.room;
  const joined=state.memberships?.find(m=>m.agency_id===agency.id&&['pending','approved'].includes(m.status));
  return btn(L('กลับรายการสังกัด','Back to agencies'),'closeRoom','','alt')+'<section class="hub-section"><div class="hub-card"><div class="hub-agency-symbol">'+icon('agency')+'</div><h2>'+esc(agency.name)+'</h2><p>'+esc(agency.bio)+'</p><span class="hub-pill">'+esc(agency.tier.toUpperCase())+'</span><p class="hub-muted">'+esc(L('จำนวนสมาชิกสูงสุด ','Member capacity ')+agency.member_limit)+'</p>'+(!allowed&&!joined?btn(L('สมัครเข้าสังกัด ฟรี','Apply to join, free'),'applyAgency','data-id="'+esc(agency.id)+'"','',!canWrite()):joined?pill(joined.status):'')+'</div></section><section class="hub-section"><h3>'+esc(L('สมาชิกสังกัด','Agency members'))+'</h3><div class="hub-roster">'+(roster||[]).map(p=>'<div class="hub-member">'+(p.photo_url?'<img alt="" src="'+esc(p.photo_url)+'">':'')+profileLink(p.profile_id,p.display_name)+(p.role==='owner'?'<span class="hub-pill">'+L('เจ้าของ','Owner')+'</span>':'')+'</div>').join('')+'</div></section><section class="hub-section"><h3>'+esc(L('ห้องสนทนาสมาชิก','Member room'))+'</h3>'+(allowed?'<form class="hub-form" data-hub-form="agencyPost">'+formField(L('ข้อความ','Message'),'<textarea name="body" required maxlength="2000"></textarea>')+'<button class="hub-button" type="submit">'+L('โพสต์','Post')+'</button></form>'+((posts||[]).map(p=>row(people[p.profile_id]?.display_name||L('สมาชิก','Member'),p.body+' · '+date(p.created_at))).join('')||empty()):empty(L('ห้องสนทนาสำหรับสมาชิกที่ได้รับอนุมัติเท่านั้น','Room is available to approved members only.')))+'</section>';
 }
 return accessNote()+'<h3>'+esc(L('สังกัดของฉัน','My agency'))+'</h3>'+(a?'<div class="hub-card"><h3>'+esc(a.name)+'</h3>'+pill(a.status)+'<p class="hub-muted">'+esc(a.expires_at?L('หมดอายุ ','Expires ')+date(a.expires_at):L('รอแอดมินตรวจสอบ','Awaiting admin review'))+'</p>'+(a.status==='active'?'<div class="hub-actions">'+btn(L('เปิดห้อง','Open room'),'room','data-id="'+esc(a.id)+'"','alt')+btn(L('ต่ออายุ','Renew'),'renewAgency','data-id="'+esc(a.id)+'"','',!canWrite())+'</div>':'')+'</div><section class="hub-section"><h3>'+esc(L('จัดการสมาชิก','Manage members'))+'</h3>'+((state.applications||[]).filter(m=>['pending','approved'].includes(m.status)).map(m=>row(state.people?.[m.profile_id]?.display_name||m.profile_id,stat(m.status),'<div class="hub-actions">'+(m.status==='pending'?btn(L('อนุมัติ','Approve'),'memberReview','data-id="'+esc(m.id)+'" data-approve="true"','',!canWrite())+btn(L('ปฏิเสธ','Reject'),'memberReview','data-id="'+esc(m.id)+'" data-approve="false"','alt',!canWrite()):btn(L('นำสมาชิกออก','Remove'),'leaveAgency','data-id="'+esc(m.id)+'"','danger',!canWrite()))+'</div>')).join('')||empty())+'</section>':guestOrCreate(listPlans))+ (myMembership?'<section class="hub-section"><h3>'+L('การสมัครเข้าสังกัด','Membership applications')+'</h3>'+myMembership+'</section>':'')+'<section class="hub-section"><h3>'+esc(L('ค้นหาสังกัด','Discover agencies'))+'</h3><div class="hub-grid">'+(cards||empty())+'</div></section>';
}
function guestOrCreate(listPlans){if(!user())return guest()+'<div class="hub-grid">'+listPlans.map(p=>'<div class="hub-card"><h3>'+esc(p.tier.toUpperCase())+'</h3><strong>'+money(p.cost)+' / 30 '+L('วัน','days')+'</strong><span class="hub-muted">'+L('สูงสุด ','Up to ')+p.member_limit+' '+L('คน','members')+'</span></div>').join('')+'</div>';
 return '<form class="hub-form" data-hub-form="createAgency">'+formField(L('ชื่อสังกัด','Agency name'),'<input name="name" required minlength="2" maxlength="48">')+formField(L('คำอธิบาย','Description'),'<textarea name="bio" maxlength="400"></textarea>')+formField(L('แพ็กเกจรายเดือน','Monthly plan'),'<select name="plan" required>'+listPlans.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.tier.toUpperCase()+' · '+money(p.cost)+' · '+p.member_limit+' '+L('คน','members'))+'</option>').join('')+'</select>')+'<p class="hub-muted">'+esc(L('หักเครดิตทดสอบเมื่อส่งคำขอ ถ้าแอดมินปฏิเสธระบบคืนเครดิตให้อัตโนมัติ','Test credits are debited on submission and refunded automatically if rejected.'))+'</p><button class="hub-button" type="submit" '+(!canWrite()?'disabled':'')+'>'+L('ขอสร้างสังกัด','Request agency')+'</button></form>';
}
function drawVerification(){
 return '<div class="hub-card"><h3>'+L('CLUFF Verified','CLUFF Verified')+'</h3><p class="hub-muted">'+esc(L('เครื่องหมายนี้ได้รับจากการตรวจสอบตัวตนโดยแอดมินเท่านั้น ไม่สามารถซื้อได้ หลังเปลี่ยนรูปโปรไฟล์จะต้องยืนยันใหม่','This badge is granted by admins after identity review, never purchased. Changing the profile photo requires re-verification.'))+'</p>'+(user()?user().profile?.is_verified?'<span class="hub-pill">✓ VERIFIED</span>':btn(L('ส่งคำขอตรวจสอบ','Request verification'),'verify','','',!canWrite()):guest())+'</div><section class="hub-section"><h3>'+L('ประวัติคำขอ','Requests')+'</h3>'+((state.requests||[]).map(x=>row(L('ยืนยันรูปโปรไฟล์','Profile verification'),date(x.created_at),pill(x.status))).join('')||empty())+'</section><p class="hub-muted">'+esc(L('แอดมินต้องตรวจสอบบุคคลและรูปจริงผ่านช่องทางส่วนตัวก่อนอนุมัติ ไม่ต้องอัปโหลดบัตรประชาชนในเว็บ','Admins must privately verify the person and image before approving. Do not upload identity documents here.'))+'</p>';
}
function renderVideo(v,moderation=false,media=state.media){
 const author=state.people?.[v.profile_id]||{}, count=state.counts?.[v.id]||{}, liked=state.likes?.has(v.id),saved=state.saves?.has(v.id);
 return '<article class="hub-video" data-video-id="'+esc(v.id)+'">'+(media?.[v.id]?'<video '+(tab==='reels'&&!moderation?'muted loop ':'')+'controls playsinline preload="metadata" src="'+esc(media[v.id])+'"></video>':empty(L('วิดีโอไม่พร้อมเล่น','Video unavailable')))+(tab==='reels'&&!moderation&&media?.[v.id]?'<button type="button" class="moment-expand" data-hub-action="expandMoment">'+L('⛶ รับชมเต็มจอ','⛶ Full screen')+'</button>':'')+'<div class="hub-video-body"><div class="hub-video-author">'+(author.photo_url?'<img src="'+esc(author.photo_url)+'" alt="">':'')+profileLink(v.profile_id,author.display_name||L('สมาชิก','Member'))+(author.is_verified?'<span class="hub-pill">✓</span>':'')+'</div><p>'+esc(v.caption)+'</p><p class="hub-muted">'+esc(date(v.created_at))+' · '+Math.round(v.duration_seconds)+'s · '+v.width+'×'+v.height+'</p>'+pill(v.status)+(moderation?'':v.status==='published'?'<div class="hub-video-actions">'+btn((liked?'♥ ':'♡ ')+(count.likes||0),'react','data-id="'+esc(v.id)+'" data-kind="like" data-set="'+!liked+'" aria-pressed="'+!!liked+'"','alt')+btn(L('ความคิดเห็น ','Comments ')+(count.comments||0),'comments','data-id="'+esc(v.id)+'"','alt')+btn(saved?L('บันทึกแล้ว','Saved'):L('บันทึก','Save'),'react','data-id="'+esc(v.id)+'" data-kind="save" data-set="'+!saved+'" aria-pressed="'+!!saved+'"','alt')+btn(L('แชร์','Share'),'share','data-id="'+esc(v.id)+'" data-kind="'+esc(v.kind)+'"','alt')+btn(L('รายงาน','Report'),'report','data-id="'+esc(v.id)+'"','alt')+'</div><div class="hub-comments" hidden></div>':'')+(!moderation&&user()?.id===v.profile_id?btn(L('นำวิดีโอออก','Remove video'),'removeVideo','data-id="'+esc(v.id)+'"','danger',!canWrite()):'')+'</div></article>';
}
function drawVideo(){
 const isReel=tab==='reels';
 const controls=isReel
  ?btn(L('ทั้งหมด','All'),'videoMode','data-mode="all"',videoMode==='all'?'':'alt')+(user()?['mine','saved'].map(k=>btn(k==='mine'?L('ของฉัน','Mine'):L('บันทึกไว้','Saved'),'videoMode','data-mode="'+k+'"',videoMode===k?'':'alt')).join(''):'')
  :btn(L('กลับไปที่ฟีด','Back to feed'),'backFeed','','alt')+(user()?btn(L('คลิปของฉัน','My uploads'),'videoMode','data-mode="mine"',videoMode==='mine'&&!videoFocus?'':'alt'):'');
 return (isReel?'<div class="moments-intro"><small>CLUFF / SOCIAL CLUB</small><h3>Every moment brings us closer.</h3><p>'+L('แบ่งปันเรื่องราวในแบบของคุณ','Share life in your own style')+'</p></div>':'')+'<div class="hub-actions">'+controls+(user()?btn(isReel?L('＋ สร้าง Moment','＋ Create Moment'):L('＋ สร้างวิดีโอ','＋ Create video'),'showUpload','','',!canWrite()):btn(L('＋ เข้าสู่ระบบเพื่อสร้าง','＋ Sign in to create'),'login','','alt'))+'</div><div id="hubUploadForm"></div><p class="hub-muted">'+esc(L('โพสต์ได้ฟรีเมื่อสมัครสมาชิก • ทุกคลิปรอตรวจสอบก่อนเผยแพร่','Free members can post · every video is moderated before publishing'))+'</p>'+(!enabled?empty(L('ยังไม่มีข้อมูลจากฐานข้อมูล','No connected database content')):'')+'<div class="'+(isReel?'hub-reels':'hub-videos')+'">'+((state.videos||[]).map(v=>renderVideo(v)).join('')||empty(L('ยังไม่มีวิดีโอ','No videos yet')))+'</div>'+((state.videos||[]).length>=videoPageSize&&videoPageSize<100?btn(L('โหลดเพิ่ม','Load more'),'moreVideos','','alt'):'');
}
function drawAdmin(){
 if(!isAdmin())return empty(L('เฉพาะแอดมิน','Admin only'));
 const controls=(kind,id)=>'<div class="hub-actions">'+btn(kind==='report'?L('นำคลิปออก','Remove video'):L('อนุมัติ','Approve'),'adminReview','data-kind="'+kind+'" data-id="'+esc(id)+'" data-approve="true"','',!canWrite())+btn(L('ปฏิเสธ','Reject'),'adminReview','data-kind="'+kind+'" data-id="'+esc(id)+'" data-approve="false"','alt',!canWrite())+'</div>';
 const who=id=>state.people?.[id]?.display_name||id;
 return accessNote()+['topups','agencies','verifications','videos','reports'].map(k=>{
  const title={topups:L('คำขอเครดิตทดสอบ','Test credit requests'),agencies:L('คำขอสร้างสังกัด','Agency requests'),verifications:L('ขอยืนยันตัวตน','Verification requests'),videos:L('ตรวจสอบวิดีโอ','Moderate videos'),reports:L('รายงานวิดีโอ','Video reports')}[k];const v=state[k]||[];
  const contents=v.map(x=>{
    if(k==='topups')return row(who(x.profile_id)+' · '+money(x.amount),date(x.created_at),controls('topup',x.id));
    if(k==='agencies')return row(x.name+' · '+who(x.owner_id),x.tier+' · '+money(x.cost)+' · '+x.bio,controls('agency',x.id));
    if(k==='verifications')return '<div class="hub-row"><div><strong>'+esc(who(x.profile_id))+'</strong><small>'+esc(date(x.created_at))+'</small>'+(x.photo_snapshot?'<img src="'+esc(x.photo_snapshot)+'" alt="" style="width:96px;height:96px;border-radius:10px;object-fit:cover">':'')+'</div>'+controls('verification',x.id)+'</div>';
    if(k==='videos')return '<div class="hub-card">'+renderVideo(x,true)+controls('video',x.id)+'</div>';
    const target=state.reported?.find(v=>v.id===x.video_id);return '<div class="hub-card"><strong>'+esc(who(x.reporter))+'</strong><p>'+esc(x.reason)+'</p>'+(target?renderVideo(target,true):empty())+controls('report',x.id)+'</div>';
  }).join('');
  return '<section class="hub-section"><h3>'+esc(title)+' ('+v.length+')</h3><div class="'+(k==='videos'||k==='reports'?'hub-grid':'')+'">'+(contents||empty())+'</div></section>';
 }).join('')+'<section class="hub-section"><h3>'+L('ถอน Verified','Revoke verification')+'</h3>'+((state.verified||[]).map(v=>row(v.display_name,'Verified',btn(L('ถอนสถานะ','Revoke'),'adminReview','data-kind="revoke_verified" data-id="'+esc(v.id)+'" data-approve="true"','danger',!canWrite()))).join('')||empty())+'</section><section class="hub-section"><h3>'+L('สังกัดที่เปิดใช้งาน','Active agencies')+'</h3>'+((state.active||[]).map(a=>row(a.name,date(a.expires_at),btn(L('ระงับ','Suspend'),'adminReview','data-kind="suspend_agency" data-id="'+esc(a.id)+'" data-approve="true"','danger',!canWrite()))).join('')||empty())+'</section>';
}
function draw(){
 labels();observer?.disconnect();body.innerHTML=({wallet:drawWallet,promotion:drawPromotion,agency:drawAgency,verification:drawVerification,reels:drawVideo,video:drawVideo,admin:drawAdmin}[tab]||drawWallet)();
 if(uploadOnOpen&&(tab==='video'||tab==='reels')&&canWrite()&&user()?.profile?.is_public){uploadOnOpen=false;showUpload();}
 dialog.dataset.moments=String(tab==='reels');
}
async function act(task,success=L('บันทึกสำเร็จ','Saved')){
 if(busy||!canWrite()||!authRequired())return;busy=true;const uid=user().id;const token=seq;
 $$('button',body).forEach(b=>b.disabled=true);notice=L('กำลังดำเนินการ…','Working…');labels();
 try{await task();api.refreshFeed?.();if(uid!==user()?.id||token!==seq||!dialog.open)return;await api.refresh?.();if(uid===user()?.id&&dialog.open)await load(tab,success);}
 catch(e){if(uid===user()?.id&&token===seq&&dialog.open){notice=errText(e);draw();}}
 finally{busy=false;}
}
function showUpload(){
 if(!canWrite()||!authRequired())return;
 $('#hubUploadForm',body).innerHTML='<div class="hub-card hub-section"><form class="hub-form" data-hub-form="upload">'+formField(L('ประเภท','Type'),'<select name="kind"><option value="reel" '+(tab==='reels'?'selected':'')+'>Reels · 9:16</option><option value="video" '+(tab==='video'?'selected':'')+'>Video</option></select>')+formField(L('เลือกคลิป','Select clip'),'<label class="moment-picker">＋ '+L('เลือกวิดีโอจากเครื่อง','Choose a video')+'<input type="file" name="file" required accept="video/mp4,video/webm"></label>')+'<video id="hubUploadPreview" controls muted playsinline hidden style="max-width:100%;max-height:330px;background:black"></video>'+formField(L('คำบรรยาย','Caption'),'<textarea name="caption" maxlength="1000"></textarea>')+'<p class="hub-muted" id="momentFileInfo"></p><p class="hub-muted">'+esc(videoLimitText(user()?.profile))+'</p><p class="hub-muted">'+esc(L('คุณต้องมีสิทธิ์เผยแพร่คลิปและเสียงในคลิป และได้รับความยินยอมจากบุคคลในคลิป','You must have rights to the media and audio and consent from people featured.'))+'</p><label class="hub-field"><span><input type="checkbox" required name="consent" style="width:auto"> '+L('ฉันมีสิทธิ์เผยแพร่เนื้อหานี้','I have permission to publish this content')+'</span></label><button class="hub-button" type="submit">'+L('ส่งให้ตรวจสอบ','Submit for moderation')+'</button></form></div>';
}
function metadata(file){return new Promise((resolve,reject)=>{const v=document.createElement('video'),url=URL.createObjectURL(file);let done=false;const finish=(error)=>{if(done)return;done=true;clearTimeout(timer);const m={duration:v.duration,width:v.videoWidth,height:v.videoHeight};v.removeAttribute('src');v.load();URL.revokeObjectURL(url);error?reject(error):resolve(m);};const timer=setTimeout(()=>finish(Error('INVALID_VIDEO')),15000);v.preload='metadata';v.onloadedmetadata=()=>finish();v.onerror=()=>finish(Error('INVALID_VIDEO'));v.src=url;});}
async function upload(form){
 const fd=new FormData(form),file=fd.get('file');
 if(!(file instanceof File)||!['video/mp4','video/webm'].includes(file.type)||file.size>52428800||!file.size)throw Error('VIDEO_LIMIT');
 const m=await metadata(file),p=user()?.profile,short=2160;
 if(!Number.isFinite(m.duration)||m.duration<=0||m.duration>limits(p)||Math.min(m.width,m.height)>short||Math.max(m.width,m.height)>3840||!m.width||!m.height||(fd.get('kind')==='reel'&&m.height<=m.width))throw Error('VIDEO_LIMIT');
 const uid=user().id,path=uid+'/'+crypto.randomUUID()+'.'+(file.type==='video/mp4'?'mp4':'webm');
 const result=await api.supabase.storage.from('cluff-beta-videos').upload(path,file,{contentType:file.type,upsert:false});
 if(result.error)throw result.error;
 try{await rpc('video_submit',{p_path:path,p_kind:fd.get('kind'),p_caption:fd.get('caption'),p_duration:Math.round(m.duration*1000)/1000,p_width:m.width,p_height:m.height});}
 catch(e){await api.supabase.storage.from('cluff-beta-videos').remove([path]);throw e;}
 videoMode='mine';tab=fd.get('kind')==='reel'?'reels':'video';
}
async function comments(id,container){
 const wasOpen=!container.hidden;container.hidden=wasOpen;if(wasOpen)return;container.innerHTML=empty(L('กำลังโหลด…','Loading…'));
 try{const list=await rows('video_comments',q=>q.eq('video_id',id).order('created_at',{ascending:false}).limit(40));const people=await members(list.map(x=>x.profile_id));
 container.innerHTML=list.map(c=>row(people[c.profile_id]?.display_name||L('สมาชิก','Member'),c.body+' · '+date(c.created_at))).join('')+'<form data-hub-form="comment" data-id="'+esc(id)+'" class="hub-comment"><input name="body" required maxlength="1000" placeholder="'+L('เขียนความคิดเห็น','Write a comment')+'"><button class="hub-button" type="submit">'+L('ส่ง','Send')+'</button></form>';
 }catch{container.innerHTML=empty(L('โหลดความคิดเห็นไม่สำเร็จ','Could not load comments'));}
}
document.addEventListener('click',e=>{
 const trigger=e.target.closest('[data-hub-open]');if(!trigger)return;e.preventDefault();$('#accountMenu')?.classList.remove('show');
 open(trigger.dataset.hubOpen,trigger,{upload:trigger.dataset.hubUpload==='true',videoId:trigger.dataset.videoId,profileId:trigger.dataset.profileId});
});
dialog.addEventListener('close',()=>{uploadOnOpen=false;++seq;observer?.disconnect();$$('video',dialog).forEach(v=>v.pause());clearPreview();state={};body.innerHTML='';opener?.focus?.();});
dialog.addEventListener('change',e=>{const el=e.target;if(el.name?.startsWith('plan-'))selection[el.name.slice(5)]=el.value;if(el.name==='file'&&el.files?.[0]){clearPreview();previewUrl=URL.createObjectURL(el.files[0]);const v=$('#hubUploadPreview',dialog);if(v){v.src=previewUrl;v.hidden=false;const info=$('#momentFileInfo',dialog);v.onloadedmetadata=()=>{if(info)info.textContent=v.videoWidth+' × '+v.videoHeight+' · '+(el.files[0].size/1048576).toFixed(1)+' MB · Original';};}}});
dialog.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.hubTab){if(!busy&&allowed(b.dataset.hubTab)){uploadOnOpen=false;roomId=null;videoMode='all';videoFocus=null;profileFilter=null;videoPageSize=12;void load(b.dataset.hubTab);}return;}
 const a=b.dataset.hubAction,id=b.dataset.id;if(!a)return;
 if(a==='close'){if(!busy)dialog.close();return;}
 if(a==='backFeed'){dialog.close();location.hash='feed';return;}
 if(a==='login'){dialog.close();api?.login?.();return;}
 if(a==='profile'){dialog.close();api?.viewProfile?.(id);return;}
 if(busy)return;
 if(a==='refresh'){await setup();void load(tab);return;}
 if(a==='tab'){if(allowed(b.dataset.tab)){roomId=null;void load(b.dataset.tab);}return;}
 if(a==='showTopup'){if(!authRequired())return;$('#hubTopupForm',body).innerHTML='<form class="hub-form" data-hub-form="topup">'+formField(L('จำนวนเครดิตทดสอบ (บาท)','Test credit amount (THB)'),'<input name="amount" type="number" step="1" min="100" max="50000" required value="1000">')+'<button class="hub-button" type="submit">'+L('ส่งคำขอ','Submit request')+'</button></form>';return;}
 if(a==='buyPromo'){const p=plans.find(x=>x.id===selection[b.dataset.tier]);if(p&&authRequired()&&confirm(L('ใช้เครดิตทดสอบ ','Use test credit ')+money(p.cost)+' · '+p.tier.toUpperCase()+'?'))void act(()=>rpc('buy_promotion',{p_plan:p.id,p_cost:p.cost}));return;}
 if(a==='room'){roomId=id;void load('agency');return;}if(a==='closeRoom'){roomId=null;void load('agency');return;}
 if(a==='applyAgency'){void act(()=>rpc('agency_apply',{p_id:id}),L('ส่งคำขอเข้าสังกัดแล้ว','Application sent'));return;}
 if(a==='renewAgency'){const agency=state.owned,p=plans.find(x=>x.id===agency?.plan_id);if(p&&confirm(L('ต่ออายุด้วยเครดิตทดสอบ ','Renew with test credit ')+money(p.cost)+'?'))void act(()=>rpc('agency_renew',{p_id:id,p_cost:p.cost}));return;}
 if(a==='memberReview'){void act(()=>rpc('agency_member_review',{p_request:id,p_approve:b.dataset.approve==='true'}));return;}
 if(a==='leaveAgency'){if(confirm(L('ยืนยันนำออกหรือออกจากสังกัด?','Confirm leaving or removing membership?')))void act(()=>rpc('agency_leave',{p_id:id}));return;}
 if(a==='verify'){if(confirm(L('แอดมินจะตรวจสอบรูปและตัวตนของคุณก่อนอนุมัติ ยืนยันส่งคำขอ?','An admin will review your photo and identity. Submit?')))void act(()=>rpc('verify_request'));return;}
 if(a==='videoMode'){if(b.dataset.mode!=='all'&&!authRequired())return;videoMode=b.dataset.mode;videoFocus=null;profileFilter=null;videoPageSize=12;void load(tab);return;}
 if(a==='moreVideos'){videoPageSize=Math.min(100,videoPageSize+12);void load(tab);return;}
 if(a==='showUpload'){showUpload();return;}
 if(a==='expandMoment'){const v=b.closest('.hub-video')?.querySelector('video');if(v){if(v.requestFullscreen)v.requestFullscreen().catch(()=>{});else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();v.play().catch(()=>{});}return;}
 if(a==='react'){void act(()=>rpc('video_react',{p_id:id,p_kind:b.dataset.kind,p_set:b.dataset.set==='true'}));return;}
 if(a==='comments'){const c=b.closest('.hub-video').querySelector('.hub-comments');void comments(id,c);return;}
 if(a==='share'){const url=new URL(location.href);url.hash='cluff-'+b.dataset.kind+'/'+id;try{await navigator.clipboard.writeText(url.href);notice=L('คัดลอกลิงก์แล้ว','Link copied');}catch{notice=url.href;}labels();return;}
 if(a==='report'){if(!authRequired())return;const reason=prompt(L('เหตุผลที่รายงาน (3–500 ตัวอักษร)','Report reason (3–500 characters)'));if(reason?.trim().length>=3&&reason.length<=500)void act(()=>rpc('video_report',{p_id:id,p_reason:reason.trim()}),L('ส่งรายงานแล้ว','Report submitted'));return;}
 if(a==='removeVideo'){if(confirm(L('นำวิดีโอออกจากหน้าเว็บ?','Remove video from public display?')))void act(()=>rpc('video_remove',{p_id:id}));return;}
 if(a==='adminReview'){
  const kind=b.dataset.kind,yes=b.dataset.approve==='true';
  const warning=kind==='verification'&&yes?L('ยืนยันว่าตรวจสอบบุคคลจริงและรูปตรงกันแล้วหรือไม่?','Have you independently verified the person and photo?'):kind==='video'&&yes?L('ยืนยันว่าตรวจสอบเนื้อหา สิทธิ์เผยแพร่ ความยาว และขนาดวิดีโอแล้วหรือไม่?','Have you checked the media, rights, duration and resolution?'):L('ยืนยันการดำเนินการนี้?','Confirm this action?');
  if(isAdmin()&&confirm(warning))void act(()=>rpc('review',{p_kind:kind,p_id:id,p_approve:yes}));return;
 }
});
dialog.addEventListener('submit',e=>{
 const form=e.target;if(!form.dataset.hubForm)return;e.preventDefault();if(!form.reportValidity()||!authRequired())return;const fd=new FormData(form),kind=form.dataset.hubForm;
 if(kind==='topup'){const amount=Number(fd.get('amount'));if(Number.isInteger(amount)&&amount>=100&&amount<=50000)void act(()=>rpc('topup',{p_amount:amount*100}),L('รอแอดมินอนุมัติเครดิตทดสอบ','Awaiting test credit approval'));}
 if(kind==='createAgency'){const p=plans.find(x=>x.id===fd.get('plan'));if(p&&confirm(L('หักเครดิตทดสอบ ','Debit test credits ')+money(p.cost)+'?'))void act(()=>rpc('create_agency',{p_plan:p.id,p_cost:p.cost,p_name:fd.get('name'),p_bio:fd.get('bio')}));}
 if(kind==='agencyPost')void act(()=>rpc('agency_post',{p_id:roomId,p_body:fd.get('body')}));
 if(kind==='comment')void act(()=>rpc('video_comment',{p_id:form.dataset.id,p_body:fd.get('body')}),L('ส่งความคิดเห็นแล้ว','Comment posted'));
 if(kind==='upload')void act(()=>upload(form),L('ส่งวิดีโอแล้ว รอตรวจสอบ','Video submitted for review'));
});
function shareRoute(){const m=location.hash.match(/^#cluff-(reel|video)\/([0-9a-f-]{36})$/i);if(m){open(m[1]==='reel'?'reels':'video',null,{videoId:m[2]});}}
window.addEventListener('hashchange',shareRoute);
async function spotlight(el,profileId=null){
 if(!el)return;el.innerHTML='';if(!enabled||!api)return;
 try{const result=await rows('videos',q=>{q=q.eq('status','published').order('created_at',{ascending:false}).limit(3);return profileId?q.eq('profile_id',profileId):q;});if(el.dataset.profileId!==(profileId||''))return;
 if(result.length)el.innerHTML='<h3>'+esc(L('วิดีโอและ Reels','Videos & Reels'))+'</h3><div class="hub-mini">'+result.map(v=>'<button type="button" class="hub-mini-card" data-hub-open="'+(v.kind==='reel'?'reels':'video')+'" data-video-id="'+esc(v.id)+'">'+icon(v.kind==='reel'?'reels':'video')+' '+esc(v.kind==='reel'?'Reels':L('วิดีโอ','Video'))+'<small>'+esc(v.caption||date(v.created_at))+'</small></button>').join('')+'</div>';
 }catch{}
}
// Published normal clips are fetched independently alongside the existing image/text feed.
async function feedPage({offset=0,limit=20,mode='all',query=''}={}){
 if(!enabled||!api||mode==='photos'||(mode==='mine'&&!user()))return {items:[],consumed:0,hasMore:false};
 let q=api.supabase.from('cluff_hub_videos').select('id,profile_id,storage_path,kind,caption,duration_seconds,width,height,status,created_at').eq('kind','video').eq('status','published').order('created_at',{ascending:false}).order('id',{ascending:false});
 if(mode==='mine')q=q.eq('profile_id',user().id);
 if(query)q=q.ilike('caption','%'+query.replace(/[\\%_]/g,'\\$&')+'%');
 const {data,error}=await q.range(offset,offset+limit-1);if(error)throw error;
 const list=(data||[]).filter(v=>v.kind==='video'&&v.status==='published'),ids=list.map(v=>v.id);
 const [people,media,counts,likes]=await Promise.all([members(list.map(v=>v.profile_id)),urls(list),ids.length?rpc('video_counts',{p_ids:ids}):[],ids.length&&user()?own('video_likes',q=>q.in('video_id',ids)):[]]);
 const stats=Object.fromEntries((counts||[]).map(x=>[x.video_id,x])),liked=new Set((likes||[]).map(x=>x.video_id));
 return {items:list.filter(v=>people[v.profile_id]).map(v=>({...v,author:people[v.profile_id],signedUrl:media[v.id]||'',likes:Number(stats[v.id]?.likes||0),comments:Number(stats[v.id]?.comments||0),liked:liked.has(v.id)})),consumed:(data||[]).length,hasMore:(data||[]).length===limit};
}
async function feedLike(id,set){
 if(!canWrite()||!user()?.profile?.is_public)throw Error('SIGN_IN_REQUIRED');
 await rpc('video_react',{p_id:id,p_kind:'like',p_set:!!set});
 const counts=await rpc('video_counts',{p_ids:[id]});
 return {liked:!!set,likes:Number(counts?.[0]?.likes||0),comments:Number(counts?.[0]?.comments||0)};
}
window.CluffHub={
 async connect(value){api=value;lastUser=user()?.id||null;admin=false;labels();await setup();labels();api.refreshFeed?.();shareRoute();if(dialog.open)void load(tab);},
 async sync(){const uid=user()?.id||null;if(lastUser!==uid){lastUser=uid;admin=false;++seq;state={};if(dialog.open)dialog.close();labels();await setup();labels();api?.refreshFeed?.();}else labels();},
 updateVisibility:labels,
 language(){labels();if(dialog.open&&!busy)draw();},
 profile(id){const el=$('#hubProfileSpot');if(el){el.dataset.profileId=id||'';void spotlight(el,id);}},
 feedPage,feedLike,open
};
labels();
})();
