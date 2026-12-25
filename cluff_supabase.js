import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://xevxcfnregfwgwzxcmiv.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable__lP4PRFwpc5ko-fw9dT7OA_Tmfz7STT';
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const PHOTO_BUCKET = 'cluff-profile-photos';
let previewObjectUrl = null;
let coverPreviewObjectUrl = null;
let activeMemberProfileId = null;
let profilePostsCache = [];

localStorage.removeItem('cluff.demo.users.v1');
localStorage.removeItem('cluff.demo.session.v1');
let selected = 'ทั้งหมด';
let currentUser = null;
let people = [];
const $ = (selector) => document.querySelector(selector);
const modal = $('#profileModal');
const form = $('#profileForm');
let language = localStorage.getItem('cluff.language') || 'th';
const copy = {
  th: {navDiscover:'ค้นพบ',navMembers:'สมาชิก',navAbout:'เกี่ยวกับคลับ',login:'เข้าสู่ระบบ',join:'เข้าร่วมคลับ',editProfile:'✦ แก้ไขโปรไฟล์',logout:'ออกจากระบบ',heroTitle:'พื้นที่ของคนที่<br><span>ชอบอะไรเหมือนกัน</span>',heroText:'พบผู้คนที่ชอบสิ่งเดียวกัน แลกเปลี่ยนความสนใจ และสร้างมิตรภาพในชุมชนที่เป็นมิตร',find:'ค้นหาสมาชิก&nbsp; →',realMembers:'สมาชิก',discover:'ค้นพบ',byInterest:'ตามความสนใจ',realProfiles:'โปรไฟล์จริง',fromMembers:'จากสมาชิก',searchPlaceholder:'ค้นหาชื่อ ความสนใจ หรือพื้นที่',allAreas:'ทุกพื้นที่',search:'ค้นหา',all:'✦ ทั้งหมด',music:'♫ ดนตรี',cafe:'☕ คาเฟ่',travel:'⌁ เดินทาง',fitness:'♧ ออกกำลังกาย',art:'✎ ศิลปะ',games:'⌘ เกม',meet:'สมาชิกน่าทำความรู้จัก',recommended:'โปรไฟล์แนะนำสำหรับคุณ',seeAll:'ดูทั้งหมด&nbsp; →',profileSettings:'✦ ตั้งค่าโปรไฟล์และช่องทางติดต่อ',empty:'ไม่พบสมาชิก ลองเปลี่ยนคำค้นหรือพื้นที่',aboutTitle:'เริ่มรู้จักกันได้ที่ CLUFF',aboutText:'แนะนำตัว แล้วมาร่วมสร้างชุมชนดี ๆ ไปด้วยกัน',signup:'สมัครสมาชิก',modalJoin:'เข้าร่วม CLUFF',modalLogin:'เข้าสู่ระบบ CLUFF',modalEdit:'แก้ไขโปรไฟล์',email:'อีเมล',password:'รหัสผ่าน',showPassword:'แสดงรหัสผ่าน',hidePassword:'ซ่อนรหัสผ่าน',displayName:'ชื่อที่แสดง',age:'อายุ',area:'พื้นที่',chooseArea:'เลือกพื้นที่',photo:'รูปโปรไฟล์',photoHelp:'เลือกรูป JPG, PNG หรือ WebP ไม่เกิน 5 MB',cover:'ภาพหน้าปก',coverHelp:'เลือกรูปหน้าปก JPG, PNG หรือ WebP ไม่เกิน 5 MB',bio:'แนะนำตัว',bioPlaceholder:'เล่าเกี่ยวกับตัวคุณ สิ่งที่ชอบ หรืออยากเจอเพื่อนแบบไหน',photoFeed:'รูปภาพของสมาชิก',photoFeedHint:'ภาพที่เจ้าของโปรไฟล์เลือกแชร์',addPhoto:'เพิ่มรูปลงในโปรไฟล์',postPhoto:'โพสต์รูป',emptyPosts:'ยังไม่มีรูปภาพในโปรไฟล์นี้',myPublic:'ดูหน้าโปรไฟล์ของฉัน',captionPlaceholder:'เขียนคำบรรยายสั้น ๆ',interests:'ความสนใจ (คั่นด้วยจุลภาค)',line:'LINE ID',whatsapp:'WhatsApp',contact:'แสดงช่องทางติดต่อในโปรไฟล์',contactHelp:'เปิดเพื่อให้สมาชิกเห็นช่องทางที่คุณกรอก',noteJoin:'สมัครบัญชีและยืนยันอีเมลก่อนตั้งค่าโปรไฟล์',noteLogin:'เข้าสู่ระบบด้วยบัญชี CLUFF ของคุณ',noteEdit:'ช่องทางติดต่อจะแสดงเมื่อคุณเปิดการแชร์',cancel:'ยกเลิก',save:'บันทึกโปรไฟล์',create:'สร้างบัญชี',footer:'© 2026 cluff. ชุมชนที่เติบโตไปด้วยกัน'},
  en: {navDiscover:'Discover',navMembers:'Members',navAbout:'About',login:'Log in',join:'Join CLUFF',editProfile:'✦ Edit profile',logout:'Log out',heroTitle:'Meet people who<br><span>share your interests</span>',heroText:'Meet like-minded people, share interests, and make friends in a welcoming community.',find:'Explore members&nbsp; →',realMembers:'Members',discover:'Explore',byInterest:'By interest',realProfiles:'Real profiles',fromMembers:'from our community',searchPlaceholder:'Search name, interest, or area',allAreas:'All areas',search:'Search',all:'✦ All',music:'♫ Music',cafe:'☕ Cafés',travel:'⌁ Travel',fitness:'♧ Fitness',art:'✎ Art',games:'⌘ Games',meet:'People to meet',recommended:'Profiles picked for you',seeAll:'View all&nbsp; →',profileSettings:'✦ Profile and contact settings',empty:'No members found. Try another search or area.',aboutTitle:'Get to know each other on CLUFF',aboutText:'Introduce yourself and help build a welcoming community.',signup:'Create account',modalJoin:'Join CLUFF',modalLogin:'Log in to CLUFF',modalEdit:'Edit profile',email:'Email',password:'Password',showPassword:'Show password',hidePassword:'Hide password',displayName:'Display name',age:'Age',area:'Area',chooseArea:'Choose an area',photo:'Profile photo',photoHelp:'Choose JPG, PNG, or WebP up to 5 MB',cover:'Cover photo',coverHelp:'Choose a JPG, PNG, or WebP cover up to 5 MB',bio:'About me',bioPlaceholder:'Share a little about yourself, what you enjoy, or who you hope to meet',photoFeed:'Member photos',photoFeedHint:'Photos shared by the profile owner',addPhoto:'Add a photo to your profile',postPhoto:'Post photo',emptyPosts:'No photos on this profile yet',myPublic:'View my profile',captionPlaceholder:'Write a short caption',interests:'Interests (separate with commas)',line:'LINE ID',whatsapp:'WhatsApp',contact:'Show contact options on profile',contactHelp:'Members can see the contact details you add',noteJoin:'Create an account and confirm your email before setting up your profile.',noteLogin:'Log in with your CLUFF account.',noteEdit:'Your contact details appear only when sharing is on.',cancel:'Cancel',save:'Save profile',create:'Create account',footer:'© 2026 cluff. A community growing together'}
};
const t = (key) => copy[language][key] || copy.th[key] || key;
Object.assign(copy.th,{photoFeed:'โพสต์ของสมาชิก',photoFeedHint:'เรื่องราวและภาพที่เจ้าของโปรไฟล์แชร์',addPhoto:'แชร์รูปลงในโปรไฟล์',postPhoto:'โพสต์ลงโปรไฟล์',emptyPosts:'ยังไม่มีโพสต์ในโปรไฟล์นี้',feedPosts:'โพสต์',feedPhotos:'รูปภาพ',captionPlaceholder:'เขียนข้อความหรือคำบรรยายสั้น ๆ'});
Object.assign(copy.en,{photoFeed:'Member posts',photoFeedHint:'Stories and photos shared by the profile owner',addPhoto:'Share a photo on your profile',postPhoto:'Post to profile',emptyPosts:'No posts on this profile yet',feedPosts:'Posts',feedPhotos:'Photos',captionPlaceholder:'Write a note or a short caption'});
function setPasswordVisibility(visible) {
  const password = $('#password');
  const toggle = $('#togglePassword');
  if (!password || !toggle) return;
  password.type = visible ? 'text' : 'password';
  const label = visible ? t('hidePassword') : t('showPassword');
  toggle.setAttribute('aria-pressed', String(visible));
  toggle.setAttribute('aria-label', label);
  toggle.title = label;
  toggle.innerHTML = visible
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.6 10.6 0 0 0 4.1-.8"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
}
function applyLanguage() {
  document.documentElement.lang = language;
  $('#languageSelect').value = language;
  const text = (selector, value) => { const node = $(selector); if (node) node.innerHTML = value; };
  const placeholders = {'#q':'searchPlaceholder','#displayName':'displayName','#interests':'interests','#lineId':'line','#whatsapp':'whatsapp','#bio':'bioPlaceholder','#photoPostCaption':'captionPlaceholder'};
  for (const [selector,key] of Object.entries(placeholders)) { const node=$(selector); if(node) node.placeholder=t(key); }
  const labels = {'nav a:nth-child(1)':'navDiscover','nav a:nth-child(2)':'navMembers','nav a:nth-child(3)':'navAbout','#loginBtn':'login','#joinBtn':'join','#editProfileBtn':'editProfile','#logoutBtn':'logout','.hero h1':'heroTitle','.hero p':'heroText','.hero>div>button':'find','.stats .stat:nth-child(1) small':'realMembers','.stats .stat:nth-child(2) strong':'discover','.stats .stat:nth-child(2) small':'byInterest','.stats .stat:nth-child(3) strong':'realProfiles','.stats .stat:nth-child(3) small':'fromMembers','#searchBtn':'search','#chips .chip:nth-child(1)':'all','#chips .chip:nth-child(2)':'music','#chips .chip:nth-child(3)':'cafe','#chips .chip:nth-child(4)':'travel','#chips .chip:nth-child(5)':'fitness','#chips .chip:nth-child(6)':'art','#chips .chip:nth-child(7)':'games','#profiles h2':'meet','#count':'recommended','.viewall':'seeAll','#myProfileBtn':'profileSettings','#myPublicProfileBtn':'myPublic','#empty':'empty','#about strong':'aboutTitle','#about div div':'aboutText','#joinAboutBtn':'signup','#accountEmailWrap label':'email','#passwordWrap label':'password','.field label[for="displayName"]':'displayName','.field label[for="age"]':'age','.field label[for="profileArea"]':'area','.field label[for="photoFile"]':'photo','.field label[for="coverFile"]':'cover','.field label[for="bio"]':'bio','.field label[for="interests"]':'interests','.field label[for="lineId"]':'line','.field label[for="whatsapp"]':'whatsapp','.toggle-copy strong':'contact','.toggle-copy small':'contactHelp','#cancelModal':'cancel','#submitProfile':'save','.footin div:first-child':'footer'};
  for (const [selector,key] of Object.entries(labels)) text(selector,t(key));
  $('#area option[value=""]').textContent=t('allAreas');
  $('#profileArea option[value=""]').textContent=t('chooseArea');
  const profileOptions=$('#profileArea').options;
  if(profileOptions.length>=6){profileOptions[1].textContent=language==='th'?'กรุงเทพฯ':'Bangkok';profileOptions[2].textContent=language==='th'?'เชียงใหม่':'Chiang Mai';profileOptions[3].textContent=language==='th'?'ขอนแก่น':'Khon Kaen';profileOptions[4].textContent=language==='th'?'ภูเก็ต':'Phuket';profileOptions[5].textContent=language==='th'?'อื่น ๆ':'Other';}
  const searchOptions=$('#area').options;
  if(searchOptions.length>=5){searchOptions[1].textContent=language==='th'?'กรุงเทพฯ':'Bangkok';searchOptions[2].textContent=language==='th'?'เชียงใหม่':'Chiang Mai';searchOptions[3].textContent=language==='th'?'ขอนแก่น':'Khon Kaen';searchOptions[4].textContent=language==='th'?'ภูเก็ต':'Phuket';}
  const help=$('#photoFile')?.closest('.photo-upload')?.querySelector('small'); if(help) help.textContent=t('photoHelp');
  const coverHelp=$('#coverFile')?.closest('.photo-upload')?.querySelector('small'); if(coverHelp) coverHelp.textContent=t('coverHelp');
  $('#photoFeedTitle').textContent=t('photoFeed'); $('#photoFeedHint').textContent=t('photoFeedHint'); $('#photoPostForm label').textContent=t('addPhoto'); $('#submitPhotoPost').textContent=t('postPhoto'); $('#profilePostEmpty').textContent=t('emptyPosts'); $('#profileTabPosts').textContent=t('feedPosts'); $('#profileTabPhotos').textContent=t('feedPhotos');
  const ageInput=$('#age'); if(ageInput) ageInput.placeholder=language==='th'?'18+':'18+';
  setPasswordVisibility($('#password').type === 'text');
  const modalMode=form.dataset.mode;
  if(modalMode){$('#modalTitle').textContent=modalMode==='login'?t('modalLogin'):modalMode==='edit'?t('modalEdit'):t('modalJoin');$('#submitProfile').textContent=modalMode==='login'?t('login'):modalMode==='join'?t('create'):t('save');$('#formNote').textContent=modalMode==='login'?t('noteLogin'):modalMode==='join'?t('noteJoin'):t('noteEdit');}
  render();
}
$('#languageSelect').addEventListener('change', (event)=>{language=event.target.value;localStorage.setItem('cluff.language',language);applyLanguage();});
let lastPasswordTouch = 0;
$('#togglePassword').addEventListener('touchend',(event)=>{
  event.preventDefault();
  setPasswordVisibility($('#password').type==='password');
  lastPasswordTouch = Date.now();
},{passive:false});
$('#togglePassword').addEventListener('click',()=>{
  if(Date.now()-lastPasswordTouch<700)return;
  setPasswordVisibility($('#password').type==='password');
});

function safeText(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function toast(message) {
  const element = $('#toast');
  element.textContent = message;
  element.classList.add('show');
  setTimeout(() => element.classList.remove('show'), 3200);
}

function setPhotoPreview(url, isObjectUrl = false) {
  if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
  previewObjectUrl = isObjectUrl ? url : null;
  const image = $('#photoPreview');
  image.src = url || '';
  image.style.display = url ? 'block' : 'none';
}

function setCoverPreview(url, isObjectUrl = false) {
  if (coverPreviewObjectUrl) URL.revokeObjectURL(coverPreviewObjectUrl);
  coverPreviewObjectUrl = isObjectUrl ? url : null;
  const image = $('#coverPreview'); image.src = url || ''; image.style.display = url ? 'block' : 'none';
}

function closeModal() {
  modal.classList.remove('show');
  document.body.style.overflow = '';
}

function openModal(mode) {
  form.reset();
  setPasswordVisibility(false);
  setPhotoPreview('');
  setCoverPreview('');
  form.dataset.mode = mode;
  $('#modalTitle').textContent = mode === 'login' ? t('modalLogin') : mode === 'edit' ? t('modalEdit') : t('modalJoin');
  $('#accountEmailWrap').style.display = mode === 'edit' ? 'none' : '';
  $('#passwordWrap').style.display = mode === 'edit' ? 'none' : '';
  form.querySelectorAll('.field').forEach((field) => {
    const isAccountField = ['accountEmailWrap', 'passwordWrap'].includes(field.id);
    field.style.display = isAccountField
      ? (mode === 'edit' ? 'none' : '')
      : (mode === 'edit' ? '' : 'none');
  });
  $('#email').required = mode !== 'edit';
  $('#password').required = mode !== 'edit';
  $('#password').autocomplete = mode === 'login' ? 'current-password' : 'new-password';
  $('#submitProfile').textContent = mode === 'login' ? t('login') : mode === 'join' ? t('create') : t('save');
  $('#formNote').textContent = mode === 'login'
    ? t('noteLogin')
    : mode === 'join'
      ? t('noteJoin')
      : t('noteEdit');

  if (mode === 'edit' && currentUser) {
    const profile = currentUser.profile || {};
    const contacts = currentUser.contacts || {};
    $('#displayName').value = profile.display_name || '';
    $('#age').value = profile.age || '';
    $('#profileArea').value = profile.area || '';
    setPhotoPreview(profile.photo_url || '');
    setCoverPreview(profile.cover_url || '');
    $('#bio').value = profile.bio || '';
    $('#interests').value = (profile.interests || []).join(', ');
    $('#lineId').value = contacts.line_id || '';
    $('#whatsapp').value = contacts.whatsapp || '';
    $('#showContact').checked = !!contacts.share_contacts;
  }

  modal.classList.add('show');
  document.body.style.overflow = 'hidden';
  (mode === 'edit' ? $('#displayName') : $('#email')).focus();
}

function updateAccount() {
  const button = $('#loginBtn');
  button.textContent = currentUser ? (currentUser.profile?.display_name || currentUser.email) : t('login');
  button.classList.toggle('profile-open', !!currentUser);
  $('#joinBtn').style.display = currentUser ? 'none' : '';
  $('#joinAboutBtn').style.display = currentUser ? 'none' : '';
  $('#memberTools').classList.toggle('visible', !!currentUser);
}

async function showMemberProfile(profileId) {
  activeMemberProfileId = profileId;
  const {data: profile,error} = await supabase.from('member_directory').select('*').eq('id',profileId).maybeSingle();
  if(error || !profile){toast(language==='th'?'เปิดโปรไฟล์ไม่สำเร็จ':'Could not open this profile');return;}
  const names=language==='en'?{'กรุงเทพฯ':'Bangkok','เชียงใหม่':'Chiang Mai','ขอนแก่น':'Khon Kaen','ภูเก็ต':'Phuket'}:{};
  $('#memberProfileName').textContent=profile.display_name||'CLUFF';
  $('#memberProfileMeta').textContent=[profile.age?(profile.age+(language==='th'?' ปี':'')):'',names[profile.area]||profile.area||''].filter(Boolean).join(' · ');
  $('#memberBio').textContent=profile.bio||(language==='th'?'สมาชิกคนนี้ยังไม่ได้เพิ่มคำแนะนำตัว':'This member has not added a bio yet.');
  $('#memberAvatar').src=profile.photo_url||'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80';
  $('#memberCover').style.backgroundImage=profile.cover_url?'url("'+safeText(profile.cover_url)+'")':'';
  $('#memberProfileTags').innerHTML=(profile.interests||[]).map(tag=>'<span class="tag">'+safeText(tag)+'</span>').join('');
  const line=profile.line_id?'https://line.me/ti/p/~'+encodeURIComponent(profile.line_id):'';
  const whatsapp=profile.whatsapp?'https://wa.me/'+profile.whatsapp.replace(/\D/g,''):'';
  $('#memberProfileContacts').innerHTML=(line?'<a class="contact-link" href="'+line+'" target="_blank" rel="noopener noreferrer">LINE</a>':'')+(whatsapp?'<a class="contact-link" href="'+whatsapp+'" target="_blank" rel="noopener noreferrer">WhatsApp</a>':'');
  const owner=!!currentUser&&currentUser.id===profile.id;
  $('#photoPostForm').hidden=!owner; $('#editCoverFromPage').hidden=!owner;
  $('#memberProfileModal').classList.add('show'); $('#memberProfileModal').setAttribute('aria-hidden','false'); document.body.style.overflow='hidden';
  selectProfileTab('posts');
  await loadProfilePosts(profile.id);
}

async function loadProfilePosts(profileId) {
  const {data,error}=await supabase.from('profile_posts').select('id,photo_url,caption,created_at').eq('profile_id',profileId).order('created_at',{ascending:false});
  if(error){console.error(error);toast(language==='th'?'โหลดโพสต์ไม่สำเร็จ':'Could not load posts');return;}
  profilePostsCache=data||[];
  renderProfilePosts();
}

function renderProfilePosts(){
  const feed=$('#profilePostFeed'),grid=$('#profilePostGrid'),posts=profilePostsCache;
  $('#profilePostCount').textContent=String(posts.length);
  feed.innerHTML=posts.map(post=>{
    const date=post.created_at?new Date(post.created_at).toLocaleDateString(language==='th'?'th-TH':'en-US',{day:'numeric',month:'short',year:'numeric'}):'';
    return '<article class="social-post"><header class="social-post-head"><img src="'+safeText($('#memberAvatar').src)+'" alt=""><div><strong>'+safeText($('#memberProfileName').textContent)+'</strong><small>'+safeText(date)+'</small></div></header>'+(post.caption?'<p class="social-post-copy">'+safeText(post.caption)+'</p>':'')+'<img class="social-post-photo" src="'+safeText(post.photo_url)+'" alt="'+safeText(post.caption||'CLUFF photo')+'" loading="lazy"></article>';
  }).join('');
  grid.innerHTML=posts.map(post=>'<figure class="profile-post"><img src="'+safeText(post.photo_url)+'" alt="'+safeText(post.caption||'CLUFF photo')+'" loading="lazy">'+(post.caption?'<figcaption>'+safeText(post.caption)+'</figcaption>':'')+'</figure>').join('');
  $('#profilePostEmpty').hidden=posts.length>0;
}

function selectProfileTab(tab){
  $('#profileTabPosts').classList.toggle('active',tab==='posts');$('#profileTabPhotos').classList.toggle('active',tab==='photos');
  $('#profileTabPosts').setAttribute('aria-selected',String(tab==='posts'));$('#profileTabPhotos').setAttribute('aria-selected',String(tab==='photos'));
  $('#profilePostFeed').hidden=tab!=='posts';$('#profilePostGrid').hidden=tab!=='photos';
}

function closeMemberProfile(){ $('#memberProfileModal').classList.remove('show'); $('#memberProfileModal').setAttribute('aria-hidden','true'); document.body.style.overflow=''; activeMemberProfileId=null; }

function render() {
  const query = $('#q').value.toLowerCase().trim();
  const area = $('#area').value;
  const list = people.filter((profile) =>
    (selected === 'ทั้งหมด' || (profile.interests || []).includes(selected)) &&
    (!area || profile.area === area) &&
    (!query || [profile.display_name, profile.area, ...(profile.interests || [])].join(' ').toLowerCase().includes(query))
  );

  $('#grid').innerHTML = list.map((profile) => {
    const photo = profile.photo_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80';
    const cover = profile.cover_url || photo;
    const profileLabel = language==='th'?'เปิดโปรไฟล์ของ ':'Open profile for ';
    const bio = profile.bio || '';
    const line = profile.line_id ? 'https://line.me/ti/p/~' + encodeURIComponent(profile.line_id) : '';
    const whatsapp = profile.whatsapp ? 'https://wa.me/' + profile.whatsapp.replace(/\D/g, '') : '';
    const areaNames = language==='en' ? {'กรุงเทพฯ':'Bangkok','เชียงใหม่':'Chiang Mai','ขอนแก่น':'Khon Kaen','ภูเก็ต':'Phuket'} : {};
    return '<article class="card" data-profile-id="' + safeText(profile.id) + '" tabindex="0" role="button" aria-label="' + safeText(profileLabel + profile.display_name) + '"><div class="photo" style="background-image:url(&quot;' + safeText(cover) + '&quot;)"><span class="status"><i></i>'+(language==='th'?'สมาชิก':'Member')+'</span><img class="photo-avatar" src="' + safeText(photo) + '" alt=""></div>' +
      '<div class="cardbody"><div class="name">' + safeText(profile.display_name) + '<span style="margin-left:auto;color:#c4c7d2;font-size:12px">' + (profile.age ? safeText(profile.age) + (language==='th'?' ปี':'') : '') + '</span></div>' +
      '<div class="meta">⌖ ' + safeText(areaNames[profile.area] || profile.area || (language==='th'?'ไม่ระบุพื้นที่':'Area not set')) + '</div>' + (bio ? '<div class="bio-snippet">' + safeText(bio) + '</div>' : '') + '<div class="tags">' + (profile.interests || []).slice(0, 3).map((tag) => '<span class="tag">' + safeText(tag) + '</span>').join('') + '</div>' +
      '<div class="contact-actions"><a class="contact-link ' + (!line ? 'off' : '') + '" ' + (line ? 'href="' + line + '" target="_blank" rel="noopener noreferrer"' : 'aria-disabled="true"') + '>LINE</a>' +
      '<a class="contact-link ' + (!whatsapp ? 'off' : '') + '" ' + (whatsapp ? 'href="' + whatsapp + '" target="_blank" rel="noopener noreferrer"' : 'aria-disabled="true"') + '>WhatsApp</a></div></div></article>';
  }).join('');
  const memberStat = $('#memberStat');
  if (memberStat) memberStat.textContent = String(people.length);
  $('#empty').style.display = list.length ? 'none' : 'block';
  $('#count').textContent = language==='th' ? 'พบ '+list.length+' โปรไฟล์' : list.length+' profiles found';
}

async function loadPeople() {
  const { data, error } = await supabase.from('member_directory').select('*').order('display_name');
  if (error) {
    console.error(error);
    $('#count').textContent = 'โหลดโปรไฟล์ไม่สำเร็จ';
    toast('เชื่อมต่อข้อมูลสมาชิกไม่สำเร็จ');
    return;
  }
  people = data || [];
  render();
}

async function loadMyProfile() {
  if (!currentUser) return;
  const [profileResult, contactsResult] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', currentUser.id).maybeSingle(),
    supabase.from('profile_contacts').select('*').eq('profile_id', currentUser.id).maybeSingle()
  ]);
  if (profileResult.error || contactsResult.error) {
    console.error(profileResult.error || contactsResult.error);
    return;
  }
  currentUser.profile = profileResult.data || {};
  currentUser.contacts = contactsResult.data || {};
  updateAccount();
}

async function refreshSession(user) {
  currentUser = user ? { id: user.id, email: user.email, profile: {}, contacts: {} } : null;
  if (currentUser) await loadMyProfile();
  updateAccount();
  await loadPeople();
}

function validateImage(file) {
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error(language==='th'?'กรุณาเลือกรูป JPG, PNG หรือ WebP':'Choose a JPG, PNG, or WebP image');
  if(file.size>5*1024*1024) throw new Error(language==='th'?'รูปต้องมีขนาดไม่เกิน 5 MB':'Images must be 5 MB or smaller');
}
async function uploadMemberImage(file,prefix) {
  validateImage(file);
  const extension=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg';
  const path=currentUser.id+'/'+prefix+'-'+crypto.randomUUID()+'.'+extension;
  const {error}=await supabase.storage.from(PHOTO_BUCKET).upload(path,file,{cacheControl:'3600',contentType:file.type,upsert:false});
  if(error) throw error;
  return supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
}

async function saveProfile() {
  const age = $('#age').value ? Number($('#age').value) : null;
  let photoUrl=currentUser.profile?.photo_url||null, coverUrl=currentUser.profile?.cover_url||null;
  const file=$('#photoFile').files?.[0], coverFile=$('#coverFile').files?.[0];
  if(file) photoUrl=await uploadMemberImage(file,'avatar');
  if(coverFile) coverUrl=await uploadMemberImage(coverFile,'cover');
  const { error } = await supabase.from('profiles').upsert({
    id: currentUser.id,
    display_name: $('#displayName').value.trim() || currentUser.email.split('@')[0],
    age,
    area: $('#profileArea').value || null,
    photo_url: photoUrl,
    cover_url: coverUrl,
    bio: $('#bio').value.trim(),
    interests: $('#interests').value.split(',').map((value) => value.trim()).filter(Boolean),
    is_public: true
  }, { onConflict: 'id' });
  if (error) throw error;

  const { error: contactError } = await supabase.from('profile_contacts').upsert({
    profile_id: currentUser.id,
    line_id: $('#lineId').value.trim() || null,
    whatsapp: $('#whatsapp').value.trim() || null,
    share_contacts: $('#showContact').checked
  }, { onConflict: 'profile_id' });
  if (contactError) throw contactError;
  await loadMyProfile();
  await loadPeople();
}

$('#joinBtn').onclick = () => openModal('join');
$('#joinAboutBtn').onclick = () => openModal('join');
$('#loginBtn').onclick = () => currentUser ? $('#accountMenu').classList.toggle('show') : openModal('login');
$('#editProfileBtn').onclick = () => { $('#accountMenu').classList.remove('show'); openModal('edit'); };
$('#myPublicProfileBtn').onclick = () => currentUser && showMemberProfile(currentUser.id);
$('#closeMemberProfile').onclick = closeMemberProfile;
$('#profileTabPosts').onclick=()=>selectProfileTab('posts');
$('#profileTabPhotos').onclick=()=>selectProfileTab('photos');
$('#memberProfileModal').onclick = event => { if(event.target === $('#memberProfileModal')) closeMemberProfile(); };
$('#editCoverFromPage').onclick = () => { closeMemberProfile(); openModal('edit'); };
$('#myProfileBtn').onclick = () => openModal('edit');
$('#logoutBtn').onclick = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) toast('ออกจากระบบไม่สำเร็จ');
  $('#accountMenu').classList.remove('show');
};
['closeModal', 'cancelModal'].forEach((id) => $('#' + id).onclick = closeModal);
modal.onclick = (event) => { if (event.target === modal) closeModal(); };
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') { closeModal(); closeMemberProfile(); } });
$('#grid').addEventListener('click', event => { if(event.target.closest('a')) return; const card=event.target.closest('[data-profile-id]'); if(card) void showMemberProfile(card.dataset.profileId); });
$('#grid').addEventListener('keydown', event => { if(event.key==='Enter'||event.key===' '){if(event.target.closest('a'))return;const card=event.target.closest('[data-profile-id]');if(card){event.preventDefault();void showMemberProfile(card.dataset.profileId);}} });

form.onsubmit = async (event) => {
  event.preventDefault();
  const mode = form.dataset.mode;
  const email = $('#email').value.trim().toLowerCase();
  const password = $('#password').value;
  $('#submitProfile').disabled = true;
  try {
    if (mode === 'join') {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { display_name: $('#displayName').value.trim() || email.split('@')[0] }, emailRedirectTo: 'https://frocen-jim.github.io/cluff-club/' }
      });
      if (error) throw error;
      if (!data.session) {
        toast('ส่งลิงก์ยืนยันไปที่อีเมลแล้ว กรุณายืนยันก่อนเข้าสู่ระบบ');
        closeModal();
        return;
      }
      currentUser = { id: data.user.id, email: data.user.email, profile: {}, contacts: {} };
      await loadMyProfile();
      closeModal();
      openModal('edit');
      toast('สร้างบัญชีแล้ว ตั้งค่าโปรไฟล์ของคุณได้เลย');
    } else if (mode === 'login') {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      await refreshSession(data.user);
      closeModal();
      if (currentUser && !currentUser.profile?.is_public) {
        openModal('edit');
        toast('เข้าสู่ระบบแล้ว ตั้งค่าโปรไฟล์ของคุณก่อนแสดงในรายชื่อ');
      } else {
        toast('เข้าสู่ระบบแล้ว');
      }
    } else {
      await saveProfile();
      closeModal();
      toast('บันทึกโปรไฟล์แล้ว');
    }
  } catch (error) {
    console.error(error);
    toast(error.message || 'บันทึกไม่สำเร็จ กรุณาลองอีกครั้ง');
  } finally {
    $('#submitProfile').disabled = false;
  }
};

document.querySelectorAll('.chip').forEach((button) => button.onclick = () => {
  document.querySelectorAll('.chip').forEach((item) => item.classList.remove('active'));
  button.classList.add('active');
  selected = button.dataset.tag;
  render();
});
$('#coverFile').addEventListener('change', () => {
  const file=$('#coverFile').files?.[0];
  if(!file) return setCoverPreview(currentUser?.profile?.cover_url||'');
  try { validateImage(file); } catch(error) { $('#coverFile').value=''; setCoverPreview(currentUser?.profile?.cover_url||''); toast(error.message); return; }
  setCoverPreview(URL.createObjectURL(file),true);
});
$('#photoFile').addEventListener('change', () => {
  const file = $('#photoFile').files?.[0];
  if (!file) return setPhotoPreview(currentUser?.profile?.photo_url || '');
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
    $('#photoFile').value = '';
    setPhotoPreview(currentUser?.profile?.photo_url || '');
    toast(file.size > 5 * 1024 * 1024 ? 'รูปต้องมีขนาดไม่เกิน 5 MB' : 'กรุณาเลือกรูป JPG, PNG หรือ WebP');
    return;
  }
  setPhotoPreview(URL.createObjectURL(file), true);
});
$('#photoPostForm').addEventListener('submit', async event => {
  event.preventDefault();
  if(!currentUser||currentUser.id!==activeMemberProfileId)return;
  const file=$('#photoPostFile').files?.[0];
  if(!file){toast(language==='th'?'เลือกรูปที่ต้องการโพสต์ก่อน':'Choose a photo to post');return;}
  const button=$('#submitPhotoPost');button.disabled=true;
  try {
    const photoUrl=await uploadMemberImage(file,'post');
    const {error}=await supabase.from('profile_posts').insert({profile_id:currentUser.id,photo_url:photoUrl,caption:$('#photoPostCaption').value.trim(),is_public:true});
    if(error)throw error;
    $('#photoPostForm').reset();await loadProfilePosts(currentUser.id);toast(language==='th'?'โพสต์รูปลงโปรไฟล์แล้ว':'Photo added to your profile');
  } catch(error) {console.error(error);toast(error.message||(language==='th'?'โพสต์รูปไม่สำเร็จ':'Could not post photo'));}
  finally {button.disabled=false;}
});
$('#q').addEventListener('input', render);
$('#area').addEventListener('change', render);
$('#searchBtn').onclick = render;
applyLanguage();
supabase.auth.onAuthStateChange((_event, session) => { void refreshSession(session?.user || null); });
const { data: { session } } = await supabase.auth.getSession();
await refreshSession(session?.user || null);
