import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://xevxcfnregfwgwzxcmiv.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable__lP4PRFwpc5ko-fw9dT7OA_Tmfz7STT';
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const PHOTO_BUCKET = 'cluff-profile-photos';
let previewObjectUrl = null;
let coverPreviewObjectUrl = null;
let activeMemberProfileId = null;
let profilePostsCache = [];
let postReactionsCache = [];
let postCommentsCache = [];
let postCommenterProfiles = {};
let postPhotoPreviewUrl = null;

localStorage.removeItem('cluff.demo.users.v1');
localStorage.removeItem('cluff.demo.session.v1');
let selected = 'ทั้งหมด';
let currentUser = null;
let communityFeed = null;
let people = [];
const $ = (selector) => document.querySelector(selector);
const modal = $('#profileModal');
const form = $('#profileForm');
const authStatus = document.createElement('p');
authStatus.id = 'authStatus';
authStatus.className = 'cluff-auth-status';
authStatus.setAttribute('role', 'status');
authStatus.setAttribute('aria-live', 'polite');
authStatus.hidden = true;
$('#formNote').after(authStatus);
const authPanel = document.createElement('div');
authPanel.className = 'cluff-auth-extra';
authPanel.innerHTML = `<p id="authTarget" class="cluff-auth-target" hidden></p>
  <div id="authOtpWrap" hidden><label for="authOtp" id="authOtpLabel">รหัส OTP 6 หลัก</label>
  <input type="text" id="authOtp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" placeholder="000000"></div>
  <div id="authConfirmWrap" hidden><label for="authConfirm" id="authConfirmLabel">ยืนยันรหัสผ่านใหม่</label><input type="password" id="authConfirm" autocomplete="new-password" minlength="8"></div>
  <div class="cluff-auth-links"><button type="button" id="authForgot" hidden></button><button type="button" id="authResume" hidden></button><button type="button" id="authResend" hidden></button><button type="button" id="authBack" hidden></button></div>`;
form.querySelector('.form-grid').after(authPanel);
let authBusy = false;
let authFormGeneration = 0;
let authTargetEmail = '';
let recoveryContext = null;
const authCooldowns = new Map();
const authText = (th,en) => language === 'th' ? th : en;
const AUTH_REDIRECT = 'https://frocen-jim.github.io/cluff-club/';
const otpMode = mode => ['signup-otp','recovery-otp'].includes(mode);
const requestMode = mode => ['signup-request','recovery-request'].includes(mode);
const purposeFor = mode => mode.startsWith('signup') ? 'signup' : 'recovery';
const cooldownKey = (purpose,email) => purpose + ':' + email;
function remainingCooldown(purpose,email) {
  return Math.max(0, Math.ceil(((authCooldowns.get(cooldownKey(purpose,email)) || 0)-Date.now())/1000));
}
function startCooldown(purpose,email) { authCooldowns.set(cooldownKey(purpose,email),Date.now()+60000); }
function showAuthStatus(message, kind='info') {
  authStatus.textContent = message;
  authStatus.dataset.kind = kind;
  authStatus.hidden = !message;
}
function resetAuthStatus() { showAuthStatus(''); }
function authModeCopy(mode) {
  const a = authText;
  return ({
    join:[t('modalJoin'),t('create'),t('noteJoin')],
    login:[t('modalLogin'),t('login'),t('noteLogin')],
    edit:[t('modalEdit'),t('save'),t('noteEdit')],
    'signup-request':[a('ยืนยันบัญชี CLUFF','Confirm your CLUFF account'),a('ส่งรหัสยืนยัน','Send confirmation code'),a('กรอกอีเมลที่ใช้สมัครสมาชิก','Enter the email you registered with.')],
    'signup-otp':[a('ยืนยันอีเมล','Verify your email'),a('ยืนยันรหัส OTP','Verify code'),a('ตรวจกล่องจดหมายและอีเมลขยะ ถ้าได้รับลิงก์ยืนยันแทนรหัส ให้เปิดลิงก์นั้นแล้วเข้าสู่ระบบ','Check your inbox and spam. If you received a confirmation link instead, open it and sign in.')],
    'recovery-request':[a('ลืมรหัสผ่าน','Forgot password'),a('ขอรหัส OTP','Request code'),a('กรอกอีเมลที่ใช้สมัคร CLUFF เพื่อขอตั้งรหัสผ่านใหม่','Enter your CLUFF email to reset your password.')],
    'recovery-otp':[a('ยืนยันเพื่อรีเซ็ตรหัสผ่าน','Verify password reset'),a('ยืนยันรหัส OTP','Verify code'),a('ตรวจกล่องจดหมายและอีเมลขยะ ถ้าได้รับลิงก์รีเซ็ตแทนรหัส ให้เปิดลิงก์นั้น','Check your inbox and spam. If you received a reset link instead, open it.')],
    'recovery-reset':[a('ตั้งรหัสผ่านใหม่','Set a new password'),a('บันทึกรหัสผ่านใหม่','Save new password'),a('รหัสผ่านใหม่อย่างน้อย 8 ตัวอักษร','Use at least 8 characters.')]
  })[mode] || [t('modalLogin'),t('login'),t('noteLogin')];
}
function syncAuthControls() {
  const mode = form.dataset.mode || 'login';
  const [title,submit,note] = authModeCopy(mode);
  $('#modalTitle').textContent=title;
  $('#submitProfile').textContent=authBusy?authText('กำลังดำเนินการ…','Please wait…'):submit;
  $('#submitProfile').disabled=authBusy;
  $('#formNote').textContent=note;
  $('#authOtpLabel').textContent=authText('รหัส OTP 6 หลัก','6-digit verification code');
  $('#authConfirmLabel').textContent=authText('ยืนยันรหัสผ่านใหม่','Confirm new password');
  $('#passwordWrap label').textContent=mode==='recovery-reset'?authText('รหัสผ่านใหม่','New password'):t('password');
  $('#password').placeholder=mode==='login'?authText('รหัสผ่านของคุณ','Your password'):authText('อย่างน้อย 8 ตัวอักษร','At least 8 characters');
  $('#authTarget').hidden=!(otpMode(mode)||mode==='recovery-reset');
  $('#authTarget').textContent=authTargetEmail;
  $('#authOtpWrap').hidden=!otpMode(mode);
  $('#authOtp').required=otpMode(mode);
  $('#authOtp').disabled=!otpMode(mode);
  $('#authConfirmWrap').hidden=mode!=='recovery-reset';
  $('#authConfirm').required=mode==='recovery-reset';
  $('#authConfirm').disabled=mode!=='recovery-reset';
  $('#authForgot').hidden=mode!=='login';
  $('#authResume').hidden=mode!=='login';
  $('#authBack').hidden=!(otpMode(mode)||requestMode(mode)||mode==='recovery-reset');
  $('#authResend').hidden=!otpMode(mode);
  $('#authForgot').textContent=authText('ลืมรหัสผ่าน?','Forgot password?');
  $('#authResume').textContent=authText('ยืนยันอีเมล / ขอรหัสอีกครั้ง','Confirm email / resend code');
  $('#authBack').textContent=authText('← กลับไปเข้าสู่ระบบ','← Back to login');
  const seconds=otpMode(mode)?remainingCooldown(purposeFor(mode),authTargetEmail):0;
  $('#authResend').textContent=seconds?authText('ส่งรหัสอีกครั้งใน '+seconds+' วินาที','Resend in '+seconds+'s'):authText('ส่งรหัสอีกครั้ง','Resend code');
  for(const id of ['authForgot','authResume','authBack','authResend']) $('#'+id).disabled=authBusy||(id==='authResend'&&seconds>0);
  authPanel.hidden=mode==='edit';
}
function abandonRecovery() {
  if(!recoveryContext)return;
  const client=recoveryContext.client;
  recoveryContext=null;
  void client.auth.signOut({scope:'local'}).catch(()=>{});
}
function makeRecoveryClient() {
  return createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'cluff-recovery-otp'}});
}
function authErrorMessage(error) {
  const code = String(error?.code || '');
  const message = String(error?.message || '');
  if (code === 'email_address_not_authorized' || /email address.*not authorized|not allowed to send|email.*not.*authorized/i.test(message))
    return authText('ระบบยังไม่สามารถส่งอีเมลยืนยันให้ที่อยู่นี้ได้ กรุณาติดต่อทีม CLUFF','Confirmation email delivery is unavailable for this address. Please contact CLUFF support.');
  if (code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit' || error?.status === 429)
    return authText('ส่งคำขอถี่เกินไป กรุณารอสักครู่แล้วลองอีกครั้ง','Too many requests. Please wait before trying again.');
  if (code === 'weak_password' || /password.*(?:weak|length|characters)/i.test(message))
    return authText('รหัสผ่านไม่ผ่านเงื่อนไข กรุณาใช้รหัสผ่านที่รัดกุมอย่างน้อย 8 ตัวอักษร','Choose a stronger password of at least 8 characters.');
  if (code === 'email_not_confirmed')
    return authText('กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ ตรวจกล่องจดหมายและอีเมลขยะด้วย','Confirm your email before signing in. Check your inbox and spam folder.');
  if (code === 'otp_expired' || code === 'invalid_otp' || /(?:otp|token).*(?:invalid|expired)/i.test(message))
    return authText('รหัสไม่ถูกต้องหรือหมดอายุ กรุณาตรวจสอบหรือขอรหัสใหม่','The code is invalid or expired. Check it or request a new one.');
  if (code === 'invalid_credentials')
    return authText('อีเมลหรือรหัสผ่านไม่ถูกต้อง','Incorrect email or password.');
  if (code === 'signup_disabled' || code === 'email_provider_disabled')
    return authText('ระบบสมัครสมาชิกยังไม่เปิดให้บริการ กรุณาติดต่อทีม CLUFF','Registration is unavailable. Please contact CLUFF support.');
  if (code === 'validation_failed' || code === 'email_address_invalid')
    return authText('กรุณาตรวจสอบรูปแบบอีเมลและรหัสผ่าน','Check your email and password format.');
  if (code === 'captcha_failed')
    return authText('การตรวจสอบความปลอดภัยไม่สำเร็จ กรุณาลองใหม่','Security verification failed. Please try again.');
  if (/sending.*email|smtp|mail.*send/i.test(message))
    return authText('ส่งอีเมลยืนยันไม่สำเร็จ กรุณาติดต่อทีม CLUFF','Could not send the confirmation email. Please contact CLUFF support.');
  if (error?.name === 'AuthRetryableFetchError' || /fetch|network|timeout/i.test(message))
    return authText('เชื่อมต่อระบบไม่ได้ กรุณาตรวจอินเทอร์เน็ตแล้วลองใหม่','Connection failed. Check your internet connection and try again.');
  return authText('ดำเนินการไม่สำเร็จ กรุณาลองอีกครั้ง หากยังไม่ได้ให้ติดต่อทีม CLUFF','Request failed. Please try again or contact CLUFF support.');
}
$('#authForgot').onclick = () => openModal('recovery-request',{email:$('#email').value.trim()});
$('#authResume').onclick = () => openModal('signup-request',{email:$('#email').value.trim()});
$('#authBack').onclick = () => openModal('login',{email:authTargetEmail || $('#email').value.trim()});
$('#authOtp').addEventListener('input',()=>{$('#authOtp').value=$('#authOtp').value.replace(/[^0-9]/g,'').slice(0,6);});
form.addEventListener('invalid', event => {
  if (form.dataset.mode === 'edit') return;
  const field = event.target;
  if (field.id === 'email') showAuthStatus(authText('กรุณากรอกอีเมลให้ถูกต้อง','Enter a valid email address.'),'error');
  if (field.id === 'password' || field.id === 'authConfirm') showAuthStatus(form.dataset.mode === 'login'
    ? authText('กรุณากรอกรหัสผ่าน','Enter your password.')
    : authText('กรุณากรอกรหัสผ่านอย่างน้อย 8 ตัวอักษร','Use at least 8 characters.'),'error');
  if(field.id==='authOtp')showAuthStatus(authText('กรอกรหัส OTP ให้ครบ 6 หลัก','Enter the complete 6-digit code.'),'error');
}, true);

const cameraIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.5h3l1.4-2h7.2l1.4 2h3A1.5 1.5 0 0 1 21.5 9v9A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V9A1.5 1.5 0 0 1 4 7.5Z"/><circle cx="12" cy="13" r="3.4"/></svg>';
const trashIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4.8h6V7m3 0-.8 13H6.8L6 7m3.5 3.5v5.8m5-5.8v5.8"/></svg>';
const defaultAvatar = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" rx="80" fill="#29251f"/><circle cx="80" cy="57" r="29" fill="#b9b1a4"/><path d="M25 146c5-31 27-48 55-48s50 17 55 48" fill="#b9b1a4"/></svg>');
const memberCoverPicker = document.createElement('input');
memberCoverPicker.type = 'file'; memberCoverPicker.id = 'memberCoverPicker'; memberCoverPicker.accept = 'image/jpeg,image/png,image/webp'; memberCoverPicker.className = 'photo-picker';
const memberAvatarPicker = document.createElement('input');
memberAvatarPicker.type = 'file'; memberAvatarPicker.id = 'memberAvatarPicker'; memberAvatarPicker.accept = 'image/jpeg,image/png,image/webp'; memberAvatarPicker.className = 'photo-picker';
document.body.append(memberCoverPicker, memberAvatarPicker);
let language = localStorage.getItem('cluff.language') || 'th';
const copy = {
  th: {navDiscover:'ค้นพบ',navMembers:'สมาชิก',navAbout:'เกี่ยวกับคลับ',login:'เข้าสู่ระบบ',join:'เข้าร่วมคลับ',editProfile:'✦ แก้ไขโปรไฟล์',logout:'ออกจากระบบ',heroTitle:'พื้นที่ของคนที่<br><span>ชอบอะไรเหมือนกัน</span>',heroText:'พบผู้คนที่ชอบสิ่งเดียวกัน แลกเปลี่ยนความสนใจ และสร้างมิตรภาพในชุมชนที่เป็นมิตร',find:'ค้นหาสมาชิก&nbsp; →',realMembers:'สมาชิก',discover:'ค้นพบ',byInterest:'ตามความสนใจ',realProfiles:'โปรไฟล์จริง',fromMembers:'จากสมาชิก',searchPlaceholder:'ค้นหาชื่อ ความสนใจ หรือพื้นที่',allAreas:'ทุกพื้นที่',search:'ค้นหา',all:'✦ ทั้งหมด',music:'♫ ดนตรี',cafe:'☕ คาเฟ่',travel:'⌁ เดินทาง',fitness:'♧ ออกกำลังกาย',art:'✎ ศิลปะ',games:'⌘ เกม',meet:'สมาชิกน่าทำความรู้จัก',recommended:'โปรไฟล์แนะนำสำหรับคุณ',seeAll:'ดูทั้งหมด&nbsp; →',profileSettings:'✦ ตั้งค่าโปรไฟล์และช่องทางติดต่อ',empty:'ไม่พบสมาชิก ลองเปลี่ยนคำค้นหรือพื้นที่',aboutTitle:'เริ่มรู้จักกันได้ที่ CLUFF',aboutText:'แนะนำตัว แล้วมาร่วมสร้างชุมชนดี ๆ ไปด้วยกัน',signup:'สมัครสมาชิก',modalJoin:'เข้าร่วม CLUFF',modalLogin:'เข้าสู่ระบบ CLUFF',modalEdit:'แก้ไขโปรไฟล์',email:'อีเมล',password:'รหัสผ่าน',showPassword:'แสดงรหัสผ่าน',hidePassword:'ซ่อนรหัสผ่าน',displayName:'ชื่อที่แสดง',age:'อายุ',area:'พื้นที่',chooseArea:'เลือกพื้นที่',photo:'รูปโปรไฟล์',photoHelp:'เลือกรูป JPG, PNG หรือ WebP ไม่เกิน 50 MB',cover:'ภาพหน้าปก',coverHelp:'เลือกรูปหน้าปก JPG, PNG หรือ WebP ไม่เกิน 50 MB',bio:'แนะนำตัว',bioPlaceholder:'เล่าเกี่ยวกับตัวคุณ สิ่งที่ชอบ หรืออยากเจอเพื่อนแบบไหน',photoFeed:'รูปภาพของสมาชิก',photoFeedHint:'ภาพที่เจ้าของโปรไฟล์เลือกแชร์',addPhoto:'เพิ่มรูปลงในโปรไฟล์',postPhoto:'โพสต์รูป',emptyPosts:'ยังไม่มีรูปภาพในโปรไฟล์นี้',myPublic:'ดูหน้าโปรไฟล์ของฉัน',captionPlaceholder:'เขียนคำบรรยายสั้น ๆ',interests:'ความสนใจ (คั่นด้วยจุลภาค)',line:'LINE ID',contact:'แสดงช่องทางติดต่อในโปรไฟล์',contactHelp:'เปิดเพื่อให้สมาชิกเห็นช่องทางที่คุณกรอก',noteJoin:'สมัครบัญชีและยืนยันอีเมลก่อนตั้งค่าโปรไฟล์',noteLogin:'เข้าสู่ระบบด้วยบัญชี CLUFF ของคุณ',noteEdit:'ช่องทางติดต่อจะแสดงเมื่อคุณเปิดการแชร์',cancel:'ยกเลิก',save:'บันทึกโปรไฟล์',create:'สร้างบัญชี',footer:'© 2026 cluff. ชุมชนที่เติบโตไปด้วยกัน'},
  en: {navDiscover:'Discover',navMembers:'Members',navAbout:'About',login:'Log in',join:'Join CLUFF',editProfile:'✦ Edit profile',logout:'Log out',heroTitle:'Meet people who<br><span>share your interests</span>',heroText:'Meet like-minded people, share interests, and make friends in a welcoming community.',find:'Explore members&nbsp; →',realMembers:'Members',discover:'Explore',byInterest:'By interest',realProfiles:'Real profiles',fromMembers:'from our community',searchPlaceholder:'Search name, interest, or area',allAreas:'All areas',search:'Search',all:'✦ All',music:'♫ Music',cafe:'☕ Cafés',travel:'⌁ Travel',fitness:'♧ Fitness',art:'✎ Art',games:'⌘ Games',meet:'People to meet',recommended:'Profiles picked for you',seeAll:'View all&nbsp; →',profileSettings:'✦ Profile and contact settings',empty:'No members found. Try another search or area.',aboutTitle:'Get to know each other on CLUFF',aboutText:'Introduce yourself and help build a welcoming community.',signup:'Create account',modalJoin:'Join CLUFF',modalLogin:'Log in to CLUFF',modalEdit:'Edit profile',email:'Email',password:'Password',showPassword:'Show password',hidePassword:'Hide password',displayName:'Display name',age:'Age',area:'Area',chooseArea:'Choose an area',photo:'Profile photo',photoHelp:'Choose JPG, PNG, or WebP up to 50 MB',cover:'Cover photo',coverHelp:'Choose a JPG, PNG, or WebP cover up to 50 MB',bio:'About me',bioPlaceholder:'Share a little about yourself, what you enjoy, or who you hope to meet',photoFeed:'Member photos',photoFeedHint:'Photos shared by the profile owner',addPhoto:'Add a photo to your profile',postPhoto:'Post photo',emptyPosts:'No photos on this profile yet',myPublic:'View my profile',captionPlaceholder:'Write a short caption',interests:'Interests (separate with commas)',line:'LINE ID',contact:'Show contact options on profile',contactHelp:'Members can see the contact details you add',noteJoin:'Create an account and confirm your email before setting up your profile.',noteLogin:'Log in with your CLUFF account.',noteEdit:'Your contact details appear only when sharing is on.',cancel:'Cancel',save:'Save profile',create:'Create account',footer:'© 2026 cluff. A community growing together'}
};
const t = (key) => copy[language][key] || copy.th[key] || key;
Object.assign(copy.th,{photoFeed:'โพสต์ของสมาชิก',photoFeedHint:'เรื่องราวและภาพที่เจ้าของโปรไฟล์แชร์',addPhoto:'แชร์รูปลงในโปรไฟล์',postPhoto:'โพสต์ลงโปรไฟล์',emptyPosts:'ยังไม่มีโพสต์ในโปรไฟล์นี้',feedPosts:'โพสต์',feedPhotos:'รูปภาพ',captionPlaceholder:'เขียนข้อความหรือคำบรรยายสั้น ๆ'});
Object.assign(copy.en,{photoFeed:'Member posts',photoFeedHint:'Stories and photos shared by the profile owner',addPhoto:'Share a photo on your profile',postPhoto:'Post to profile',emptyPosts:'No posts on this profile yet',feedPosts:'Posts',feedPhotos:'Photos',captionPlaceholder:'Write a note or a short caption'});
Object.assign(copy.th,{pickPhoto:'▧ เลือกจากคลังรูป',editPhoto:'เปลี่ยนรูปโพสต์',confirmRemovePhoto:'ลบรูปนี้ออกจากโปรไฟล์ใช่ไหม?',photoRemoved:'ลบรูปแล้ว',reaction:'ปฏิกิริยา',like:'ถูกใจ',comments:'คอมเมนต์',commentPlaceholder:'เขียนคอมเมนต์...',sendComment:'ส่ง',editPost:'แก้ไข',deletePost:'ลบโพสต์',savePost:'บันทึก',cancelEdit:'ยกเลิก',noComments:'ยังไม่มีคอมเมนต์',deleteComment:'ลบคอมเมนต์',confirmDeletePost:'ลบโพสต์นี้ใช่ไหม? รูปและคอมเมนต์ของโพสต์จะถูกลบด้วย',confirmDeleteComment:'ลบคอมเมนต์นี้ใช่ไหม?',loginToReact:'เข้าสู่ระบบเพื่อแสดงปฏิกิริยา',loginToComment:'เข้าสู่ระบบเพื่อคอมเมนต์',postUpdated:'แก้ไขโพสต์แล้ว',postDeleted:'ลบโพสต์แล้ว',commentAdded:'เพิ่มคอมเมนต์แล้ว'});
Object.assign(copy.en,{pickPhoto:'▧ Choose from photo library',editPhoto:'Change post photo',confirmRemovePhoto:'Remove this photo from your profile?',photoRemoved:'Photo removed',reaction:'Reaction',like:'Like',comments:'Comments',commentPlaceholder:'Write a comment...',sendComment:'Send',editPost:'Edit',deletePost:'Delete post',savePost:'Save',cancelEdit:'Cancel',noComments:'No comments yet',deleteComment:'Delete comment',confirmDeletePost:'Delete this post? Its photo and comments will also be deleted.',confirmDeleteComment:'Delete this comment?',loginToReact:'Log in to react',loginToComment:'Log in to comment',postUpdated:'Post updated',postDeleted:'Post deleted',commentAdded:'Comment added'});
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
Object.assign(copy.th,{contact:'แสดง LINE ID บนโปรไฟล์',contactHelp:'เมื่อเปิด คนที่ดูโปรไฟล์สามารถติดต่อคุณผ่าน LINE ได้',noteEdit:'LINE ID จะแสดงเมื่อคุณเปิดการแชร์เท่านั้น'});
Object.assign(copy.en,{contact:'Show LINE ID on profile',contactHelp:'When enabled, people who view your profile can contact you on LINE.',noteEdit:'Your LINE ID is shown only when sharing is enabled.'});
function applyLanguage() {
  document.documentElement.lang = language;
  $('#languageSelect').value = language;
  $('#showContact').setAttribute('aria-label',language==='th'?'แสดง LINE ID':'Show LINE ID');
  const text = (selector, value) => { const node = $(selector); if (node) node.innerHTML = value; };
  const placeholders = {'#q':'searchPlaceholder','#displayName':'displayName','#interests':'interests','#lineId':'line','#bio':'bioPlaceholder','#photoPostCaption':'captionPlaceholder'};
  for (const [selector,key] of Object.entries(placeholders)) { const node=$(selector); if(node) node.placeholder=t(key); }
  const labels = {'nav a[data-i18n="navDiscover"]':'navDiscover','nav a[data-i18n="navMembers"]':'navMembers','nav a[data-i18n="navAbout"]':'navAbout','#loginBtn':'login','#joinBtn':'join','#editProfileBtn':'editProfile','#logoutBtn':'logout','.hero h1':'heroTitle','.hero p':'heroText','.hero>div>button':'find','.stats .stat:nth-child(1) small':'realMembers','.stats .stat:nth-child(2) strong':'discover','.stats .stat:nth-child(2) small':'byInterest','.stats .stat:nth-child(3) strong':'realProfiles','.stats .stat:nth-child(3) small':'fromMembers','#searchBtn':'search','#chips .chip:nth-child(1)':'all','#chips .chip:nth-child(2)':'music','#chips .chip:nth-child(3)':'cafe','#chips .chip:nth-child(4)':'travel','#chips .chip:nth-child(5)':'fitness','#chips .chip:nth-child(6)':'art','#chips .chip:nth-child(7)':'games','#profiles h2':'meet','#count':'recommended','.viewall':'seeAll','#myProfileBtn':'profileSettings','#myPublicProfileBtn':'myPublic','#empty':'empty','#about strong':'aboutTitle','#about div div':'aboutText','#joinAboutBtn':'signup','#accountEmailWrap label':'email','#passwordWrap label':'password','.field label[for="displayName"]':'displayName','.field label[for="age"]':'age','.field label[for="profileProvince"]':'area','.field label[for="photoFile"]':'photo','.field label[for="coverFile"]':'cover','.field label[for="bio"]':'bio','.field label[for="interests"]':'interests','.field label[for="lineId"]':'line','.toggle-copy strong':'contact','.toggle-copy small':'contactHelp','#cancelModal':'cancel','#submitProfile':'save','.footin div:first-child':'footer'};
  for (const [selector,key] of Object.entries(labels)) text(selector,t(key));
  window.CluffLocations.setLanguage(language);
  const help=$('#photoFile')?.closest('.photo-upload')?.querySelector('small'); if(help) help.textContent=t('photoHelp');
  const coverHelp=$('#coverFile')?.closest('.photo-upload')?.querySelector('small'); if(coverHelp) coverHelp.textContent=t('coverHelp');
  $('#photoFeedTitle').textContent=t('photoFeed'); $('#photoFeedHint').textContent=t('photoFeedHint'); $('#photoPostForm label').textContent=t('addPhoto'); $('#submitPhotoPost').textContent=t('postPhoto'); $('#profilePostEmpty').textContent=t('emptyPosts'); $('#profileTabPosts').textContent=t('feedPosts'); $('#profileTabPhotos').textContent=t('feedPhotos');
  $('#photoPickLabel').textContent=t('pickPhoto'); $('#coverPickLabel').textContent=t('pickPhoto'); $('#postPickLabel').textContent=t('pickPhoto');
  const ageInput=$('#age'); if(ageInput) ageInput.placeholder=language==='th'?'18+':'18+';
  setPasswordVisibility($('#password').type === 'text');
  const modalMode=form.dataset.mode;
  if(modalMode) syncAuthControls();
  updatePhotoRemovalSettings();
  $('#editOwnProfileFromPage').textContent=language==='th'?'จัดการโปรไฟล์ของฉัน':'Manage my profile';
  render();
  communityFeed?.language();
  window.CluffHub?.language();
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
  authFormGeneration++;
  $('#password').value = '';
  $('#authOtp').value = '';
  $('#authConfirm').value = '';
  authTargetEmail='';
  abandonRecovery();
  modal.classList.remove('show');
  document.body.style.overflow = '';
}

function updatePhotoRemovalSettings() {
  const isOwner = !!currentUser && form.dataset.mode === 'edit';
  const labels = language === 'th' ? ['ลบรูปโปรไฟล์', 'ลบภาพหน้าปก'] : ['Remove profile photo', 'Remove cover photo'];
  for (const [index, id, field] of [[0,'removePhotoInSettings','photo_url'],[1,'removeCoverInSettings','cover_url']]) {
    const button = $('#' + id);
    button.textContent = labels[index];
    button.hidden = !isOwner || !currentUser?.profile?.[field];
  }
}

function openModal(mode,{email=""}={}) {
  if(mode!=='recovery-reset') abandonRecovery();
  authTargetEmail=email.trim().toLowerCase();
  authFormGeneration++;
  resetAuthStatus();
  form.reset();
  window.CluffLocations.selectProfile('');
  setPasswordVisibility(false);
  setPhotoPreview('');
  setCoverPreview('');
  form.dataset.mode = mode;
  const showEmail=['join','login','signup-request','recovery-request'].includes(mode);
  const showPassword=['join','login','recovery-reset'].includes(mode);
  form.querySelectorAll('.field').forEach((field) => {
    const visible=field.id==='accountEmailWrap'?showEmail:field.id==='passwordWrap'?showPassword:mode==='edit';
    field.style.display=visible?'':'none';
  });
  $('#email').required=showEmail; $('#email').disabled=!showEmail;
  $('#email').value=showEmail?authTargetEmail:'';
  $('#password').required=showPassword; $('#password').disabled=!showPassword;
  $('#password').minLength=mode==='login'?0:8;
  $('#password').autocomplete=mode==='login'?'current-password':'new-password';
  syncAuthControls();

  if (mode === 'edit' && currentUser) {
    const profile = currentUser.profile || {};
    const contacts = currentUser.contacts || {};
    $('#displayName').value = profile.display_name || '';
    $('#age').value = profile.age || '';
    window.CluffLocations.selectProfile(profile.area || '');
    setPhotoPreview(profile.photo_url || '');
    setCoverPreview(profile.cover_url || '');
    $('#bio').value = profile.bio || '';
    $('#interests').value = (profile.interests || []).join(', ');
    $('#lineId').value = contacts.line_id || '';
    $('#showContact').checked = !!contacts.share_contacts;
  }

  updatePhotoRemovalSettings();
  modal.classList.add('show');
  document.body.style.overflow = 'hidden';
  (mode==='edit'?$('#displayName'):otpMode(mode)?$('#authOtp'):mode==='recovery-reset'?$('#password'):$('#email')).focus();
}

function updateAccount() {
  const button = $('#loginBtn');
  button.textContent = currentUser ? (currentUser.profile?.display_name || currentUser.email) : t('login');
  button.classList.toggle('profile-open', !!currentUser);
  $('#joinBtn').style.display = currentUser ? 'none' : '';
  $('#joinAboutBtn').style.display = currentUser ? 'none' : '';
  $('#memberTools').classList.toggle('visible', !!currentUser);
  updatePhotoRemovalSettings();
}

async function showMemberProfile(profileId) {
  activeMemberProfileId = profileId;
  $('#memberProfileModal').dataset.ownerControls = 'false';
  const basicColumns='id,display_name,age,area,photo_url,interests,line_id,cover_url,bio';
  let result=await supabase.from('member_directory').select(basicColumns+',boost_until,is_verified,promotion_tier').eq('id',profileId).maybeSingle();
  if(result.error && /promotion_tier/.test(result.error.message||'') && ['42703','PGRST204'].includes(result.error.code)) {
    result=await supabase.from('member_directory').select(basicColumns+',boost_until,is_verified').eq('id',profileId).maybeSingle();
  }
  if(result.error && /boost_until|is_verified/.test(result.error.message||'') && ['42703','PGRST204'].includes(result.error.code)) {
    result=await supabase.from('member_directory').select(basicColumns).eq('id',profileId).maybeSingle();
  }
  const {data:profile,error}=result;
  if (activeMemberProfileId !== profileId) return;
  if(error || !profile){toast(language==='th'?'เปิดโปรไฟล์ไม่สำเร็จ':'Could not open this profile');return;}
  $('#memberProfileName').textContent=profile.display_name||'CLUFF';
  $('#memberProfileBadges').innerHTML=profileBadges(profile);
  $('#memberProfileMeta').textContent=[profile.age?(profile.age+(language==='th'?' ปี':'')):'',window.CluffLocations.label(profile.area,language)].filter(Boolean).join(' · ');
  $('#memberBio').textContent=profile.bio||(language==='th'?'สมาชิกคนนี้ยังไม่ได้เพิ่มคำแนะนำตัว':'This member has not added a bio yet.');
  $('#memberAvatar').src=profile.photo_url||defaultAvatar;
  $('#memberCover').style.backgroundImage=profile.cover_url?'url("'+safeText(profile.cover_url)+'")':'';
  $('#memberProfileTags').innerHTML=(profile.interests||[]).map(tag=>'<span class="tag">'+safeText(tag)+'</span>').join('');
  const line=profile.line_id?'https://line.me/ti/p/~'+encodeURIComponent(profile.line_id):'';
  $('#memberProfileContacts').innerHTML=line?'<a class="contact-link" href="'+line+'" target="_blank" rel="noopener noreferrer">LINE ID</a>':'';
  const owner=!!currentUser&&currentUser.id===profile.id;
  $('#memberProfileModal').dataset.ownerControls=String(owner);
  $('#editOwnProfileFromPage').textContent=language==='th'?'จัดการโปรไฟล์ของฉัน':'Manage my profile';
  $('#photoPostForm').hidden=!owner; $('#editCoverFromPage').hidden=!owner;
  $('#editCoverFromPage').innerHTML=cameraIcon;
  $('#editCoverFromPage').setAttribute('aria-label',language==='th'?'เปลี่ยนภาพหน้าปก':'Change cover photo');
  let avatarButton=$('#editAvatarFromPage'),avatar=$('#memberAvatar'),avatarWrap=avatar.parentElement;
  if(!avatarWrap.classList.contains('member-avatar-wrap')){avatarWrap=document.createElement('div');avatarWrap.className='member-avatar-wrap';avatar.before(avatarWrap);avatarWrap.append(avatar);}
  if(!avatarButton){avatarButton=document.createElement('button');avatarButton.id='editAvatarFromPage';avatarButton.type='button';avatarButton.className='avatar-edit';avatarWrap.append(avatarButton);}
  avatarButton.innerHTML=cameraIcon;avatarButton.setAttribute('aria-label',language==='th'?'เปลี่ยนรูปโปรไฟล์':'Change profile photo');
  avatarButton.hidden=!owner;
  $('#editOwnProfileFromPage').hidden=!owner;
  $('#memberProfileModal').classList.add('show'); $('#memberProfileModal').setAttribute('aria-hidden','false'); document.body.style.overflow='hidden';
  selectProfileTab('posts');
  window.CluffHub?.profile(profile.id);
  await loadProfilePosts(profile.id);
}

async function loadProfilePosts(profileId) {
  const {data,error}=await supabase.from('profile_posts').select('id,profile_id,photo_url,caption,created_at').eq('profile_id',profileId).order('created_at',{ascending:false});
  if(error){console.error(error);toast(language==='th'?'โหลดโพสต์ไม่สำเร็จ':'Could not load posts');return;}
  profilePostsCache=data||[];
  const postIds=profilePostsCache.map(post=>post.id);
  postReactionsCache=[];postCommentsCache=[];postCommenterProfiles={};
  if(postIds.length){
    const [reactionResult,commentResult]=await Promise.all([
      supabase.from('profile_post_reactions').select('post_id,user_id,reaction').in('post_id',postIds),
      supabase.from('profile_post_comments').select('id,post_id,user_id,body,created_at').in('post_id',postIds).order('created_at',{ascending:true})
    ]);
    if(reactionResult.error)console.error(reactionResult.error); else postReactionsCache=reactionResult.data||[];
    if(commentResult.error)console.error(commentResult.error); else postCommentsCache=commentResult.data||[];
    const userIds=[...new Set(postCommentsCache.map(comment=>comment.user_id))];
    if(userIds.length){
      const {data:members,error:memberError}=await supabase.from('member_directory').select('id,display_name,photo_url').in('id',userIds);
      if(memberError)console.error(memberError); else postCommenterProfiles=Object.fromEntries((members||[]).map(member=>[member.id,member]));
    }
  }
  renderProfilePosts();
}

function renderProfilePosts(){
  const feed=$('#profilePostFeed'),grid=$('#profilePostGrid'),posts=profilePostsCache;
  $('#profilePostCount').textContent=String(posts.length);
  feed.innerHTML=posts.map(post=>{
    const date=post.created_at?new Date(post.created_at).toLocaleDateString(language==='th'?'th-TH':'en-US',{day:'numeric',month:'short',year:'numeric'}):'';
    const reactions=postReactionsCache.filter(item=>item.post_id===post.id), comments=postCommentsCache.filter(item=>item.post_id===post.id);
    const ownReaction=reactions.find(item=>item.user_id===currentUser?.id)?.reaction||'like';
    const emoji={like:'👍',love:'❤️',laugh:'😆',wow:'😮',sad:'😢',angry:'😡'};
    const counts={};for(const item of reactions)counts[item.reaction]=(counts[item.reaction]||0)+1;
    const summary=Object.keys(counts).map(key=>emoji[key]+' '+counts[key]).join('　');
    const commentHtml=comments.map(comment=>{const member=postCommenterProfiles[comment.user_id]||{};const ownComment=!!currentUser&&comment.user_id===currentUser.id;const commenterName=member.display_name||(ownComment?currentUser.profile?.display_name:'')||(language==='th'?'สมาชิก':'Member');return '<div class="post-comment"><div class="post-comment-bubble"><strong>'+safeText(commenterName)+'</strong><span>'+safeText(comment.body)+'</span></div>'+(ownComment?'<button class="delete-comment" type="button" data-action="delete-comment" data-comment-id="'+safeText(comment.id)+'" aria-label="'+safeText(t('deleteComment'))+'">×</button>':'')+'</div>';}).join('');
    const owner=!!currentUser&&currentUser.id===post.profile_id;
    return '<article class="social-post" data-post-id="'+safeText(post.id)+'"><header class="social-post-head"><img src="'+safeText($('#memberAvatar').src)+'" alt=""><div><strong>'+safeText($('#memberProfileName').textContent)+'</strong><small>'+safeText(date)+'</small></div>'+(owner?'<div class="post-owner-actions"><button class="post-owner-btn" type="button" data-action="edit-post">✎ '+safeText(t('editPost'))+'</button><button class="post-owner-btn danger" type="button" data-action="delete-post">'+safeText(t('deletePost'))+'</button></div>':'')+'</header>'+(post.caption?'<p class="social-post-copy">'+safeText(post.caption)+'</p>':'')+(post.photo_url?'<img class="social-post-photo" src="'+safeText(post.photo_url)+'" alt="'+safeText(post.caption||'CLUFF photo')+'" loading="lazy">':'')+'<form class="post-edit-form" data-post-id="'+safeText(post.id)+'" hidden><textarea maxlength="2000">'+safeText(post.caption||'')+'</textarea><input class="photo-picker" id="editPostPhoto-'+safeText(post.id)+'" type="file" accept="image/jpeg,image/png,image/webp"><label class="photo-pick" for="editPostPhoto-'+safeText(post.id)+'">'+safeText(t('editPhoto'))+'</label><div class="post-edit-buttons"><button class="post-owner-btn" type="button" data-action="cancel-edit">'+safeText(t('cancelEdit'))+'</button><button class="join" type="submit">'+safeText(t('savePost'))+'</button></div></form><div class="social-post-actions"><div class="reaction-control"><select data-reaction-choice aria-label="'+safeText(t('reaction'))+'"><option value="like">👍</option><option value="love">❤️</option><option value="laugh">😆</option><option value="wow">😮</option><option value="sad">😢</option><option value="angry">😡</option></select><button class="social-action-btn" type="button" data-action="react" aria-pressed="'+String(reactions.some(item=>item.user_id===currentUser?.id))+'">'+emoji[ownReaction]+' '+safeText(t('like'))+'</button></div><button class="social-action-btn" type="button" data-action="focus-comment">💬 '+safeText(t('comments'))+' '+comments.length+'</button><span class="reaction-summary">'+safeText(summary)+'</span></div><section class="post-comments"><div class="post-comment-list">'+(commentHtml||'<div class="post-empty-comments">'+safeText(t('noComments'))+'</div>')+'</div><form class="comment-form" data-post-id="'+safeText(post.id)+'"><input maxlength="1000" aria-label="'+safeText(t('comments'))+'" placeholder="'+safeText(t('commentPlaceholder'))+'" required><button type="submit">'+safeText(t('sendComment'))+'</button></form></section></article>';
  }).join('');
  feed.querySelectorAll('.social-post').forEach(article=>{const own=postReactionsCache.find(item=>item.post_id===article.dataset.postId&&item.user_id===currentUser?.id);article.querySelector('[data-reaction-choice]').value=own?.reaction||'like';});
  grid.innerHTML=posts.filter(post=>post.photo_url).map(post=>'<figure class="profile-post"><img src="'+safeText(post.photo_url)+'" alt="'+safeText(post.caption||'CLUFF photo')+'" loading="lazy">'+(post.caption?'<figcaption>'+safeText(post.caption)+'</figcaption>':'')+'</figure>').join('');
  $('#profilePostEmpty').hidden=posts.length>0;
}

function selectProfileTab(tab){
  $('#profileTabPosts').classList.toggle('active',tab==='posts');$('#profileTabPhotos').classList.toggle('active',tab==='photos');
  $('#profileTabPosts').setAttribute('aria-selected',String(tab==='posts'));$('#profileTabPhotos').setAttribute('aria-selected',String(tab==='photos'));
  $('#profilePostFeed').hidden=tab!=='posts';$('#profilePostGrid').hidden=tab!=='photos';
}

function closeMemberProfile(){ $('#memberProfileModal').dataset.ownerControls='false'; $('#memberProfileModal').classList.remove('show'); $('#memberProfileModal').setAttribute('aria-hidden','true'); document.body.style.overflow=''; activeMemberProfileId=null; }

function promotionRank(profile) {
  if (!(Date.parse(profile.boost_until)>Date.now())) return 0;
  return ({elite:4,premium:3,plus:2,boost:1})[profile.promotion_tier] || 1;
}
function profileBadges(profile) {
  const boost = promotionRank(profile)>0;
  const tier = ['elite','premium','plus','boost'].includes(profile.promotion_tier) ? profile.promotion_tier : 'boost';
  const promoted = language === 'th' ? 'โปรโมต' : 'Promoted';
  const verified = profile.is_verified === true;
  if (!boost && !verified) return '';
  const flame = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22c4 0 7-3 7-7 0-3-2-5-5-8 0 3-1 4-2 5-2-3-3-6-2-10-5 4-7 9-7 13 0 4 4 7 9 7Z"/></svg>';
  const check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 3 2 4 1 1 4 2 3-2 3-1 4-4 1-3 2-3-2-4-1-1-4-2-3 2-3 1-4 4-1Z"/><path d="m8 12 3 3 5-6"/></svg>';
  return '<span class="cluff-profile-badges">' + (boost ? '<span class="promo-paid-label">'+promoted+' · '+tier.toUpperCase()+'</span><span class="cluff-badge boost" data-tier="'+tier+'" title="'+tier.toUpperCase()+'">'+flame+'</span>' : '') + (verified ? '<span class="cluff-badge verified" title="Verified" aria-label="Verified">'+check+'</span>' : '') + '</span>';
}

function render() {
  const query = $('#q').value.toLowerCase().trim();
  const area = $('#area').value;
  const list = people.filter((profile) =>
    (selected === 'ทั้งหมด' || (profile.interests || []).includes(selected)) &&
    window.CluffLocations.matches(profile.area,area) &&
    (!query || [profile.display_name, window.CluffLocations.searchText(profile.area), ...(profile.interests || [])].join(' ').toLowerCase().includes(query))
  );

  const day=new Date().toISOString().slice(0,10);
  const rotation=id=>{let h=2166136261;for(const c of day+'|'+id)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
  list.sort((a,b) => promotionRank(b)-promotionRank(a)||rotation(a.id)-rotation(b.id));
  $('#grid').innerHTML = list.map((profile,index) => {
    const rank=promotionRank(profile);
    const heading=(index===0||promotionRank(list[index-1])!==rank)?'<h3 class="hub-rank-heading">'+['FREE','BOOST','PLUS','PREMIUM','ELITE'][rank]+'</h3>':'';
    const photo = profile.photo_url || defaultAvatar;
    const cover = profile.cover_url || photo;
    const profileLabel = language==='th'?'เปิดโปรไฟล์ของ ':'Open profile for ';
    const bio = profile.bio || '';
    const line = profile.line_id ? 'https://line.me/ti/p/~' + encodeURIComponent(profile.line_id) : '';
    return heading+'<article class="card" data-profile-id="' + safeText(profile.id) + '" tabindex="0" role="button" aria-label="' + safeText(profileLabel + profile.display_name) + '"><div class="photo" style="background-image:url(&quot;' + safeText(cover) + '&quot;)"><span class="status"><i></i>'+(language==='th'?'สมาชิก':'Member')+'</span>'+profileBadges(profile)+'<img class="photo-avatar" src="' + safeText(photo) + '" alt=""></div>' +
      '<div class="cardbody"><div class="name">' + safeText(profile.display_name) + '<span style="margin-left:auto;color:#c4c7d2;font-size:12px">' + (profile.age ? safeText(profile.age) + (language==='th'?' ปี':'') : '') + '</span></div>' +
      '<div class="meta">⌖ ' + safeText(window.CluffLocations.label(profile.area,language) || (language==='th'?'ไม่ระบุพื้นที่':'Area not set')) + '</div>' + (bio ? '<div class="bio-snippet">' + safeText(bio) + '</div>' : '') + '<div class="tags">' + (profile.interests || []).slice(0, 3).map((tag) => '<span class="tag">' + safeText(tag) + '</span>').join('') + '</div>' +
      '<div class="contact-actions"><a class="contact-link ' + (!line ? 'off' : '') + '" ' + (line ? 'href="' + line + '" target="_blank" rel="noopener noreferrer"' : 'aria-disabled="true"') + '>LINE ID</a></div></div></article>';
  }).join('');
  const memberStat = $('#memberStat');
  if (memberStat) memberStat.textContent = String(people.length);
  $('#empty').style.display = list.length ? 'none' : 'block';
  $('#count').textContent = language==='th' ? 'พบ '+list.length+' โปรไฟล์' : list.length+' profiles found';
}

async function loadPeople() {
  const data=[];
  let error=null;
  const pageSize=500;
  for(let offset=0;;offset+=pageSize){
    let result=await supabase.from('member_directory').select('id,display_name,age,area,photo_url,interests,line_id,cover_url,bio,boost_until,is_verified,promotion_tier').order('display_name').order('id').range(offset,offset+pageSize-1);
    if(result.error && /promotion_tier/.test(result.error.message || '') && ['42703','PGRST204'].includes(result.error.code)) {
      result=await supabase.from('member_directory').select('id,display_name,age,area,photo_url,interests,line_id,cover_url,bio,boost_until,is_verified').order('display_name').order('id').range(offset,offset+pageSize-1);
    }
    if(result.error && /boost_until|is_verified/.test(result.error.message || '') && ['42703','PGRST204'].includes(result.error.code)) {
      result=await supabase.from('member_directory').select('id,display_name,age,area,photo_url,interests,line_id,cover_url,bio').order('display_name').order('id').range(offset,offset+pageSize-1);
    }
    if(result.error){error=result.error;break;}
    const page=result.data||[];
    data.push(...page);
    if(page.length<pageSize)break;
  }
  if (error) {
    window.CluffLocations.setProfiles(null);
    console.error(error);
    $('#count').textContent = 'โหลดโปรไฟล์ไม่สำเร็จ';
    toast('เชื่อมต่อข้อมูลสมาชิกไม่สำเร็จ');
    return;
  }
  people = data || [];
  window.CluffLocations.setProfiles(people);
  render();
}

async function loadMyProfile() {
  if (!currentUser) return;
  const [profileResult, contactsResult] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', currentUser.id).maybeSingle(),
    supabase.from('profile_contacts').select('profile_id,line_id,share_contacts').eq('profile_id', currentUser.id).maybeSingle()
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
  window.CluffHub?.updateVisibility();
  if (!currentUser || currentUser.id !== activeMemberProfileId) $('#memberProfileModal').dataset.ownerControls='false';
  updatePhotoRemovalSettings();
  if (currentUser) await loadMyProfile();
  updateAccount();
  await loadPeople();
  communityFeed?.sync();
  window.CluffHub?.sync();
}

function validateImage(file) {
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error(language==='th'?'กรุณาเลือกรูป JPG, PNG หรือ WebP':'Choose a JPG, PNG, or WebP image');
  if(file.size>50*1024*1024) throw new Error(language==='th'?'รูปต้องมีขนาดไม่เกิน 50 MB':'Images must be 50 MB or smaller');
}
async function uploadMemberImage(file,prefix) {
  validateImage(file);
  const extension=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg';
  const path=currentUser.id+'/'+prefix+'-'+crypto.randomUUID()+'.'+extension;
  const {error}=await supabase.storage.from(PHOTO_BUCKET).upload(path,file,{cacheControl:'3600',contentType:file.type,upsert:false});
  if(error) throw error;
  return supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
}

async function removeFeedUpload(url) {
  if(!url||!currentUser)return;
  try {
    const u=new URL(url),base=new URL(SUPABASE_URL),prefix='/storage/v1/object/public/'+PHOTO_BUCKET+'/';
    if(u.origin!==base.origin||!u.pathname.startsWith(prefix))return;
    const path=decodeURIComponent(u.pathname.slice(prefix.length));
    if(!path.startsWith(currentUser.id+'/post-')||path.includes('..')||path.split('/').length!==2)return;
    const {error}=await supabase.storage.from(PHOTO_BUCKET).remove([path]);
    if(error)console.warn('Post image cleanup:',error);
  } catch(error){console.warn('Post image cleanup:',error);}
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

  const contactValues = {
    line_id: $('#lineId').value.trim() || null,
    share_contacts: $('#showContact').checked
  };
  const ownerId = currentUser.id;
  // Update only LINE settings; an old private contact value is not erased.
  const { data: updatedContact, error: contactError } = await supabase.from('profile_contacts').update(contactValues).eq('profile_id',ownerId).select('profile_id').maybeSingle();
  if(contactError) throw contactError;
  if(!updatedContact){
    const {error: insertContactError}=await supabase.from('profile_contacts').insert({profile_id:ownerId,...contactValues});
    if(insertContactError) throw insertContactError;
  }
  await loadMyProfile();
  await loadPeople();
  communityFeed?.sync();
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
$('#editCoverFromPage').onclick = () => { if(currentUser?.id===activeMemberProfileId) memberCoverPicker.click(); };
document.addEventListener('click',event=>{const button=event.target.closest('button');if(!button||!currentUser||currentUser.id!==activeMemberProfileId)return;if(button.id==='editAvatarFromPage')memberAvatarPicker.click();});
$('#editOwnProfileFromPage').onclick=()=>{if(!currentUser||currentUser.id!==activeMemberProfileId)return;closeMemberProfile();openModal('edit');};
$('#removePhotoInSettings').onclick=()=>void removeMemberPhoto('photo_url');
$('#removeCoverInSettings').onclick=()=>void removeMemberPhoto('cover_url');
async function saveMemberPhoto(file,field){
  if(!currentUser||currentUser.id!==activeMemberProfileId)return;
  try{
    const url=await uploadMemberImage(file,field==='cover_url'?'cover':'avatar');
    const {error}=await supabase.from('profiles').update({[field]:url}).eq('id',currentUser.id);
    if(error)throw error;
    currentUser.profile={...(currentUser.profile||{}),[field]:url};
    if(field==='photo_url')$('#memberAvatar').src=url;else $('#memberCover').style.backgroundImage='url("'+url.replace(/["\\]/g,'')+'")';
    await loadPeople();
    await showMemberProfile(activeMemberProfileId);
    toast(language==='th'?'รูปโปรไฟล์อัปเดตแล้ว':'Profile photo updated');
  }catch(error){console.error(error);toast(error.message||(language==='th'?'เปลี่ยนรูปไม่สำเร็จ':'Could not update photo'));}
}
memberCoverPicker.addEventListener('change',()=>{const file=memberCoverPicker.files?.[0];memberCoverPicker.value='';if(file)void saveMemberPhoto(file,'cover_url');});
memberAvatarPicker.addEventListener('change',()=>{const file=memberAvatarPicker.files?.[0];memberAvatarPicker.value='';if(file)void saveMemberPhoto(file,'photo_url');});
async function removeMemberPhoto(field){
  if(!['photo_url','cover_url'].includes(field)||!currentUser||form.dataset.mode!=='edit'||!modal.classList.contains('show'))return;
  const ownerId=currentUser.id;
  const oldUrl=currentUser.profile?.[field];
  if(!oldUrl||!window.confirm(t('confirmRemovePhoto')))return;
  if(currentUser?.id!==ownerId||form.dataset.mode!=='edit'||!modal.classList.contains('show'))return;
  const removeButtons=[$('#removePhotoInSettings'),$('#removeCoverInSettings')];
  const submit=$('#submitProfile');
  if(submit.disabled||removeButtons.some(button=>button.disabled))return;
  removeButtons.forEach(button=>button.disabled=true);submit.disabled=true;
  try {
    const {error}=await supabase.from('profiles').update({[field]:null}).eq('id',ownerId);
    if(error)throw error;
    if(currentUser?.id!==ownerId)return;
    const otherField=field==='photo_url'?'cover_url':'photo_url';
    currentUser.profile={...(currentUser.profile||{}),[field]:null};
    if(field==='photo_url'){$('#photoFile').value='';setPhotoPreview('');}
    else{$('#coverFile').value='';setCoverPreview('');}
    updatePhotoRemovalSettings();
    if(oldUrl!==currentUser.profile?.[otherField]){
      try {
        const storedPath=new URL(oldUrl).pathname.split('/public/'+PHOTO_BUCKET+'/')[1];
        const decoded=storedPath?decodeURIComponent(storedPath):'';
        if(decoded.startsWith(ownerId+'/')){
          const {error:storageError}=await supabase.storage.from(PHOTO_BUCKET).remove([decoded]);
          if(storageError)console.warn('Could not remove old profile image file',storageError);
        }
      }catch(error){console.warn('Could not remove old profile image file',error);}
    }
    await loadPeople();
    toast(t('photoRemoved'));
  }catch(error){console.error(error);toast(error.message||'Could not remove photo');}
  finally{removeButtons.forEach(button=>button.disabled=false);submit.disabled=false;updatePhotoRemovalSettings();}
}
$('#myProfileBtn').onclick = () => openModal('edit');
$('#logoutBtn').onclick = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) toast('ออกจากระบบไม่สำเร็จ');
  $('#accountMenu').classList.remove('show');
};
['closeModal', 'cancelModal'].forEach((id) => $('#' + id).onclick = () => {if(!authBusy)closeModal();});
modal.onclick = (event) => { if (event.target === modal && !authBusy) closeModal(); };
document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !authBusy) { closeModal(); closeMemberProfile(); } });
$('#grid').addEventListener('click', event => { if(event.target.closest('a')) return; const card=event.target.closest('[data-profile-id]'); if(card) void showMemberProfile(card.dataset.profileId); });
$('#grid').addEventListener('keydown', event => { if(event.key==='Enter'||event.key===' '){if(event.target.closest('a'))return;const card=event.target.closest('[data-profile-id]');if(card){event.preventDefault();void showMemberProfile(card.dataset.profileId);}} });

async function requestAuthCode(purpose,email) {
  if(remainingCooldown(purpose,email)>0)throw {code:'over_email_send_rate_limit'};
  const {error}=purpose==='signup'
    ? await supabase.auth.resend({type:'signup',email,options:{emailRedirectTo:AUTH_REDIRECT}})
    : await supabase.auth.resetPasswordForEmail(email,{redirectTo:AUTH_REDIRECT});
  if(error && !['user_not_found','email_not_found','email_already_confirmed'].includes(error.code))throw error;
  startCooldown(purpose,email);
}
const codeRequested=()=>authText('หากอีเมลนี้ใช้ดำเนินการได้ ระบบจะส่งอีเมลยืนยัน กรุณาตรวจกล่องจดหมายและอีเมลขยะ','If this address is eligible, a verification email will be sent. Check your inbox and spam.');
$('#authResend').onclick=async()=>{
  const mode=form.dataset.mode;
  if(authBusy||!otpMode(mode)||remainingCooldown(purposeFor(mode),authTargetEmail)>0)return;
  authBusy=true;syncAuthControls();resetAuthStatus();
  try{await requestAuthCode(purposeFor(mode),authTargetEmail);showAuthStatus(codeRequested(),'success');}
  catch(error){showAuthStatus(authErrorMessage(error),'error');}
  finally{authBusy=false;syncAuthControls();}
};
setInterval(()=>{if(modal.classList.contains('show')&&otpMode(form.dataset.mode||''))syncAuthControls();},1000);

form.onsubmit = async (event) => {
  event.preventDefault();
  if (authBusy) return;
  const mode = form.dataset.mode;
  const isAuth = mode !== 'edit';
  const generation = authFormGeneration;
  const isCurrent = () => generation === authFormGeneration && modal.classList.contains('show');
  const email = $('#email').value.trim().toLowerCase();
  const password = $('#password').value;
  let slowTimer;
  authBusy = true;
  syncAuthControls();
  if (isAuth) {
    resetAuthStatus();
    showAuthStatus(authText('กำลังเชื่อมต่อระบบสมาชิก…','Connecting to the membership service…'));
    slowTimer = setTimeout(() => {
      if (isCurrent()) showAuthStatus(authText('ระบบตอบกลับช้า กรุณารอผลก่อนส่งคำขอใหม่','The service is taking longer than usual. Please wait for the result.'));
    }, 10000);
  }
  try {
    if (mode === 'join') {
      if(remainingCooldown('signup',email)>0)throw {code:'over_email_send_rate_limit'};
      const { data, error } = await supabase.auth.signUp({
        email,password,
        options: { data: { display_name: $('#displayName').value.trim() || email.split('@')[0] }, emailRedirectTo: AUTH_REDIRECT }
      });
      if (error) throw error;
      if (!data.session) {
        startCooldown('signup',email);
        if (isCurrent()) { openModal('signup-otp',{email});showAuthStatus(codeRequested(),'success'); }
        return;
      }
      // Confirmation is required by the server. Never permit an unconfirmed session.
      if (!data.user?.email_confirmed_at) {
        await supabase.auth.signOut({scope:'local'});
        throw {code:'email_not_confirmed'};
      }
      await refreshSession(data.user);
      if (isCurrent()) { closeModal(); openModal('edit'); }
      toast(authText('สร้างบัญชีแล้ว ตั้งค่าโปรไฟล์ของคุณได้เลย','Account created. Set up your profile.'));
    } else if (mode === 'login') {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      await refreshSession(data.user);
      if (isCurrent()) {
        closeModal();
        if (currentUser && !currentUser.profile?.is_public) openModal('edit');
      }
      toast(authText('เข้าสู่ระบบแล้ว','Signed in.'));
    } else if(requestMode(mode)) {
      const purpose=purposeFor(mode);
      await requestAuthCode(purpose,email);
      if(isCurrent()){openModal(purpose+'-otp',{email});showAuthStatus(codeRequested(),'success');}
    } else if(otpMode(mode)) {
      const token=$('#authOtp').value;
      if(!/^[0-9]{6}$/.test(token))throw {code:'invalid_otp'};
      const target=authTargetEmail;
      const client=mode==='signup-otp'?supabase:makeRecoveryClient();
      const {data,error}=await client.auth.verifyOtp({email:target,token,type:mode==='signup-otp'?'email':'recovery'});
      if(error)throw error;
      if(!data?.session||!data?.user?.id)throw {code:'invalid_otp'};
      if(mode==='signup-otp'){
        await refreshSession(data.user);
        if(isCurrent()){closeModal();if(currentUser&&!currentUser.profile?.is_public)openModal('edit');}
        toast(authText('ยืนยันอีเมลสำเร็จ','Email verified.'));
      }else{
        if(!isCurrent()){await client.auth.signOut({scope:'local'});return;}
        recoveryContext={client,userId:data.user.id,email:target};
        openModal('recovery-reset',{email:target});
        showAuthStatus(authText('ยืนยันรหัสแล้ว ตั้งรหัสผ่านใหม่ได้เลย','Code verified. Set your new password.'),'success');
      }
    }else if(mode==='recovery-reset'){
      if(!recoveryContext)throw {code:'otp_expired'};
      if(password.length<8)throw {code:'weak_password'};
      if(password!==$('#authConfirm').value){showAuthStatus(authText('รหัสผ่านทั้งสองช่องไม่ตรงกัน','Passwords do not match.'),'error');return;}
      const context=recoveryContext;
      const {data,error}=await context.client.auth.getUser();
      if(error||data?.user?.id!==context.userId)throw {code:'otp_expired'};
      const result=await context.client.auth.updateUser({password});
      if(result.error)throw result.error;
      recoveryContext=null;
      await context.client.auth.signOut({scope:'local'}).catch(()=>{});
      if(isCurrent()){openModal('login',{email:context.email});showAuthStatus(authText('เปลี่ยนรหัสผ่านสำเร็จ เข้าสู่ระบบด้วยรหัสผ่านใหม่ได้เลย','Password changed. Sign in with your new password.'),'success');}
    } else if(mode==='edit') {
      await saveProfile();
      if (isCurrent()) closeModal();
      toast(authText('บันทึกโปรไฟล์แล้ว','Profile saved.'));
    }
  } catch (error) {
    if (isAuth) {
      console.warn('CLUFF authentication:', error?.code || error?.name || 'request_failed', error?.status || '');
      const message = authErrorMessage(error);
      if (isCurrent()) showAuthStatus(message,'error');
      else toast(message);
    } else {
      console.error(error);
      toast(error.message || 'บันทึกไม่สำเร็จ กรุณาลองอีกครั้ง');
    }
  } finally {
    clearTimeout(slowTimer);
    authBusy = false;
    syncAuthControls();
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
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 50 * 1024 * 1024) {
    $('#photoFile').value = '';
    setPhotoPreview(currentUser?.profile?.photo_url || '');
    toast(file.size > 50 * 1024 * 1024 ? 'รูปต้องมีขนาดไม่เกิน 50 MB' : 'กรุณาเลือกรูป JPG, PNG หรือ WebP');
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
    $('#photoPostForm').reset();$('#photoPostPreview').classList.remove('show');$('#photoPostPreview').src='';await loadProfilePosts(currentUser.id);communityFeed?.refresh();toast(language==='th'?'โพสต์รูปลงโปรไฟล์แล้ว':'Photo added to your profile');
  } catch(error) {console.error(error);toast(error.message||(language==='th'?'โพสต์รูปไม่สำเร็จ':'Could not post photo'));}
  finally {button.disabled=false;}
});
$('#photoPostFile').addEventListener('change',()=>{
  const file=$('#photoPostFile').files?.[0],preview=$('#photoPostPreview');
  if(postPhotoPreviewUrl)URL.revokeObjectURL(postPhotoPreviewUrl);postPhotoPreviewUrl=null;
  if(!file){preview.classList.remove('show');preview.src='';return;}
  try{validateImage(file);}catch(error){$('#photoPostFile').value='';preview.classList.remove('show');preview.src='';toast(error.message);return;}
  postPhotoPreviewUrl=URL.createObjectURL(file);preview.src=postPhotoPreviewUrl;preview.classList.add('show');
});
$('#profilePostFeed').addEventListener('click',async event=>{
  const button=event.target.closest('[data-action]');if(!button)return;
  const article=button.closest('.social-post'),postId=article?.dataset.postId;if(!postId)return;
  const action=button.dataset.action;
  if(action==='react'){
    if(!currentUser){toast(t('loginToReact'));openModal('login');return;}
    const reaction=article.querySelector('[data-reaction-choice]').value;
    const existing=postReactionsCache.find(row=>row.post_id===postId&&row.user_id===currentUser.id);
    const result=existing?.reaction===reaction
      ?await supabase.from('profile_post_reactions').delete().eq('post_id',postId).eq('user_id',currentUser.id)
      :await supabase.from('profile_post_reactions').upsert({post_id:postId,user_id:currentUser.id,reaction,updated_at:new Date().toISOString()},{onConflict:'post_id,user_id'});
    if(result.error){console.error(result.error);toast(result.error.message);return;}await loadProfilePosts(activeMemberProfileId);communityFeed?.refresh();return;
  }
  if(action==='edit-post'){if(!currentUser||currentUser.id!==profilePostsCache.find(post=>post.id===postId)?.profile_id)return;const form=article.querySelector('.post-edit-form');form.hidden=false;form.querySelector('textarea').focus();return;}
  if(action==='cancel-edit'){article.querySelector('.post-edit-form').hidden=true;return;}
  if(action==='delete-post'){
    if(!currentUser||currentUser.id!==profilePostsCache.find(post=>post.id===postId)?.profile_id)return;
    if(!window.confirm(t('confirmDeletePost')))return;
    const {error}=await supabase.from('profile_posts').delete().eq('id',postId).eq('profile_id',currentUser.id);if(error){toast(error.message);return;}await loadProfilePosts(activeMemberProfileId);communityFeed?.refresh();toast(t('postDeleted'));return;
  }
  if(action==='delete-comment'){
    const commentId=button.dataset.commentId;if(!currentUser||!commentId)return;if(!window.confirm(t('confirmDeleteComment')))return;
    const {error}=await supabase.from('profile_post_comments').delete().eq('id',commentId).eq('user_id',currentUser.id);if(error){toast(error.message);return;}await loadProfilePosts(activeMemberProfileId);communityFeed?.refresh();return;
  }
  if(action==='focus-comment'){article.querySelector('.comment-form input')?.focus();}
});
$('#profilePostFeed').addEventListener('submit',async event=>{
  const editForm=event.target.closest('.post-edit-form'),commentForm=event.target.closest('.comment-form');
  if(!editForm&&!commentForm)return;event.preventDefault();
  if(!currentUser){toast(t('loginToComment'));openModal('login');return;}
  if(editForm){const postId=editForm.dataset.postId,post=profilePostsCache.find(item=>item.id===postId);if(!post||post.profile_id!==currentUser.id)return;const caption=editForm.querySelector('textarea').value.trim(),photoFile=editForm.querySelector('input[type=file]').files?.[0];let photoUrl=post.photo_url;if(photoFile)photoUrl=await uploadMemberImage(photoFile,'post');if(!caption&&!photoUrl){toast(language==='th'?'เขียนข้อความก่อนบันทึก':'Write a message before saving');return;}const {error}=await supabase.from('profile_posts').update({caption,photo_url:photoUrl,updated_at:new Date().toISOString()}).eq('id',postId).eq('profile_id',currentUser.id);if(error){toast(error.message);return;}await loadProfilePosts(activeMemberProfileId);communityFeed?.refresh();toast(t('postUpdated'));return;}
  const postId=commentForm.dataset.postId,body=commentForm.querySelector('input').value.trim();if(!body)return;
  const {error}=await supabase.from('profile_post_comments').insert({post_id:postId,user_id:currentUser.id,body});if(error){toast(error.message);return;}await loadProfilePosts(activeMemberProfileId);communityFeed?.refresh();toast(t('commentAdded'));
});
$('#q').addEventListener('input', render);
$('#area').addEventListener('change', render);
$('#searchBtn').onclick = render;
communityFeed=window.CluffFeed?.mount({
  supabase,getUser:()=>currentUser,getLanguage:()=>language,
  login:()=>openModal('login'),editProfile:()=>openModal('edit'),
  viewProfile:showMemberProfile,notify:toast,upload:uploadMemberImage,validate:validateImage,
  removeUpload:removeFeedUpload,onPostChange:profileId=>{if(activeMemberProfileId===profileId)void loadProfilePosts(profileId);}
});
window.CluffHub?.connect({supabase,getUser:()=>currentUser,login:()=>openModal('login'),editProfile:()=>openModal('edit'),viewProfile:showMemberProfile,refreshFeed:()=>communityFeed?.refresh(),refresh:async()=>{if(currentUser)await loadMyProfile();await loadPeople();}});
// Re-render the directory when a visible promotion expires without a reload.
let promotionState='';
setInterval(()=>{const next=people.map(p=>p.id+':'+promotionRank(p)).join('|');if(next!==promotionState){promotionState=next;render();const openProfile=people.find(p=>p.id===activeMemberProfileId);if(openProfile)$('#memberProfileBadges').innerHTML=profileBadges(openProfile);}},30000);
applyLanguage();
supabase.auth.onAuthStateChange((event, session) => {
  setTimeout(() => {
    if(event==='PASSWORD_RECOVERY' && session?.user?.id){
      // Legacy recovery links are still supported until the OTP template is active.
      recoveryContext={client:supabase,userId:session.user.id,email:session.user.email||''};
      openModal('recovery-reset',{email:recoveryContext.email});
    }
    void refreshSession(session?.user||null);
  },0);
});
const { data: { session } } = await supabase.auth.getSession();
await refreshSession(session?.user || null);
