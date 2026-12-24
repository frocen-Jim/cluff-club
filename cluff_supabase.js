import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://xevxcfnregfwgwzxcmiv.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable__lP4PRFwpc5ko-fw9dT7OA_Tmfz7STT';
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const PHOTO_BUCKET = 'cluff-profile-photos';
let previewObjectUrl = null;

localStorage.removeItem('cluff.demo.users.v1');
localStorage.removeItem('cluff.demo.session.v1');
let selected = 'ทั้งหมด';
let currentUser = null;
let people = [];
const $ = (selector) => document.querySelector(selector);
const modal = $('#profileModal');
const form = $('#profileForm');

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

function closeModal() {
  modal.classList.remove('show');
  document.body.style.overflow = '';
}

function openModal(mode) {
  form.reset();
  setPhotoPreview('');
  form.dataset.mode = mode;
  $('#modalTitle').textContent = mode === 'login' ? 'เข้าสู่ระบบ CLUFF' : mode === 'edit' ? 'แก้ไขโปรไฟล์' : 'เข้าร่วม CLUFF';
  $('#accountEmailWrap').style.display = mode === 'edit' ? 'none' : '';
  $('#passwordWrap').style.display = mode === 'edit' ? 'none' : '';
  form.querySelectorAll('.field').forEach((field) => {
    const isAccountField = ['accountEmailWrap', 'passwordWrap'].includes(field.id);
    field.style.display = mode === 'login' || (mode === 'join' && !isAccountField) ? 'none' : '';
  });
  $('#email').required = mode !== 'edit';
  $('#password').required = mode !== 'edit';
  $('#password').autocomplete = mode === 'login' ? 'current-password' : 'new-password';
  $('#submitProfile').textContent = mode === 'login' ? 'เข้าสู่ระบบ' : mode === 'join' ? 'สร้างบัญชี' : 'บันทึกโปรไฟล์';
  $('#formNote').textContent = mode === 'login'
    ? 'เข้าสู่ระบบด้วยบัญชี CLUFF ของคุณ'
    : mode === 'join'
      ? 'สมัครบัญชีก่อน แล้วยืนยันอีเมล จากนั้นเข้าสู่ระบบเพื่อสร้างโปรไฟล์และอัปโหลดรูป'
      : 'ข้อมูลติดต่อจะเปิดเผยเมื่อคุณเปิดสวิตช์แชร์เท่านั้น';

  if (mode === 'edit' && currentUser) {
    const profile = currentUser.profile || {};
    const contacts = currentUser.contacts || {};
    $('#displayName').value = profile.display_name || '';
    $('#age').value = profile.age || '';
    $('#profileArea').value = profile.area || '';
    setPhotoPreview(profile.photo_url || '');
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
  button.textContent = currentUser ? (currentUser.profile?.display_name || currentUser.email) : 'เข้าสู่ระบบ';
  button.classList.toggle('profile-open', !!currentUser);
  $('#joinBtn').style.display = currentUser ? 'none' : '';
  $('#joinAboutBtn').style.display = currentUser ? 'none' : '';
  $('#memberTools').classList.toggle('visible', !!currentUser);
}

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
    const line = profile.line_id ? 'https://line.me/ti/p/~' + encodeURIComponent(profile.line_id) : '';
    const whatsapp = profile.whatsapp ? 'https://wa.me/' + profile.whatsapp.replace(/\D/g, '') : '';
    return '<article class="card"><div class="photo" style="background-image:url(&quot;' + safeText(photo) + '&quot;)"><span class="status"><i></i>สมาชิก</span></div>' +
      '<div class="cardbody"><div class="name">' + safeText(profile.display_name) + '<span style="margin-left:auto;color:#c4c7d2;font-size:12px">' + (profile.age ? safeText(profile.age) + ' ปี' : '') + '</span></div>' +
      '<div class="meta">⌖ ' + safeText(profile.area || 'ไม่ระบุพื้นที่') + '</div><div class="tags">' + (profile.interests || []).slice(0, 3).map((tag) => '<span class="tag">' + safeText(tag) + '</span>').join('') + '</div>' +
      '<div class="contact-actions"><a class="contact-link ' + (!line ? 'off' : '') + '" ' + (line ? 'href="' + line + '" target="_blank" rel="noopener noreferrer"' : 'aria-disabled="true"') + '>LINE</a>' +
      '<a class="contact-link ' + (!whatsapp ? 'off' : '') + '" ' + (whatsapp ? 'href="' + whatsapp + '" target="_blank" rel="noopener noreferrer"' : 'aria-disabled="true"') + '>WhatsApp</a></div></div></article>';
  }).join('');
  const memberStat = $('#memberStat');
  if (memberStat) memberStat.textContent = String(people.length);
  $('#empty').style.display = list.length ? 'none' : 'block';
  $('#count').textContent = 'แสดง ' + list.length + ' โปรไฟล์สาธารณะ';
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

async function saveProfile() {
  const age = $('#age').value ? Number($('#age').value) : null;
  let photoUrl = currentUser.profile?.photo_url || null;
  const file = $('#photoFile').files?.[0];
  if (file) {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) throw new Error('กรุณาเลือกรูป JPG, PNG หรือ WebP');
    if (file.size > 5 * 1024 * 1024) throw new Error('รูปต้องมีขนาดไม่เกิน 5 MB');
    const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    const path = `${currentUser.id}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage.from(PHOTO_BUCKET).upload(path, file, { cacheControl: '3600', contentType: file.type, upsert: false });
    if (uploadError) throw uploadError;
    photoUrl = supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
  }
  const { error } = await supabase.from('profiles').upsert({
    id: currentUser.id,
    display_name: $('#displayName').value.trim() || currentUser.email.split('@')[0],
    age,
    area: $('#profileArea').value || null,
    photo_url: photoUrl,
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
$('#myProfileBtn').onclick = () => openModal('edit');
$('#logoutBtn').onclick = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) toast('ออกจากระบบไม่สำเร็จ');
  $('#accountMenu').classList.remove('show');
};
['closeModal', 'cancelModal'].forEach((id) => $('#' + id).onclick = closeModal);
modal.onclick = (event) => { if (event.target === modal) closeModal(); };
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeModal(); });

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
$('#q').addEventListener('input', render);
$('#area').addEventListener('change', render);
$('#searchBtn').onclick = render;
supabase.auth.onAuthStateChange((_event, session) => { void refreshSession(session?.user || null); });
const { data: { session } } = await supabase.auth.getSession();
await refreshSession(session?.user || null);
