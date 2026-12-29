/* R16: private creative-work portfolio drafts, not public member listings. */
(() => {
'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tr=(th,en)=>document.querySelector('#languageSelect')?.value==='en'?en:th;
const categories={modeling:['ถ่ายแบบสินค้า / แฟชั่น','Commercial / fashion modeling'],event:['งานอีเวนต์และพิธีกร','Event production / hosting'],creator:['สร้างคอนเทนต์ / ถ่ายวิดีโอ','Content / video production'],photo:['ถ่ายภาพ / งานสตูดิโอ','Photography / studio']};
const label=k=>tr(...(categories[k]||['งานสร้างสรรค์','Creative work']));
const table='cluff_creator_drafts';
const PHOTO_LIMIT=5, MAX_BYTES=420000, PAGE=8;
const validImage=s=>typeof s==='string'&&s.length<=MAX_BYTES&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(s);
const cleanPhotos=a=>Array.isArray(a)?a.filter(validImage).slice(0,PHOTO_LIMIT):[];
const rateFields={rate_product:['ถ่ายภาพสินค้า','Product photography','1000'],rate_fashion:['ถ่ายแบบแคมเปญแฟชั่น','Fashion campaign shoot','1500'],rate_video:['ผลิตวิดีโอรีวิวสินค้า','Product review video','2000'],rate_event:['ผลิตสื่อประชาสัมพันธ์อีเวนต์','Event publicity production','3000']};
const feePresets=[1000,1500,2000,3000];
let activeFee='rate_product';
const genders={female:['หญิง','Female'],male:['ชาย','Male'],other:['อื่น ๆ','Other']};
const blank=()=>({id:null,title:'',category:'creator',description:'',project:'',work_country:'',work_city:'',work_district:'',work_area:'',work_travel:false,budget:null,age:null,gender:null,rate_product:null,rate_fashion:null,rate_video:null,rate_event:null,photos:[],permission:false});
let modal=null,ctx=null,draft=blank(),busy=false,view='list',generation=0,opener=null,dirty=false;
const q=s=>modal?.querySelector(s);
const text=(th,en)=>esc(tr(th,en));
const button=(act,name,cls='',data='')=>'<button type="button" class="cs-btn '+cls+'" data-cs="'+act+'" '+data+'>'+esc(name)+'</button>';
function canEdit(c=ctx){return !!c&&Boolean(c.entitled&&c.uid&&c.agency&&c.api?.getUser?.()?.id===c.uid&&c.agency.owner_id===c.uid&&c.agency.status==='active'&&Date.parse(c.agency.expires_at)>Date.now());}
function still(c,g){return modal?.open&&ctx===c&&generation===g&&canEdit(c);}
function status(message,error=false){const el=q('#csStatus');if(el){el.textContent=message;el.classList.toggle('cs-error',error);}}
function setBusy(v){busy=v;modal?.querySelectorAll('button,input,textarea,select').forEach(el=>{el.disabled=v;});}
function ensureModal(){
 if(modal)return;
 modal=document.createElement('dialog');modal.id='cluffCreatorStudio';modal.className='cs-dialog';modal.setAttribute('aria-labelledby','csTitle');document.body.append(modal);
 modal.addEventListener('click',handleClick);
 modal.addEventListener('input',handleInput);
 modal.addEventListener('change',handleChange);
 modal.addEventListener('submit',handleSubmit);
 modal.addEventListener('cancel',e=>{e.preventDefault();requestClose();});
 modal.addEventListener('close',()=>{generation++;ctx=null;draft=blank();rows=[];dirty=false;busy=false;modal.innerHTML='';opener?.focus?.({preventScroll:true});opener=null;});
}
function requestClose(){if(busy)return;if(dirty&&!confirm(tr('ออกโดยไม่บันทึกแบบร่างหรือไม่?','Discard unsaved changes?')))return;modal.close();}
function forceClose(){if(modal?.open)modal.close();}
function shell(html,title){
 modal.innerHTML='<header class="cs-header"><div><span class="cs-logo">cluff<span>.</span></span><small>CREATOR STUDIO</small></div><button type="button" class="cs-icon" data-cs="close" aria-label="'+text('ปิด','Close')+'">×</button></header><main class="cs-main"><div class="cs-intro"><p class="cs-eyebrow">'+esc(ctx.agency?.name||'MEMBER ACCESS')+'</p><h1 id="csTitle">'+esc(title)+'</h1><p>'+text('พอร์ตโฟลิโองานสร้างสรรค์แบบส่วนตัว · ยังไม่เผยแพร่สู่สาธารณะ','Private creative-work portfolios · not published publicly')+'</p></div><p id="csStatus" role="status" aria-live="polite"></p>'+html+'</main>';
 modal.scrollTop=0;
}
function card(d,i,editable=true){
 const img=validImage(d.photos?.[0])?d.photos[0]:null;
 const cover=img?'<img alt="" src="'+esc(img)+'">':'<div class="cs-placeholder"><span>cluff.</span><small>CREATIVE PORTFOLIO</small></div>';
 return '<article class="cs-card"><div class="cs-cover">'+cover+'<span class="cs-draft-tag">'+text('แบบร่างส่วนตัว','PRIVATE DRAFT')+'</span></div><div class="cs-card-body"><div class="cs-card-category">'+esc(label(d.category))+'</div><h3>'+esc(d.title||tr('ชื่อพอร์ตโฟลิโอ','Portfolio title'))+'</h3><p>'+esc(d.description||tr('ตัวอย่างข้อมูลผลงาน','Work description preview'))+'</p>'+([d.work_city,d.work_country==='TH'?tr('ประเทศไทย','Thailand'):d.work_country==='LA'?tr('ประเทศลาว','Laos'):''].filter(Boolean).length?'<p class="cs-location-preview">⌖ '+esc([d.work_city,d.work_country==='TH'?tr('ประเทศไทย','Thailand'):d.work_country==='LA'?tr('ประเทศลาว','Laos'):''].filter(Boolean).join(' · '))+'</p>':'')+(editable?'<div class="cs-card-actions">'+button('edit',tr('แก้ไข','Edit'),'','data-index="'+i+'"')+button('delete',tr('ลบ','Delete'),'cs-danger','data-index="'+i+'"')+'</div>':'')+'</div></article>';
}
async function fetchRows(c){
 const {data,error}=await c.api.supabase.from(table).select('id,title,category,description,project,work_country,work_city,work_district,work_area,work_travel,budget,age,gender,rate_product,rate_fashion,rate_video,rate_event,photos,permission,updated_at').eq('agency_id',c.agency.id).order('updated_at',{ascending:false}).order('id').range(page*PAGE,page*PAGE+PAGE);
 if(error)throw error;return data||[];
}
let rows=[],page=0,hasNext=false;
async function showList(){
 if(!canEdit())return forceClose();
 const c=ctx,g=++generation;view='list';dirty=false;draft=blank();
 shell('<div class="cs-toolbar">'+button('new',tr('＋ สร้างโปรไฟล์','＋ Create profile'),'cs-primary')+'</div><div id="csCards" class="cs-grid"></div><div class="cs-toolbar" id="csPaging"></div>',tr('พอร์ตโฟลิโอของสังกัด','Agency portfolios'));
 status(tr('กำลังโหลด…','Loading…'));q('[data-cs="new"]').disabled=true;
 try{const data=await fetchRows(c);if(!still(c,g))return;hasNext=data.length>PAGE;rows=data.slice(0,PAGE);status('');
 q('#csCards').innerHTML=rows.length?rows.map((d,i)=>card(d,i)).join(''):'<div class="cs-empty"><strong>'+text('ยังไม่มีพอร์ตโฟลิโอ','No portfolios yet')+'</strong><p>'+text('กดสร้างพอร์ตโฟลิโอเพื่อเริ่มจัดทำข้อมูลผลงาน','Create a portfolio to start documenting creative work.')+'</p></div>';
 q('#csPaging').innerHTML=(page>0?button('prev',tr('← ก่อนหน้า','← Previous')):'')+(hasNext?button('next',tr('ถัดไป →','Next →')):'');q('[data-cs="new"]').disabled=false;return true;
 }catch{if(still(c,g)){status(tr('เปิดข้อมูลไม่ได้ กรุณาตรวจสอบ SQL ของ R12–R16 และลองใหม่','Could not load drafts. Check the R12–R16 migrations and try again.'),true);q('[data-cs="new"]').disabled=true;}}
}
const field=(name,title,html)=>'<label class="cs-field"><span>'+esc(title)+'</span>'+html+'</label>';
function showForm(d=blank()){
 generation++;view='edit';draft={...blank(),...d,photos:[...cleanPhotos(d.photos)]};while(draft.photos.length<PHOTO_LIMIT)draft.photos.push(null);dirty=false;
 const genderControls=Object.entries(genders).map(([k,v])=>'<label class="cs-choice"><input type="radio" name="gender" value="'+k+'" '+(draft.gender===k?'checked':'')+'><span>'+esc(tr(...v))+'</span></label>').join('')+'<label class="cs-choice"><input type="radio" name="gender" value="" '+(!draft.gender?'checked':'')+'><span>'+text('ไม่ระบุ','Prefer not to say')+'</span></label>';
 activeFee=Object.keys(rateFields).find(k=>draft[k]!==null)||'rate_product';
 const legacy=draft.budget!==null?'<p class="cs-legacy">'+text('งบโครงการเดิม (R12) คงเก็บไว้: ','Existing R12 project budget retained: ')+'฿'+esc(draft.budget)+'</p>':'';
 shell('<div class="cs-toolbar">'+button('list',tr('← กลับรายการแบบร่าง','← Drafts'))+'</div><div class="cs-editor"><form id="csForm" class="cs-form">'+
 '<section class="cs-section cs-photo-section"><h2>'+text('รูปโปรไฟล์และผลงาน','Profile & work images')+'</h2><label class="cs-check"><input type="checkbox" name="permission" '+(draft.permission?'checked':'')+'> <span>'+text('มีสิทธิ์ใช้รูปและได้รับความยินยอมจากผู้ใหญ่ในภาพ เพื่อจัดเก็บเป็นแบบร่างส่วนตัว','I have image rights and consent from any adults depicted for this private draft.')+'</span></label><div id="csMedia" class="cs-media"></div><p>'+text('แตะ + เพื่อเลือกรูปจากเครื่อง · JPG / PNG / WebP','Tap + to choose an image · JPG / PNG / WebP')+'</p></section>'+
 '<section class="cs-section"><h2>'+text('ข้อมูลทั่วไป','General information')+'</h2>'+field('title',tr('ชื่อที่ใช้แสดง','Display name'),'<input name="title" maxlength="80" required value="'+esc(draft.title)+'" placeholder="'+text('ระบุชื่อพอร์ตโฟลิโอ','Portfolio display name')+'">')+
 '<fieldset class="cs-gender"><legend>'+text('เพศ (ระบุโดยสมัครใจ)','Gender (voluntary)')+'</legend><div class="cs-choices">'+genderControls+'</div></fieldset>'+
 field('age',tr('อายุ 18 ปีขึ้นไป (ไม่บังคับ)','Age 18+ (optional)'),'<input type="number" name="age" min="18" max="120" step="1" inputmode="numeric" value="'+esc(draft.age??'')+'" placeholder="'+text('อายุที่เจ้าของข้อมูลระบุ','Age supplied by the person')+'">')+
 field('description',tr('รายละเอียดผลงาน','Portfolio description'),'<textarea name="description" maxlength="800" rows="4" placeholder="'+text('แนะนำผลงาน ทักษะ และประสบการณ์','Describe work, skills and experience')+'">'+esc(draft.description)+'</textarea>')+'</section>'+
 '<section class="cs-section cs-location-section"><h2>⌖ '+text('สถานที่รับงาน','Work location')+'</h2><p>'+text('ระบุพื้นที่รับงานทั่วไป ไม่ต้องใส่ที่อยู่ส่วนตัว','General work area only; do not enter a private address.')+'</p>'+field('work_country',tr('ประเทศ','Country'),'<select name="work_country"><option value="">'+text('เลือกประเทศ','Select country')+'</option>'+[['TH','ประเทศไทย','Thailand'],['LA','ประเทศลาว','Laos']].map(([k,th,en])=>'<option value="'+k+'" '+(draft.work_country===k?'selected':'')+'>'+text(th,en)+'</option>').join('')+'</select>')+
 [['work_city','จังหวัด / เมือง','Province / city'],['work_district','เขต / อำเภอ','District'],['work_area','รายละเอียดพื้นที่เพิ่มเติม','Additional work area']].map(([k,th,en])=>field(k,tr(th,en),'<input name="'+k+'" maxlength="120" value="'+esc(draft[k]||'')+'" placeholder="'+text(th,en)+'">')).join('')+'<label class="cs-check"><input type="checkbox" name="work_travel" '+(draft.work_travel?'checked':'')+'><span>'+text('สามารถเดินทางไปทำงานต่างพื้นที่ได้','Available to travel for work')+'</span></label></section>'+
 '<section class="cs-section cs-rates-section"><h2>'+text('ราคาค่าจ้างตามประเภทงาน','Creative project fees')+'</h2><p>'+text('ราคาเฉพาะงานสร้างสรรค์ตามสิ่งส่งมอบ ไม่แสดงบนการ์ดหรือใช้จองบุคคล · ไม่บังคับกรอก','Private creative deliverable fees only, not displayed on cards or used for person bookings. Optional.')+'</p>'+legacy+
 field('project',tr('ขอบเขตงาน / สิ่งส่งมอบ','Project scope / deliverables'),'<textarea name="project" maxlength="600" rows="3" placeholder="'+text('เช่น งานภาพสินค้า 10 ภาพพร้อมรีทัช','e.g. 10 edited product photos')+'">'+esc(draft.project)+'</textarea>')+'<div id="csFeeEditor" class="cs-fee-editor"></div></section>'+
 '<div class="cs-submit"><p>'+text('บันทึกเป็นแบบร่างส่วนตัวเท่านั้น ยังไม่เผยแพร่','Private draft only; not published.')+'</p><button class="cs-btn cs-primary" type="submit">'+text('บันทึกแบบร่าง','Save draft')+'</button></div></form><aside class="cs-preview"><h2>'+text('ตัวอย่างการ์ด','Card preview')+'</h2><div id="csPreview"></div><p>'+text('เพื่อดูรูปแบบเท่านั้น ไม่ใช่โปรไฟล์สาธารณะ','Layout preview only, not a public profile.')+'</p></aside></div>',draft.id?tr('แก้ไขโปรไฟล์แบบร่าง','Edit profile draft'):tr('สร้างโปรไฟล์','Create profile'));
 drawFeeEditor();updateMedia();updatePreview();
}
// Only edit private work-deliverable fees; each work type has an independent amount.
const feeMoney=v=>Number.isFinite(v)?'฿'+v.toLocaleString('en-US'):tr('ยังไม่ระบุ','Not set');
function drawFeeEditor(){
 const root=q('#csFeeEditor');if(!root)return;
 const types=Object.entries(rateFields).map(([k,v])=>'<button type="button" class="cs-fee-type" data-cs="feeType" data-index="'+k+'" aria-pressed="'+(k===activeFee)+'"><span>'+esc(tr(v[0],v[1]))+'</span><small data-fee-summary="'+k+'">'+esc(feeMoney(draft[k]))+'</small></button>').join('');
 const presets=feePresets.map(n=>'<button type="button" class="cs-fee-preset" data-cs="feePreset" data-index="'+n+'" aria-pressed="'+(draft[activeFee]===n)+'">'+esc(feeMoney(n))+'</button>').join('');
 root.innerHTML='<div class="cs-fee-types" role="group" aria-label="'+text('ประเภทงานที่จะกำหนดราคา','Work type to price')+'">'+types+'</div><label class="cs-fee-label" for="csFeeInput">'+text('ราคาค่าจ้าง (บาท)','Project fee (THB)')+'</label><div class="cs-fee-entry"><span aria-hidden="true">฿</span><input id="csFeeInput" type="number" inputmode="numeric" name="'+activeFee+'" min="0" max="10000000" step="1" placeholder="'+text('กรอกราคาเอง','Enter a custom amount')+'" value="'+esc(draft[activeFee]??'')+'"><button type="button" class="cs-fee-clear" data-cs="feeClear" aria-label="'+text('ล้างราคา','Clear amount')+'">×</button></div><div class="cs-fee-label cs-fee-suggestion">'+text('เลือกจำนวนเงิน','Quick amounts')+'</div><div class="cs-fee-presets" role="group" aria-label="'+text('ราคาที่เลือกได้','Suggested amounts')+'">'+presets+'</div>';
}
function refreshFeeState(){
 for(const k of Object.keys(rateFields)){const summary=q('[data-fee-summary="'+k+'"]');if(summary)summary.textContent=feeMoney(draft[k]);}
 for(const n of feePresets){const preset=q('[data-cs="feePreset"][data-index="'+n+'"]');if(preset)preset.setAttribute('aria-pressed',String(draft[activeFee]===n));}
}
function setFee(value){
 draft[activeFee]=value;dirty=true;
 const input=q('#csFeeInput');if(input)input.value=value??'';
 refreshFeeState();
}
function updatePreview(){const p=q('#csPreview');if(p)p.innerHTML=card(draft,0,false);}
function photoSlot(i){
 const src=draft.photos[i],name=i===0?tr('รูปหลัก','Main image'):tr('รูปเพิ่มเติม ','Additional image ')+i;
 const content=src?'<img src="'+esc(src)+'" alt="'+esc(name)+'"><span class="cs-slot-replace">'+text('เปลี่ยนรูป','Replace image')+'</span>':'<span class="cs-slot-plus" aria-hidden="true">+</span><span>'+esc(name)+'</span>';
 return '<div class="cs-slot-wrap '+(i===0?'cs-main-photo':'')+'"><label class="cs-slot '+(!draft.permission?'cs-locked':'')+'">'+content+'<input type="file" id="csPhoto'+i+'" data-cs-slot="'+i+'" accept="image/jpeg,image/png,image/webp" aria-label="'+esc(name)+'" '+(!draft.permission?'disabled':'')+'></label>'+(src?button('removePhoto','×','cs-remove','data-index="'+i+'" aria-label="'+text('ลบรูป','Remove image')+'"')+(i?button('cover',tr('ตั้งปก','Set cover'),'cs-cover-btn','data-index="'+i+'"'):''):'')+'</div>';
}
function updateMedia(){const el=q('#csMedia');if(!el)return;el.innerHTML='<div class="cs-photo-label">'+text('รูปหลัก','Main image')+'</div>'+photoSlot(0)+'<div class="cs-photo-label">'+text('รูปภาพเพิ่มเติม','Additional images')+' <small>'+draft.photos.slice(1).filter(validImage).length+'/4</small></div><div class="cs-gallery-slots">'+[1,2,3,4].map(photoSlot).join('')+'</div>';updatePreview();}
function handleInput(e){
 if(view!=='edit')return;const n=e.target.name;
 if(['title','description','project','work_country','work_city','work_district','work_area'].includes(n)){draft[n]=e.target.value;dirty=true;updatePreview();}
 else if(n==='work_travel'){draft.work_travel=e.target.checked;dirty=true;}
 else if(n==='age'||Object.hasOwn(rateFields,n)){draft[n]=e.target.value===''?null:Number(e.target.value);dirty=true;if(Object.hasOwn(rateFields,n))refreshFeeState();}
 else if(n==='gender'){draft.gender=Object.hasOwn(genders,e.target.value)?e.target.value:null;dirty=true;}
 else if(n==='permission'){draft.permission=e.target.checked;dirty=true;if(!draft.permission)draft.photos=Array(PHOTO_LIMIT).fill(null);updateMedia();}
}
async function encodeImage(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>20*1024*1024)throw Error('format');
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=url;await img.decode();if(!img.naturalWidth||!img.naturalHeight)throw Error('image');
  let max=1400;
  for(let attempt=0;attempt<5;attempt++){
   const scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
   const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale));const x=c.getContext('2d');x.fillStyle='#191612';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
   const out=c.toDataURL('image/jpeg',.86-attempt*.07);if(validImage(out))return out;max=Math.round(max*.8);
  }
  throw Error('image');
 }finally{URL.revokeObjectURL(url);}
}
async function handleChange(e){
 const slot=Number(e.target.dataset?.csSlot);
 if(!Number.isInteger(slot)||slot<0||slot>=PHOTO_LIMIT||view!=='edit'||busy||!draft.permission||!canEdit())return;
 const c=ctx,g=generation,file=e.target.files?.[0];e.target.value='';if(!file)return;
 setBusy(true);status(tr('กำลังเตรียมรูป…','Preparing image…'));
 try{const src=await encodeImage(file);if(!still(c,g))return;draft.photos[slot]=src;dirty=true;status('');}
 catch{if(still(c,g))status(tr('รูปเปิดไม่ได้หรือมีขนาดเกิน 20 MB','Image could not be opened or exceeded 20 MB.'),true);}
 finally{if(still(c,g)){setBusy(false);updateMedia();}}
}
function payload(d){const fees=Object.fromEntries(Object.keys(rateFields).map(k=>[k,d[k]??null]));return {title:d.title.trim(),category:d.category,description:d.description.trim(),project:d.project.trim(),work_country:d.work_country||'',work_city:(d.work_city||'').trim(),work_district:(d.work_district||'').trim(),work_area:(d.work_area||'').trim(),work_travel:!!d.work_travel,budget:d.budget,age:d.age??null,gender:d.gender??null,...fees,photos:cleanPhotos(d.photos),permission:!!d.permission};}
const validFee=v=>v===null||(Number.isSafeInteger(v)&&v>=0&&v<=10000000);
function valid(d){
 const fees=Object.keys(rateFields).map(k=>d[k]);
 return ['', 'TH','LA'].includes(d.work_country)&&[d.work_city,d.work_district,d.work_area].every(v=>v.length<=120)&&d.title.length>=2&&d.title.length<=80&&Object.hasOwn(categories,d.category)&&d.description.length<=800&&d.project.length<=600&&(!d.photos.length||d.permission)&&(d.age===null||(Number.isInteger(d.age)&&d.age>=18&&d.age<=120))&&(d.gender===null||Object.hasOwn(genders,d.gender))&&fees.every(validFee)&&(!fees.some(v=>v!==null)||d.project.length>=10)&&(d.budget===null||(validFee(d.budget)&&d.project.length>=10));
}
async function handleSubmit(e){
 if(e.target.id!=='csForm')return;e.preventDefault();if(busy||!canEdit())return;
 const data=payload(draft);
 if(!valid(data)||(data.photos.length&&!validImage(draft.photos[0]))){status(tr('กรอกชื่ออย่างน้อย 2 ตัวอักษร อายุ 18+ (ถ้าระบุ) เพิ่มรูปหลักก่อนรูปอื่น และระบุขอบเขตงานเมื่อกรอกราคา','Enter a title of at least 2 characters, age 18+ if provided, a main image before additional images, and project scope for fees.'),true);return;}
 const c=ctx,g=generation,id=draft.id;setBusy(true);status(tr('กำลังบันทึก…','Saving…'));
 try{
   const t=c.api.supabase.from(table);
   const result=id?await t.update({...data,updated_at:new Date().toISOString()}).eq('id',id).eq('agency_id',c.agency.id).select('id').single():await t.insert({...data,agency_id:c.agency.id,owner_id:c.uid}).select('id').single();
   if(result.error||!result.data)throw result.error||Error('save');
  if(still(c,g)){dirty=false;page=0;setBusy(false);if(await showList())status(tr('บันทึกแบบร่างแล้ว','Draft saved.'));}
 }catch{if(still(c,g)){setBusy(false);updateMedia();status(tr('บันทึกไม่ได้ กรุณาตรวจสอบการเชื่อมต่อและสิทธิ์','Could not save. Check connection and permissions.'),true);}}
}
async function handleClick(e){
 const b=e.target.closest('[data-cs]');if(!b||b.disabled||busy)return;const action=b.dataset.cs,i=Number(b.dataset.index);
 if(action==='close'){requestClose();return;}
 if(action==='packages'&&view==='locked'){
  const c=ctx;if(c?.api?.getUser?.()?.id!==c?.uid)return forceClose();
  const callback=c?.onPackages,reason=c?.reason;forceClose();callback?.(reason);return;
 }
 if(!canEdit())return forceClose();
 if(view==='edit'&&action==='feeType'&&Object.hasOwn(rateFields,b.dataset.index)){
  activeFee=b.dataset.index;drawFeeEditor();q('[data-cs="feeType"][data-index="'+activeFee+'"]')?.focus({preventScroll:true});return;
 }
 if(view==='edit'&&action==='feePreset'&&feePresets.includes(i)){setFee(i);return;}
 if(view==='edit'&&action==='feeClear'){setFee(null);q('#csFeeInput')?.focus({preventScroll:true});return;}
 if(action==='new'){showForm();return;}
 if(action==='next'&&view==='list'&&hasNext){page++;await showList();return;}
 if(action==='prev'&&view==='list'&&page>0){page--;await showList();return;}
 if(action==='list'){if(!dirty||confirm(tr('ออกโดยไม่บันทึกหรือไม่?','Discard unsaved changes?')))await showList();return;}
 if(action==='edit'&&rows[i]){showForm(rows[i]);return;}
 if(action==='removePhoto'&&draft.photos[i]){draft.photos[i]=null;dirty=true;updateMedia();return;}
 if(action==='cover'&&draft.photos[i]){[draft.photos[0],draft.photos[i]]=[draft.photos[i],draft.photos[0]];dirty=true;updateMedia();return;}
 if(action==='delete'&&rows[i]&&confirm(tr('ลบแบบร่างนี้และรูปทั้งหมดหรือไม่?','Delete this draft and all its images?'))){
  const c=ctx,g=generation,id=rows[i].id;setBusy(true);
  try{const {data,error}=await c.api.supabase.from(table).delete().eq('id',id).eq('agency_id',c.agency.id).select('id').single();if(error||!data)throw error||Error('delete');
   if(still(c,g)){if(rows.length===1&&page>0)page--;setBusy(false);if(await showList())status(tr('ลบแบบร่างแล้ว','Draft deleted.'));}
  }catch{if(still(c,g)){setBusy(false);status(tr('ลบไม่ได้ กรุณาลองใหม่','Could not delete. Try again.'),true);}}
 }
}
function locked(c,reason){
 if(!modal?.open||ctx!==c)return;
 c.entitled=false;c.reason=reason;view='locked';busy=false;
 const messages={
  package_required:tr('ฟังก์ชันนี้สำหรับเจ้าของสังกัดที่ซื้อแพ็กเกจสร้างสังกัดและเปิดใช้งานแล้วเท่านั้น กรุณาเติมเครดิตและดำเนินการซื้อแพ็กเกจก่อน','An active agency creation package is required. Add credits and complete agency setup first.'),
  pending:tr('สังกัดของคุณกำลังรออนุมัติ กรุณารอจนกว่าแพ็กเกจจะเปิดใช้งาน','Your agency is awaiting approval. Please wait until the package becomes active.'),
  expired:tr('แพ็กเกจสังกัดหมดอายุแล้ว กรุณาต่ออายุก่อนสร้างหรือแก้ไขแบบร่าง ข้อมูลเดิมยังคงอยู่','Your agency package has expired. Renew to create or edit drafts. Existing data is retained.'),
  suspended:tr('สังกัดถูกระงับ กรุณาติดต่อผู้ดูแลระบบ','Your agency has been suspended. Contact support.'),
  unavailable:tr('ระบบยังไม่พร้อมตรวจสอบสิทธิ์ กรุณาลองใหม่ภายหลัง','Access verification is unavailable. Please try again later.')
 };
 const action=['package_required','pending','expired'].includes(reason)&&c.onPackages?button('packages',reason==='package_required'?tr('ดูแพ็กเกจสร้างสังกัด','View agency packages'):tr('ดูสังกัดของฉัน','View my agency'),'cs-primary'):'';
 shell('<section class="cs-section cs-access-gate"><div class="cs-lock-symbol" aria-hidden="true">🔒</div><h2>'+text('สำหรับเจ้าของสังกัดเท่านั้น','Agency owners only')+'</h2><p>'+esc(messages[reason]||messages.unavailable)+'</p><div class="cs-gate-actions">'+action+button('close',tr('ปิด','Close'))+'</div></section>',tr('สร้างโปรไฟล์','Create profile'));
}
async function open({api,trigger,direct=false,onPackages}={}){
 const uid=api?.getUser?.()?.id;
 if(!uid||!api?.supabase)return false;
 ensureModal();if(modal.open)return false;
 const c={api,uid,agency:null,entitled:false,onPackages};ctx=c;rows=[];page=0;view='gate';opener=trigger||document.activeElement;modal.showModal();
 shell('<div class="cs-empty" role="status">'+text('กำลังตรวจสอบสิทธิ์…','Checking access…')+'</div>',tr('สร้างโปรไฟล์','Create profile'));
 try{
  const {data,error}=await api.supabase.rpc('cluff_creator_agency_access');
  if(ctx!==c||!modal.open)return false;
  if(api.getUser?.()?.id!==uid){forceClose();return false;}
  if(error||!data){locked(c,'unavailable');return false;}
  if(data.status!=='active'){locked(c,data.status);return false;}
  c.agency=data.agency;c.entitled=true;
  if(!canEdit(c)){locked(c,'unavailable');return false;}
  if(await showList()&&direct&&ctx===c&&modal.open&&view==='list')showForm();
  return true;
 }catch{if(ctx===c&&modal.open)locked(c,'unavailable');return false;}
}
window.CluffCreatorStudio={open,close:forceClose};
})();
