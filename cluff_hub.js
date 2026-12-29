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
const memberTabs=new Set(['wallet','promotion','verification','admin']);
const names=()=>({wallet:L('กระเป๋าเงิน','Wallet'),promotion:L('แพ็กเกจ','Packages'),agency:L('สังกัด','Agencies'),reels:'Moments',video:L('วิดีโอ','Videos'),verification:L('ยืนยันตัวตน','Verification'),admin:'Admin'});
const seed=[
 ['boost-7','promotion','boost',7,19900],['boost-14','promotion','boost',14,37900],['boost-28','promotion','boost',28,69900],
 ['plus-7','promotion','plus',7,39900],['plus-14','promotion','plus',14,74900],['plus-28','promotion','plus',28,139900],
 ['premium-7','promotion','premium',7,79900],['premium-14','promotion','premium',14,149900],['premium-28','promotion','premium',28,279900],
 ['elite-7','promotion','elite',7,129900],['elite-14','promotion','elite',14,244900],['elite-28','promotion','elite',28,459900],
 ['agency-starter','agency','starter',7,14900,null],['agency-plus','agency','plus',15,29900,null],['agency-standard','agency','standard',30,49900,null],['agency-premium','agency','premium',60,99900,null],['agency-elite','agency','elite',90,199900,null]
].map(([id,service,tier,days,cost,member_limit])=>({id,service,tier,days,cost,member_limit}));
const capacity=p=>p.member_limit==null?L('สมาชิกไม่จำกัดจำนวน','Unlimited members'):L('สมาชิกสูงสุด ','Capacity: ')+p.member_limit+L(' คน',' members');
const money=n=>'฿'+(Number(n||0)/100).toLocaleString(th()?'th-TH':'en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const date=v=>v?new Date(v).toLocaleString(th()?'th-TH':'en-GB'):'—';
const stat=s=>({"pending":L('รอตรวจสอบ','Pending'),"approved":L('อนุมัติแล้ว','Approved'),"rejected":L('ไม่อนุมัติ','Rejected'),"active":L('ใช้งานอยู่','Active'),"suspended":L('ถูกระงับ','Suspended'),"published":L('เผยแพร่แล้ว','Published'),"removed":L('นำออกแล้ว','Removed'),"left":L('ออกจากสังกัด','Left'),"resolved":L('จัดการแล้ว','Resolved'),"dismissed":L('ปิดรายงาน','Dismissed')}[s]||s);
const profileTier=p=>Date.parse(p?.boost_until)>Date.now()&&['elite','premium','plus','boost'].includes(p?.promotion_tier)?p.promotion_tier:Date.parse(p?.boost_until)>Date.now()?'boost':'free';
const limits=p=>({free:60,boost:180,plus:300,premium:600,elite:900}[profileTier(p)]);
const videoLimitText=p=>L('สูงสุด '+limits(p)/60+' นาที · '+'4K'+' · MP4/WebM ไม่เกิน 50 MB','Up to '+limits(p)/60+' min · '+'4K'+' · MP4/WebM up to 50 MB');
let uploadOnOpen=false;
let demoAgencyOpen=null, agencyReturn=null;
const inAgencyRoom=()=>tab==='agency'&&Boolean(roomId||demoAgencyOpen);
let agencyStep='directory', agencyQuote=null, agencyDraft={name:'',bio:''};
function resetAgencyCreation(){agencyStep='directory';agencyQuote=null;agencyDraft={name:'',bio:''};}
const agencyPlans=()=>plans.filter(p=>p.service==='agency'&&p.enabled!==false).sort((a,b)=>b.cost-a.cost);
const agencyQuoteMatches=p=>p&&agencyQuote&&p.id===agencyQuote.id&&p.cost===agencyQuote.cost&&p.days===agencyQuote.days&&p.member_limit===agencyQuote.member_limit;
const agencyAlreadyJoined=()=> (state.memberships||[]).some(m=>m.status==='approved'&&(state.agencies||[]).some(a=>a.id===m.agency_id));

let api=null, enabled=false, admin=false, plans=seed, tab='wallet', notice='', busy=false, seq=0, state={}, selection={}, roomId=null, videoMode='all', videoFocus=null, profileFilter=null, videoPageSize=12, opener=null, observer=null, lastUser=null, previewUrl=null;
const user=()=>api?.getUser?.(), canWrite=()=>enabled&&Boolean(api);
const isAdmin=()=>!!user()&&admin&&lastUser===user().id;
const allowed=k=>tabs.includes(k)&&(!memberTabs.has(k)||!!user())&&(k!=='admin'||isAdmin());
const dialog=document.createElement('dialog');dialog.id='cluffHub';dialog.className='hub-dialog';dialog.setAttribute('aria-labelledby','hubTitle');
dialog.innerHTML='<header class="hub-head"><div><span class="hub-brand">cluff<b>.</b></span><small>MEMBER STUDIO</small></div><div class="hub-head-actions"><button type="button" class="hub-iconbtn hub-agency-back" id="hubAgencyBack" data-hub-action="agencyBack" aria-label="Back to agencies" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 5-7 7 7 7M5 12h14"/></svg><span></span></button><button type="button" class="hub-iconbtn" data-hub-action="close" aria-label="Close">✕</button></div></header><div class="hub-layout"><nav class="hub-tabs" id="hubTabs" aria-label="Member studio"></nav><main class="hub-main"><div class="hub-title-row"><h2 id="hubTitle"></h2><button type="button" class="hub-iconbtn" data-hub-action="refresh" aria-label="Refresh">↻</button></div><p class="hub-note hub-notice" id="hubStatus" role="status"></p><div id="hubBody"></div></main></div>';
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
 dialog.dataset.view=tab;
 const back=$('#hubAgencyBack',dialog);
 back.hidden=!inAgencyRoom();
 const backLabel=L('กลับสังกัด','Back to agencies');
 back.setAttribute('aria-label',L('กลับหน้ารวมสังกัด','Back to agencies'));
 back.setAttribute('title',backLabel);
 back.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 5-7 7 7 7M5 12h14"/></svg><span>'+esc(backLabel)+'</span>';
 $$('[data-hub-open]:not([data-video-id]):not([data-profile-id])').forEach(b=>{
  const n=b.dataset.hubOpen, upload=b.dataset.hubUpload==='true';
  b.innerHTML=icon(n)+'<span>'+esc(upload?L('＋ สร้างวิดีโอ','＋ Create video'):names()[n]||n)+'</span>';
  b.hidden=!allowed(n)||(upload&&!user());
 });
 $$('[data-creator-open]').forEach(b=>{
  b.hidden=!user()?.id;
  b.innerHTML=icon('free')+'<span>'+esc(L('สร้างโปรไฟล์','Create profile'))+'</span>';
 });
 $('#hubTabs',dialog).innerHTML=tabs.filter(k=>k!=='video'&&allowed(k)).map(k=>'<button type="button" data-hub-tab="'+k+'" aria-selected="'+String(tab===k)+'">'+icon(k)+esc(names()[k])+'</button>').join('');
 $('#hubTitle',dialog).textContent=names()[tab]||'CLUFF';
 status.textContent=notice||(!enabled?L('ตัวอย่างระบบ · ต้องเปิด Beta ใน Supabase ก่อนจึงจะส่งข้อมูลได้','Preview · enable Beta in Supabase to activate actions.'):L('BETA · เครดิตทดสอบเท่านั้น ไม่รับเงินจริง','BETA · test credits only; no real payments'));
}
async function rpc(name,args={}){const {data,error}=await api.supabase.rpc('cluff_hub_'+name,args);if(error)throw error;return data;}
async function rows(table,fn=q=>q){let q=api.supabase.from('cluff_hub_'+table).select('*');const {data,error}=await fn(q);if(error)throw error;return data||[];}
async function refreshCreatorAccess(){labels();}
async function own(table,fn=q=>q){if(!user())return [];return rows(table,q=>fn(q.eq('profile_id',user().id)));}
async function members(ids){
 const unique=[...new Set(ids.filter(Boolean))];if(!unique.length)return {};
 const {data,error}=await api.supabase.from('member_directory').select('id,display_name,photo_url,cover_url,age,area,interests,bio,line_id,boost_until,promotion_tier,is_verified').in('id',unique);
 if(error)return {};return Object.fromEntries((data||[]).map(p=>[p.id,p]));
}
async function urls(videos){const out={};await Promise.all(videos.map(async v=>{try{const {data,error}=await api.supabase.storage.from('cluff-beta-videos').createSignedUrl(v.storage_path,600);if(!error&&data?.signedUrl)out[v.id]=data.signedUrl;}catch{}}));return out;}
function errText(e){const s=String(e?.message||'')+' '+String(e?.code||'');const msgs={BETA_DISABLED:L('ระบบ Beta ยังไม่เปิด','Beta is disabled'),INSUFFICIENT_CREDIT:L('เครดิตไม่เพียงพอ','Not enough test credits'),PROMOTION_ACTIVE:L('แพ็กเกจปัจจุบันยังไม่หมดอายุ','Existing promotion is still active'),PUBLIC_PROFILE_REQUIRED:L('กรุณาสร้างโปรไฟล์สาธารณะก่อน','Create a public profile first'),ALREADY_IN_AGENCY:L('คุณมีสังกัดอยู่แล้ว กรุณาออกจากสังกัดเดิมก่อน','You already belong to an agency'),AGENCY_FULL:L('สังกัดเต็มแล้ว','Agency is full'),VIDEO_LIMIT:L('วิดีโอเกินเงื่อนไขแพ็กเกจ','Video exceeds package limits'),PENDING_LIMIT:L('มีวิดีโอรอตรวจสอบครบ 3 รายการแล้ว','Three videos are already pending'),PHOTO_CHANGED:L('รูปโปรไฟล์เปลี่ยน กรุณาปฏิเสธและขอใหม่','Photo changed; reject and request again'),PHOTO_REQUIRED_OR_ALREADY_VERIFIED:L('ต้องมีรูปโปรไฟล์และยังไม่ผ่านการยืนยัน','A photo is required and profile must be unverified'),PLAN_CHANGED:L('ราคาเปลี่ยน กรุณาโหลดรายการใหม่','Price changed; refresh plans'),ORDER_MISMATCH:L('รายการเดิมไม่ตรงกัน กรุณาโหลดใหม่','Request does not match; refresh'),PGRST202:L('ยังไม่ได้ติดตั้งฐานข้อมูล R17','R17 database migration is required'),23505:L('มีคำขอหรือรายการนี้อยู่แล้ว กรุณารีเฟรช','A matching request already exists. Refresh.')};return Object.keys(msgs).find(k=>s.includes(k))?msgs[Object.keys(msgs).find(k=>s.includes(k))]:L('ไม่สามารถทำรายการได้ กรุณาตรวจสอบข้อมูลและลองใหม่','Request failed; check your data and try again');}
async function setup(){
 if(!api){enabled=false;admin=false;return;}
 const uid=user()?.id||null;
 try{const result=await Promise.all([rpc('enabled'),rpc('is_admin'),rows('plans',q=>q.eq('enabled',true).order('days'))]);if(uid!==(user()?.id||null))return;enabled=result[0]===true;admin=result[1]===true;plans=result[2].length?result[2]:seed;}
 catch{if(uid===(user()?.id||null)){enabled=false;admin=false;plans=seed;}}
}
async function load(next=tab,message=''){
 if(!allowed(next)){if(dialog.open)dialog.close();return;}
 if(next!==tab && !(['agency','promotion','wallet'].includes(next)&&['agency','promotion','wallet'].includes(tab)))resetAgencyCreation();
 if(next!=='agency'){roomId=null;demoAgencyOpen=null;agencyReturn=null;}
 tab=next;notice=message;state={};const token=++seq;const uid=user()?.id;observer?.disconnect();clearPreview();labels();
 body.innerHTML='<p class="hub-muted">'+esc(L('กำลังโหลด…','Loading…'))+'</p>';
 if(!api||!enabled){roomId=null;draw();return;}
 if(next==='agency')demoAgencyOpen=null;
 try{
  let result={};
  if(next==='wallet'&&uid){
    const [wallet,ledger,topups]=await Promise.all([own('wallets'),own('ledger',q=>q.order('created_at',{ascending:false}).limit(30)),own('topups',q=>q.order('created_at',{ascending:false}).limit(20))]);result={wallet:wallet[0],ledger,topups};
  }else if(next==='promotion'&&uid){
    const [wallet,promotions,topups]=await Promise.all([own('wallets'),own('promotions',q=>q.order('created_at',{ascending:false}).limit(20)),own('topups',q=>q.eq('status','pending'))]);result={wallet:wallet[0],promotions,topups};
  }else if(next==='agency'){
    const [agencies,mine,memberships,wallet,topups]=await Promise.all([rows('agencies',q=>q.eq('status','active').gt('expires_at',new Date().toISOString()).order('created_at',{ascending:false}).limit(100)),uid?rows('agencies',q=>q.eq('owner_id',uid).order('created_at',{ascending:false}).limit(20)):[],uid?own('agency_members',q=>q.order('created_at',{ascending:false}).limit(30)):[],uid?own('wallets'):[],uid?own('topups',q=>q.eq('status','pending')):[]]);
    const owned=mine.find(a=>['pending','active','suspended'].includes(a.status));
    const applications=owned?await rows('agency_members',q=>q.eq('agency_id',owned.id).order('created_at',{ascending:false}).limit(200)):[];
    result={agencies,mine,owned,memberships,applications,wallet:wallet[0],topups,people:await members([...agencies.map(a=>a.owner_id),...applications.map(m=>m.profile_id)])};
    if(roomId){
      const agency=agencies.find(a=>a.id===roomId)||mine.find(a=>a.id===roomId);
      if(agency){const [roster,allowed]=await Promise.all([rpc('agency_roster',{p_id:roomId}),rpc('room_access',{p_id:roomId})]);const posts=allowed?await rows('agency_posts',q=>q.eq('agency_id',roomId).order('created_at',{ascending:false}).limit(40)):[];
       result.room={agency,roster,allowed,posts,people:await members([...posts.map(p=>p.profile_id),...(roster||[]).map(p=>p.profile_id)])};}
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
  if(uid&&['wallet','promotion','agency'].includes(next)){
   try{const info=await rpc('wallet_info');result.unlimitedTest=info?.unlimited_test===true;}catch{result.unlimitedTest=false;}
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
 walletReturn=null;opener=trigger||document.activeElement;roomId=null;demoAgencyOpen=null;agencyReturn=null;resetAgencyCreation();
 uploadOnOpen=Boolean(options.upload);
 videoMode=next==='video'&&!options.videoId&&!options.profileId?'mine':'all';
 videoFocus=options.videoId||null;profileFilter=options.profileId||null;videoPageSize=12;notice='';tab=next;
 if(!dialog.open)dialog.showModal();void load(next).then(()=>{if(options.agencyPackages&&dialog.open&&tab==='promotion')$('#agencyPackages',body)?.scrollIntoView?.();});
}
function authRequired(){if(!user()){dialog.close();api?.login?.();return false;}if(!user().profile?.is_public){dialog.close();api?.editProfile?.();return false;}return true;}
function clearPreview(){if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null;}}
const balance=()=>Number(state.wallet?.balance||0);
const unlimitedTest=()=>enabled&&!!user()&&state.unlimitedTest===true;
const balanceLabel=()=>!enabled?'—':unlimitedTest()?'∞ Unlimited':money(balance());
const unlimitedLabel=()=>unlimitedTest()?'<span class="hub-unlimited-pill">'+esc(L('สิทธิ์ทดสอบเฉพาะบัญชี · ไม่ใช่เงินจริง','Account-specific test access · no real money'))+'</span>':'';
const pendingCredit=()=> (state.topups||[]).filter(x=>x.status==='pending').reduce((sum,x)=>sum+Number(x.amount),0);
let walletReturn=null;
const ledgerLabels=()=>({test_topup:L('เติมเครดิตทดสอบ','Test credit top-up'),test_allowance_grant:L('สิทธิ์เครดิตทดสอบสำหรับรายการนี้','Test allowance for this order'),test_allowance_cancel:L('ยกเลิกสิทธิ์เครดิตทดสอบ','Reverse test allowance'),promotion:L('ซื้อแพ็กเกจโปรโมต','Promotion purchase'),agency_creation:L('ซื้อแพ็กเกจสร้างสังกัด','Agency package purchase'),agency_renewal:L('ต่ออายุสังกัด','Agency renewal'),agency_refund:L('คืนเครดิตสังกัด','Agency refund')});
function walletBar(){
 if(!user())return '';
 return '<div class="hub-balance hub-wallet-summary"><div><span class="hub-muted">'+esc(L('เครดิตทดสอบที่ใช้ได้','Available test credits'))+'</span><div class="hub-money">'+esc(balanceLabel())+'</div>'+unlimitedLabel()+(pendingCredit()?'<small class="hub-muted">'+esc(L('รออนุมัติ (ยังใช้ไม่ได้): ','Pending (not spendable): ')+money(pendingCredit()))+'</small>':'')+'</div>'+btn(L('เปิดกระเป๋าเงิน','Open wallet'),'walletOpen','','alt')+'</div>';
}
function quote(cost){
 if(!enabled)return '';
 if(unlimitedTest())return '<div class="hub-wallet-quote hub-unlimited-quote"><div><span>'+L('สิทธิ์ทดสอบ','Test allowance')+'</span><strong>∞ Unlimited</strong></div><div><span>'+L('ราคาแพ็กเกจ','Package price')+'</span><strong>'+money(cost)+'</strong></div><div><span>'+L('สิทธิ์หลังซื้อ','After purchase')+'</span><strong>∞ Unlimited</strong></div></div>';
 const left=balance()-Number(cost);
 return '<div class="hub-wallet-quote"><div><span>'+L('ยอดปัจจุบัน','Current balance')+'</span><strong>'+money(balance())+'</strong></div><div><span>'+L('หักเครดิต','Debit')+'</span><strong>−'+money(cost)+'</strong></div><div class="'+(left<0?'hub-wallet-low':'')+'"><span>'+L(left<0?'ขาดอีก':'คงเหลือหลังซื้อ',left<0?'Short by':'After purchase')+'</span><strong>'+money(Math.abs(left))+'</strong></div></div>';
}
function drawWallet(){
 if(!user())return accessNote()+guest();
 const pending=pendingCredit();
 return accessNote()+'<div class="hub-balance"><div><div class="hub-muted">'+esc(L('เครดิตทดสอบที่ใช้ได้','Available test credits'))+'</div><div class="hub-money">'+esc(balanceLabel())+'</div>'+unlimitedLabel()+'<small class="hub-muted">'+(unlimitedTest()?L('ยอดเครดิตปกติที่เก็บไว้: ','Stored regular credits: ')+money(balance()):L('1 บาท = 1 เครดิตจำลอง','1 THB = 1 simulated credit'))+'</small></div>'+(unlimitedTest()?'':btn(L('เติมเครดิตทดสอบ','Request test credit'),'showTopup','','',!canWrite()||pending>0))+'</div>'+(pending?'<p class="hub-note">'+esc(L('รอแอดมินอนุมัติ ','Awaiting admin approval: ')+money(pending)+L(' · ยอดนี้ยังใช้ซื้อไม่ได้',' · Not yet spendable'))+'</p>':'')+'<div class="hub-actions hub-wallet-links">'+btn(L('ดูแพ็กเกจ','Browse packages'),'tab','data-tab="promotion"','alt')+(walletReturn?btn(L('กลับไปยังรายการเดิม','Return to purchase'),'walletBack','','alt'):'')+'</div><div id="hubTopupForm"></div><section class="hub-section"><h3>'+esc(L('คำขอเติมเครดิต','Credit requests'))+'</h3>'+((state.topups||[]).map(x=>row(money(x.amount),date(x.created_at),pill(x.status))).join('')||empty())+'</section><section class="hub-section"><h3>'+esc(L('ประวัติรายการ','Transaction history'))+'</h3>'+((state.ledger||[]).map(x=>row((x.delta>0?'+':'−')+money(Math.abs(x.delta)),(ledgerLabels()[x.description]||x.description)+' · '+date(x.created_at))).join('')||empty())+'</section>';
}
// Retain an uncertain request ID for the same operation in this browser session.
// Crypto.getRandomValues also works for HTTP LAN previews.
const purchaseKeys=new Map();
function requestId(){
 const b=crypto.getRandomValues(new Uint8Array(16));b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;
 const h=Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
 return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);
}
function walletOpen(message=''){walletReturn=tab;return load('wallet',message);}
function purchase(kind,p,extra={}){
 if(busy||!canWrite()||!authRequired())return;
 const args={p_kind:kind,p_plan:p.id,p_cost:p.cost,p_agency:extra.agency||null,p_name:extra.name??null,p_bio:extra.bio??null};
 const key=JSON.stringify([user().id,args]);
 const existing=purchaseKeys.get(key);
 if(!existing&&!unlimitedTest()&&balance()<p.cost){void walletOpen(L('เครดิตไม่พอ กรุณาเติมเครดิตทดสอบและรออนุมัติ','Insufficient credit. Request test credits and await approval.'));return;}
 const details=existing?L('ตรวจสอบรายการเดิมโดยไม่หักซ้ำ','Retry the same request without another charge'):unlimitedTest()?L('เครดิตทดสอบ: ∞ Unlimited','Test credits: ∞ Unlimited')+'\n'+L('ราคาแพ็กเกจ: ','Package price: ')+money(p.cost)+'\n'+L('ยอดปกติไม่ถูกหัก','Stored regular balance remains unchanged'):L('ยอดปัจจุบัน: ','Current balance: ')+money(balance())+'\n'+L('หักเครดิต: ','Debit: ')+money(p.cost)+'\n'+L('คงเหลือ: ','Remaining: ')+money(balance()-p.cost);
 const note=kind==='agency_create'?L('ส่งคำขอสร้างสังกัด รอแอดมินอนุมัติ','Submit agency request for admin approval'):L('ยืนยันใช้เครดิตทดสอบ','Confirm test credit purchase');
 if(!confirm(note+'\n'+details))return;
 const id=existing||requestId();purchaseKeys.set(key,id);
 void act(async()=>{
   try{await rpc('wallet_purchase',{...args,p_request:id});}
   catch(e){
    // Known transactional rejections do not commit any debit; retry can start fresh.
    if(/INSUFFICIENT_CREDIT|PLAN_CHANGED|PROMOTION_ACTIVE|PUBLIC_PROFILE_REQUIRED|ALREADY_IN_AGENCY|NOT_AVAILABLE|INVALID_ORDER|ORDER_MISMATCH|BETA_DISABLED|SIGN_IN_REQUIRED/.test(String(e?.message||'')))purchaseKeys.delete(key);
    throw e;
   }
   purchaseKeys.delete(key);
   if(kind==='agency_create')resetAgencyCreation();
 },kind==='agency_create'?(unlimitedTest()?L('ใช้สิทธิ์ทดสอบแล้ว · รอแอดมินอนุมัติสังกัด','Test allowance used · awaiting agency approval'):L('หักเครดิตแล้ว · รอแอดมินอนุมัติสังกัด','Debited · awaiting agency approval')):(unlimitedTest()?L('ใช้สิทธิ์ทดสอบและเปิดใช้งานแพ็กเกจสำเร็จ','Test allowance used and package activated'):L('หักเครดิตและเปิดใช้งานแพ็กเกจสำเร็จ','Credits debited and package activated')));
}
const tierFeature=t=>({free:[L('โพสต์ข้อความ รูป และวิดีโอ','Post text, photos and video'),L('ใช้งานฟรี • ลำดับสมาชิกทั่วไป','Free · regular placement')],boost:[L('แสดงเหนือสมาชิกทั่วไป','Above free members'),L('วิดีโอสูงสุด 3 นาที','Video up to 3 min')],plus:[L('แสดงเหนือ BOOST','Above Boost'),L('วิดีโอสูงสุด 5 นาที','Video up to 5 min')],premium:[L('แสดงรองจาก ELITE','Second to Elite'),L('วิดีโอสูงสุด 10 นาที','Video up to 10 min')],elite:[L('อันดับสูงสุดในผลค้นหาที่ตรงกัน','Highest matching directory placement'),L('วิดีโอสูงสุด 15 นาที','Video up to 15 min')]}[t]||[]);
function drawPromotion(){
 const rank=profileTier(user()?.profile);
 const cards=['elite','premium','plus','boost'].map(t=>{
  const options=plans.filter(p=>p.service==='promotion'&&p.tier===t).sort((a,b)=>a.days-b.days);if(!options.length)return '';
  if(!options.some(p=>p.id===selection[t]))selection[t]=options[0].id;
  return '<article class="hub-card hub-plan" data-tier="'+t+'"><h3>'+icon(t)+t.toUpperCase()+'</h3>'+tierFeature(t).map(f=>'<div class="hub-feature">'+icon('check')+esc(f)+'</div>').join('')+options.map(p=>'<label class="hub-choice"><input type="radio" name="plan-'+t+'" value="'+esc(p.id)+'" '+(selection[t]===p.id?'checked':'')+'><span>'+p.days+' '+L('วัน','days')+'</span><strong>'+money(p.cost)+'</strong></label>').join('')+'<div data-wallet-promo-quote="'+t+'">'+quote(options.find(p=>p.id===selection[t]).cost)+'</div>'+btn(L('ซื้อด้วยเครดิตทดสอบ','Buy with test credits'),'buyPromo','data-tier="'+t+'"','',!canWrite())+'</article>';
 }).join('');
 return accessNote()+walletBar()+'<h2>'+L('แพ็กเกจโปรโมตโปรไฟล์','Profile promotion packages')+'</h2><div class="hub-row"><div><strong>'+esc(L('ระดับปัจจุบัน','Current tier'))+' · '+rank.toUpperCase()+'</strong><small>'+esc(rank==='free'?L('สมัครฟรีและโพสต์ได้','Free members can post'):L('หมดอายุ ','Expires ')+date(user()?.profile?.boost_until))+'</small></div>'+'</div><p class="hub-muted">'+esc(L('ลำดับ: ELITE → PREMIUM → PLUS → BOOST → FREE • ไม่รับประกันยอดเข้าชม • Verified แยกต่างหาก','Rank: ELITE → PREMIUM → PLUS → BOOST → FREE · no guaranteed views · verification is separate'))+'</p><div class="hub-grid">'+cards+'<article class="hub-card hub-plan" data-tier="free"><h3>'+icon('free')+'FREE</h3>'+tierFeature('free').map(f=>'<div class="hub-feature">'+icon('check')+esc(f)+'</div>').join('')+'<strong>'+money(0)+'</strong></article></div>'+drawAgencyPackages()+'<section class="hub-section"><h3>'+esc(L('ประวัติแพ็กเกจใหม่','New package history'))+'</h3>'+((state.promotions||[]).map(p=>row(p.tier.toUpperCase()+' · '+money(p.cost),date(p.starts_at)+' → '+date(p.ends_at))).join('')||empty())+'</section>';
}
const demoMemberTiers=['elite','premium','plus','boost','free'];
function demoAgencyMembers(id){
 const names=['Alex','Mira','Kai','Nina','Leo','Aria','Noah','Luna','Theo','Sofia'];
 const offset=Number(id.split('-')[1]||0);
 return demoMemberTiers.map((tier,i)=>({tier,name:names[(offset+i)%names.length]+' '+String.fromCharCode(65+offset),avatar:(offset+i)%5}));
}
function agencyProfileCard(m){
 const tier=demoMemberTiers.includes(m.tier)?m.tier:'free';
 const photo=m.photo||'agency-art/member-0.svg', cover=m.cover||photo;
 const line=m.line?'https://line.me/ti/p/~'+encodeURIComponent(m.line):'';
 const badges='<span class="cluff-profile-badges">'+(tier!=='free'?'<span class="promo-paid-label">'+L('โปรโมต','Promoted')+' · '+tier.toUpperCase()+'</span><span class="cluff-badge boost" data-tier="'+tier+'">'+icon('boost')+'</span>':'')+(m.verified?'<span class="cluff-badge verified">'+icon('check')+'</span>':'')+'</span>';
 return '<article class="card r9-profile" data-rank="'+tier+'"><div class="photo"><img class="r9-cover" src="'+esc(cover)+'" alt=""><span class="status"><i></i>'+L('สมาชิก','Member')+'</span>'+badges+'<img class="photo-avatar" src="'+esc(photo)+'" alt="">'+(m.id?'<button class="r9-profile-open" data-hub-action="profile" data-id="'+esc(m.id)+'" aria-label="'+esc(m.name)+'"></button>':'')+'</div><div class="cardbody"><div class="name">'+esc(m.name||'')+'<span class="r9-age">'+(m.age?esc(m.age)+L(' ปี',''):'')+'</span></div><div class="meta">⌖ '+esc(m.area?window.CluffLocations?.label(m.area,document.documentElement.lang)||m.area:L('ไม่ระบุพื้นที่','Area not set'))+'</div><div class="tags">'+(m.interests||[]).slice(0,3).map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div>'+(m.bio?'<div class="bio-snippet">'+esc(m.bio)+'</div>':'')+'<div class="contact-actions"><a class="contact-link '+(!line?'off':'')+'" '+(line?'href="'+esc(line)+'" target="_blank" rel="noopener noreferrer"':'aria-disabled="true"')+'>LINE ID</a></div>'+(!m.id?'<small class="hub-muted">'+L('โปรไฟล์ตัวอย่าง','Demo profile')+'</small>':'')+'</div></article>';
}
function drawDemoRoster(id){return '<section class="r8-roster"><h3>'+L('สมาชิกตัวอย่าง','Demo members')+'</h3><p class="hub-muted">'+L('ข้อมูลสมมติสำหรับนำเสนอเท่านั้น','Fictional presentation data only')+'</p><div class="r8-grid">'+demoAgencyMembers(id).map((m,i)=>agencyProfileCard({...m,photo:'agency-art/member-'+m.avatar+'.svg',age:24+i,interests:['creator'],verified:i<2})).join('')+'</div></section>';}
function drawRealRoster(roster,people){return '<div class="r8-grid">'+(roster||[]).map(p=>{const v=people[p.profile_id]||{};return {id:p.profile_id,name:p.display_name,photo:v.photo_url||p.photo_url,cover:v.cover_url,age:v.age,area:v.area,interests:v.interests,bio:v.bio,line:v.line_id,tier:profileTier(v),verified:v.is_verified};}).sort((a,b)=>demoMemberTiers.indexOf(a.tier)-demoMemberTiers.indexOf(b.tier)).map(agencyProfileCard).join('')+'</div>';}

function drawAgency(){
 const a=state.owned;
 const examples=[{id:'demo-1',name:'Royal Society',bio:'Luxury lifestyle & community',tier:'elite',member_limit:null,art:'royal'},{id:'demo-4',name:'Phoenix Club',bio:'A community rising together',tier:'elite',member_limit:null,art:'phoenix'},{id:'demo-2',name:'Black Diamond',bio:'Creative community',tier:'premium',member_limit:null,art:'diamond'},{id:'demo-5',name:'Lunar Club',bio:'Connect and create',tier:'premium',member_limit:null,art:'lunar'},{id:'demo-3',name:'Urban Connect',bio:'Meet new friends',tier:'standard',member_limit:null,art:'urban'},{id:'demo-6',name:'Golden Circle',bio:'Community & friendship',tier:'standard',member_limit:null,art:'circle'}];
 const demo=!enabled;
 if(demo&&demoAgencyOpen){const x=examples.find(a=>a.id===demoAgencyOpen);if(x)return '<div class="r7-room"><div class="agency-art"><img src="agency-art/'+x.art+'.png" alt="'+esc(x.name)+'"></div><h2>'+esc(x.name)+'</h2>'+drawDemoRoster(x.id)+'</div>';}
 const order={elite:0,premium:1,standard:2,plus:3,starter:4};
 const cards=[...(demo?examples:(state.agencies||[]))].sort((a,b)=>(order[a.tier]??5)-(order[b.tier]??5)).map(x=>{
 const tier=Object.hasOwn(order,x.tier)?x.tier:'standard';
 const art=demo?'<img src="agency-art/'+x.art+'.png?v=9" alt="'+esc(x.name)+'" loading="lazy">':'<span class="agency-monogram">'+esc(Array.from(x.name||'C').slice(0,2).join('').toUpperCase())+'</span>';
 return '<article class="hub-card hub-agency-group" data-tier="'+tier+'"><div class="agency-art">'+art+'<span class="agency-spark one" aria-hidden="true">✦</span><span class="agency-spark two" aria-hidden="true">✧</span><button type="button" class="r9-agency-open" data-hub-action="'+(demo?'demoAgencyOpen':'room')+'" data-id="'+esc(x.id)+'" aria-label="'+esc(x.name)+'"></button></div><div class="agency-card-copy"><span class="agency-tier">'+tier.toUpperCase()+'</span><h3>'+esc(x.name)+'</h3><p class="hub-muted">'+esc(x.bio||L('สังกัด CLUFF','CLUFF agency'))+'</p><div class="hub-muted">'+esc(capacity(x))+'</div>'+(demo?'<span class="hub-pill">'+L('ตัวอย่างสำหรับนำเสนอ','Presentation sample')+'</span>':'')+'</div></article>';}).join('');
 const myMembership=(state.memberships||[]).filter(m=>['pending','approved'].includes(m.status)).map(m=>row(state.agencies?.find(x=>x.id===m.agency_id)?.name||L('สังกัด','Agency'),stat(m.status),btn(L('ออก / ยกเลิก','Leave / cancel'),'leaveAgency','data-id="'+esc(m.id)+'"','danger',!canWrite()))).join('');
 if(state.room){
  const {agency,roster,allowed,posts,people}=state.room;
  const joined=state.memberships?.find(m=>m.agency_id===agency.id&&['pending','approved'].includes(m.status));
  return '<section class="hub-section"><div class="hub-card"><div class="hub-agency-symbol">'+icon('agency')+'</div><h2>'+esc(agency.name)+'</h2><p>'+esc(agency.bio)+'</p><span class="hub-pill">'+esc(agency.tier.toUpperCase())+'</span><p class="hub-muted">'+esc(capacity(agency))+'</p>'+(!allowed&&!joined?btn(L('สมัครเข้าสังกัด ฟรี','Apply to join, free'),'applyAgency','data-id="'+esc(agency.id)+'"','',!canWrite()):joined?pill(joined.status):'')+'</div></section><section class="hub-section"><h3>'+esc(L('สมาชิกสังกัด','Agency members'))+'</h3>'+drawRealRoster(roster,people)+'</section><section class="hub-section"><h3>'+esc(L('ห้องสนทนาสมาชิก','Member room'))+'</h3>'+(allowed?'<form class="hub-form" data-hub-form="agencyPost">'+formField(L('ข้อความ','Message'),'<textarea name="body" required maxlength="2000"></textarea>')+'<button class="hub-button" type="submit">'+L('โพสต์','Post')+'</button></form>'+((posts||[]).map(p=>row(people[p.profile_id]?.display_name||L('สมาชิก','Member'),p.body+' · '+date(p.created_at))).join('')||empty()):empty(L('ห้องสนทนาสำหรับสมาชิกที่ได้รับอนุมัติเท่านั้น','Room is available to approved members only.')))+'</section>';
 }
 if((a||agencyAlreadyJoined())&&agencyStep!=='directory')resetAgencyCreation();
 if(agencyStep==='details')return drawAgencyCreation();
 const create=!user()?btn(L('＋ สร้างสังกัดของฉัน','＋ Create my agency'),'login'):a?'':agencyAlreadyJoined()?'<p class="hub-muted">'+esc(L('คุณอยู่ในสังกัดแล้ว ต้องออกจากสังกัดเดิมก่อนสร้างสังกัดใหม่','Leave your current agency before creating a new one.'))+'</p>':btn(L('＋ สร้างสังกัดของฉัน','＋ Create my agency'),'startAgency');
 const directory=cards||'<div class="hub-agency-empty"><div class="hub-agency-symbol">'+icon('agency')+'</div><strong>'+esc(L('ยังไม่มีสังกัดที่เปิดใช้งาน','No active agencies yet'))+'</strong><p class="hub-muted">'+esc(enabled?L('สังกัดที่ได้รับอนุมัติจะแสดงที่นี่','Approved agencies will appear here.'):L('เปิดระบบ Beta ก่อนจึงจะแสดงข้อมูลสังกัดจริง','Enable Beta to load agency data.'))+'</p></div>';
 return (a?walletBar():'')+'<div class="agency-release">CLUFF AGENCY DIRECTORY · R13</div><div class="hub-agency-directory-head"><div><h3>'+esc(L('ค้นหาสังกัด','Discover agencies'))+'</h3><p class="hub-muted">'+esc(L('เข้าร่วมสังกัดที่คุณสนใจได้ฟรี','Join an agency you like for free.'))+'</p></div>'+create+'</div><div class="hub-grid hub-agency-directory">'+directory+'</div>'+(a?'<section class="hub-section"><h3>'+esc(L('สังกัดของฉัน','My agency'))+'</h3>'+'<div class="hub-card"><h3>'+esc(a.name)+'</h3>'+pill(a.status)+'<p class="hub-muted">'+esc(a.expires_at?L('หมดอายุ ','Expires ')+date(a.expires_at):L('รอแอดมินตรวจสอบ','Awaiting admin review'))+'</p>'+(a.status==='active'?(plans.find(p=>p.id===a.plan_id)?quote(plans.find(p=>p.id===a.plan_id).cost):'')+'<div class="hub-actions">'+btn(L('เปิดห้อง','Open room'),'room','data-id="'+esc(a.id)+'"','alt')+btn(L('ต่ออายุ','Renew'),'renewAgency','data-id="'+esc(a.id)+'"','',!canWrite())+'</div>':'')+'</div><section class="hub-section"><h3>'+esc(L('จัดการสมาชิก','Manage members'))+'</h3>'+((state.applications||[]).filter(m=>['pending','approved'].includes(m.status)).map(m=>row(state.people?.[m.profile_id]?.display_name||m.profile_id,stat(m.status),'<div class="hub-actions">'+(m.status==='pending'?btn(L('อนุมัติ','Approve'),'memberReview','data-id="'+esc(m.id)+'" data-approve="true"','',!canWrite())+btn(L('ปฏิเสธ','Reject'),'memberReview','data-id="'+esc(m.id)+'" data-approve="false"','alt',!canWrite()):btn(L('นำสมาชิกออก','Remove'),'leaveAgency','data-id="'+esc(m.id)+'"','danger',!canWrite()))+'</div>')).join('')||empty())+'</section>'+'</section>':'')+(myMembership?'<section class="hub-section"><h3>'+L('การสมัครเข้าสังกัด','Membership applications')+'</h3>'+myMembership+'</section>':'');
}
function drawAgencyPackages(){
 const cards=agencyPlans().map(p=>'<article class="hub-card hub-plan hub-agency-plan" data-tier="'+esc(p.tier)+'"><h3>'+icon(p.tier==='standard'?'agency':p.tier==='starter'?'admin':p.tier)+esc(p.tier.toUpperCase())+'</h3><div class="hub-agency-price">'+money(p.cost)+' <small>/ '+L('แพ็กเกจ','package')+'</small></div><div class="hub-feature">'+icon('check')+esc(capacity(p))+'</div><div class="hub-feature">'+icon('check')+esc(p.days+' '+L('วัน','days'))+'</div>'+btn(L('เลือกแพ็กเกจ','Choose package'),'chooseAgencyPlan','data-id="'+esc(p.id)+'"')+'</article>').join('');
 return '<section id="agencyPackages" class="hub-section hub-agency-packages"><h2>'+L('แพ็กเกจสำหรับสร้างสังกัด','Agency creation packages')+'</h2><p class="hub-muted">'+L('เลือกแพ็กเกจเพื่อสร้างสังกัดของคุณ แยกจากการโปรโมตโปรไฟล์','Choose a package to create your agency, separate from profile promotion.')+'</p><div class="hub-grid hub-agency-package-grid">'+cards+'</div></section>';
}
function drawAgencyCreation(){
 const back=btn(L('← กลับรายการสังกัด','← Back to agencies'),'agencyDirectory','','alt');
 const available=agencyPlans();
 if(agencyStep==='details'){
  const p=available.find(agencyQuoteMatches);
  if(p){
   return back+accessNote()+walletBar()+'<section class="hub-agency-step"><h3>'+esc(L('ตั้งชื่อและรายละเอียดสังกัด','Set up your agency'))+'</h3><div class="hub-card hub-plan hub-agency-summary" data-tier="'+esc(p.tier)+'"><div><h3>'+icon(p.tier==='standard'?'agency':p.tier==='starter'?'admin':p.tier)+' '+esc(p.tier.toUpperCase())+'</h3><div class="hub-agency-price">'+money(p.cost)+'</div><span class="hub-muted">'+esc(p.days+' '+L('วัน','days')+' · '+capacity(p))+'</span></div>'+btn(L('เปลี่ยนแพ็กเกจ','Change plan'),'agencyPlans','','alt')+'</div><form class="hub-form hub-agency-details" data-hub-form="createAgency"><input type="hidden" name="plan" value="'+esc(p.id)+'">'+formField(L('ชื่อสังกัด','Agency name'),'<input name="name" required minlength="2" maxlength="48" value="'+esc(agencyDraft.name)+'">')+formField(L('คำอธิบาย','Description'),'<textarea name="bio" maxlength="400">'+esc(agencyDraft.bio)+'</textarea>')+'<p class="hub-muted">'+esc(unlimitedTest()?L('รายการนี้ใช้สิทธิ์ทดสอบเท่านั้น ยอดเครดิตปกติไม่เปลี่ยน และต้องรอแอดมินอนุมัติ','This order uses test allowance only. Your stored balance does not change; admin approval is still required.'):L('ระบบจะหักเครดิตทดสอบเมื่อยืนยันส่งคำขอ และคืนเครดิตอัตโนมัติหากแอดมินปฏิเสธ','Test credits are charged only when you confirm the request and refunded if rejected.'))+'</p>'+quote(p.cost)+'<button class="hub-button" type="submit" '+(!canWrite()?'disabled':'')+'>'+esc(L('ยืนยันใช้เครดิตและสร้างสังกัด','Confirm credits & create agency')+' · '+money(p.cost))+'</button></form></section>';
  }
  agencyStep='directory';agencyQuote=null;
  return btn(L('เลือกแพ็กเกจใหม่','Choose a new package'),'startAgency');
 }
 return back;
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
 try{await task();api.refreshFeed?.();if(uid!==user()?.id||token!==seq||!dialog.open)return;try{await api.refresh?.();}catch{}if(uid===user()?.id&&dialog.open)await load(tab,success);}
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
document.addEventListener('click',async e=>{
 const creator=e.target.closest('[data-creator-open]');
 if(creator){
  e.preventDefault();if(creator.hidden||creator.disabled||!user()?.id)return;
  const trigger=creator.closest('#cluffMobileMenu')?$('#cluffMobileMenuToggle'):creator;
  creator.disabled=true;
  try{await window.CluffCreatorStudio?.open({api,direct:true,trigger,onPackages:reason=>{
   if(!user()?.id)return;
   if(reason==='package_required')open('promotion',trigger,{agencyPackages:true});
   else open('agency',trigger);
  }});}
  finally{creator.disabled=false;}
  return;
 }
 const trigger=e.target.closest('[data-hub-open]');if(!trigger)return;e.preventDefault();$('#accountMenu')?.classList.remove('show');
 open(trigger.dataset.hubOpen,trigger,{upload:trigger.dataset.hubUpload==='true',videoId:trigger.dataset.videoId,profileId:trigger.dataset.profileId});
});
let swipeStart=null;
dialog.addEventListener('touchstart',e=>{
 swipeStart=null;
 if(!inAgencyRoom()||busy||e.touches.length!==1||e.target.closest('input,textarea,select,video,[contenteditable],.hub-horizontal'))return;
 const t=e.touches[0];swipeStart={x:t.clientX,y:t.clientY,time:Date.now(),room:roomId||demoAgencyOpen};
},{passive:true});
dialog.addEventListener('touchcancel',()=>{swipeStart=null;},{passive:true});
dialog.addEventListener('touchend',e=>{
 const start=swipeStart;swipeStart=null;
 if(!start||!inAgencyRoom()||busy||start.room!==(roomId||demoAgencyOpen)||e.changedTouches.length!==1)return;
 const t=e.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;
 if(Math.abs(dx)<85||Math.abs(dx)<2*Math.abs(dy)||Date.now()-start.time>900)return;
 if(e.cancelable)e.preventDefault();
 $('#hubAgencyBack',dialog).click();
 if(!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)body.animate?.([{opacity:.65,transform:`translateX(${-Math.sign(dx)*18}px)`},{opacity:1,transform:'translateX(0)'}],{duration:180});
},{passive:false});
dialog.addEventListener('close',()=>{walletReturn=null;window.CluffCreatorStudio?.close();demoAgencyOpen=null;roomId=null;agencyReturn=null;resetAgencyCreation();uploadOnOpen=false;++seq;observer?.disconnect();$$('video',dialog).forEach(v=>v.pause());clearPreview();state={};body.innerHTML='';opener?.focus?.();});
dialog.addEventListener('input',e=>{
 const el=e.target;if(tab==='agency'&&agencyStep==='details'&&el.form?.dataset.hubForm==='createAgency'&&['name','bio'].includes(el.name))agencyDraft[el.name]=el.value;
});
dialog.addEventListener('change',e=>{const el=e.target;if(el.name?.startsWith('plan-')){const tier=el.name.slice(5);selection[tier]=el.value;const p=plans.find(x=>x.id===el.value);const node=$('[data-wallet-promo-quote="'+tier+'"]',body);if(p&&node)node.innerHTML=quote(p.cost);}if(el.name==='file'&&el.files?.[0]){clearPreview();previewUrl=URL.createObjectURL(el.files[0]);const v=$('#hubUploadPreview',dialog);if(v){v.src=previewUrl;v.hidden=false;const info=$('#momentFileInfo',dialog);v.onloadedmetadata=()=>{if(info)info.textContent=v.videoWidth+' × '+v.videoHeight+' · '+(el.files[0].size/1048576).toFixed(1)+' MB · Original';};}}});
dialog.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.hubTab){if(!busy&&allowed(b.dataset.hubTab)){uploadOnOpen=false;roomId=null;demoAgencyOpen=null;agencyReturn=null;resetAgencyCreation();videoMode='all';videoFocus=null;profileFilter=null;videoPageSize=12;void load(b.dataset.hubTab);}return;}
 const a=b.dataset.hubAction,id=b.dataset.id;if(!a)return;
 if(a==='close'){if(!busy)dialog.close();return;}
 if(a==='backFeed'){dialog.close();location.hash='feed';return;}
 if(a==='login'){dialog.close();api?.login?.();return;}
 if(a==='profile'){dialog.close();api?.viewProfile?.(id);return;}
 if(busy)return;
 if(a==='refresh'){await setup();await refreshCreatorAccess();void load(tab);return;}
 if(a==='tab'){if(allowed(b.dataset.tab)){roomId=null;demoAgencyOpen=null;agencyReturn=null;void load(b.dataset.tab);}return;}
 if(a==='walletOpen'){void walletOpen();return;}
 if(a==='walletBack'){const next=walletReturn;walletReturn=null;if(next&&allowed(next))void load(next);return;}
 if(a==='topupAmount'){const input=$('#hubTopupForm input[name="amount"]',body);if(input)input.value=b.dataset.amount;return;}
 if(a==='showTopup'){if(!authRequired()||!canWrite()||unlimitedTest()||pendingCredit())return;$('#hubTopupForm',body).innerHTML='<form class="hub-form hub-topup-form" data-hub-form="topup">'+formField(L('จำนวนเครดิตทดสอบ (บาท)','Test credit amount (THB)'),'<input name="amount" type="number" step="1" min="100" max="50000" required value="1000">')+'<div class="hub-topup-chips">'+[100,500,1000,2000].map(n=>btn(money(n*100),'topupAmount','data-amount="'+n+'"','alt')).join('')+'</div><button class="hub-button" type="submit">'+L('ส่งคำขอเติมเครดิตทดสอบ','Request test credit')+'</button><small class="hub-muted">'+L('แอดมินต้องอนุมัติก่อนยอดจะเข้ากระเป๋า ไม่ต้องโอนเงินจริง','Credits enter the wallet after approval. Do not transfer real money.')+'</small></form>';return;}
 if(a==='buyPromo'){const p=plans.find(x=>x.id===selection[b.dataset.tier]);if(p)purchase('promotion',p);return;}
 if(a==='startAgency'&&tab==='agency'&&agencyStep==='directory'&&!state.owned&&!agencyAlreadyJoined()&&user()){agencyStep='plans';await load('promotion');$('#agencyPackages',body)?.scrollIntoView?.();return;}
 if(a==='agencyDirectory'&&tab==='agency'){resetAgencyCreation();notice='';draw();dialog.scrollTop=0;return;}
 if(a==='agencyPlans'&&tab==='agency'&&agencyStep==='details'){agencyStep='plans';await load('promotion');$('#agencyPackages',body)?.scrollIntoView?.();return;}
 if(a==='chooseAgencyPlan'&&tab==='promotion'&&user()){
  const p=agencyPlans().find(x=>x.id===id);if(!p)return;
  agencyQuote={id:p.id,cost:p.cost,days:p.days,member_limit:p.member_limit};agencyStep='details';await load('agency');dialog.scrollTop=0;return;
 }
 if(a==='demoAgencyOpen'&&!enabled){agencyReturn={id,top:dialog.scrollTop||0,action:a};demoAgencyOpen=id;draw();dialog.scrollTop=0;$('#hubAgencyBack',dialog).focus?.({preventScroll:true});return;}
 if(a==='room'){agencyReturn={id,top:dialog.scrollTop||0,action:a};resetAgencyCreation();demoAgencyOpen=null;roomId=id;const pending=load('agency');dialog.scrollTop=0;await pending;if(inAgencyRoom()&&roomId===id){dialog.scrollTop=0;$('#hubAgencyBack',dialog).focus?.({preventScroll:true});}return;}
 if(['agencyBack','demoAgencyBack','closeRoom'].includes(a)&&inAgencyRoom()){
  const saved=agencyReturn,wasDemo=Boolean(demoAgencyOpen);
  agencyReturn=null;demoAgencyOpen=null;roomId=null;
  if(wasDemo&&!enabled)draw();else await load('agency');
  if(dialog.open&&tab==='agency'&&!inAgencyRoom()){
   const target=saved&&$$('[data-hub-action][data-id]',body).find(el=>el.dataset.hubAction===saved.action&&el.dataset.id===saved.id);
   target?.focus?.({preventScroll:true});dialog.scrollTop=saved?.top||0;
  }
  return;
 }
 if(a==='applyAgency'){void act(()=>rpc('agency_apply',{p_id:id}),L('ส่งคำขอเข้าสังกัดแล้ว','Application sent'));return;}
 if(a==='renewAgency'){const agency=state.owned,p=plans.find(x=>x.id===agency?.plan_id);if(p)purchase('agency_renew',p,{agency:id});return;}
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
 if(kind==='topup'){if(unlimitedTest())return;const amount=Number(fd.get('amount'));if(Number.isInteger(amount)&&amount>=100&&amount<=50000)void act(()=>rpc('topup',{p_amount:amount*100}),L('รอแอดมินอนุมัติเครดิตทดสอบ','Awaiting test credit approval'));}
 if(kind==='createAgency'){
  if(busy||!canWrite()||tab!=='agency'||agencyStep!=='details'||state.owned||agencyAlreadyJoined())return;
  const p=agencyPlans().find(x=>x.id===fd.get('plan')&&agencyQuoteMatches(x));
  agencyDraft={name:String(fd.get('name')||''),bio:String(fd.get('bio')||'')};
  if(!p){agencyStep='plans';agencyQuote=null;void load('promotion',L('แพ็กเกจมีการเปลี่ยนแปลง กรุณาเลือกใหม่','The plan changed. Please select again.'));return;}
  purchase('agency_create',p,agencyDraft);
 }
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
 async connect(value){api=value;lastUser=user()?.id||null;admin=false;labels();await setup();await refreshCreatorAccess();labels();api.refreshFeed?.();shareRoute();if(dialog.open)void load(tab);},
 async sync(){const uid=user()?.id||null;if(lastUser!==uid){window.CluffCreatorStudio?.close();lastUser=uid;admin=false;++seq;state={};if(dialog.open)dialog.close();labels();await setup();await refreshCreatorAccess();labels();api?.refreshFeed?.();}else labels();},
 updateVisibility:labels,refreshCreatorAccess,
 language(){labels();if(dialog.open&&!busy)draw();},
 profile(id){const el=$('#hubProfileSpot');if(el){el.dataset.profileId=id||'';void spotlight(el,id);}},
 feedPage,feedLike,open
};
labels();
})();
