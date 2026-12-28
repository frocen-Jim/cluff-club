// Navigation uses the existing member directory and profile actions.
(() => {
  'use strict';
  const nav = document.querySelector('.nav-row');
  if (!nav) return;
  const $ = (selector) => document.querySelector(selector);
  const menus = [...nav.querySelectorAll('details')];
  const labels = {
    th: { services: 'บริการ', feed: 'ฟีด', interests: 'ความสนใจ', locations: 'สถานที่', find: 'ค้นหาสมาชิก', profile: 'จัดการโปรไฟล์', ownPosts: 'โพสต์ของฉัน', memberPosts: 'ดูโพสต์ผ่านโปรไฟล์สมาชิก', all: 'ทั้งหมด', music: 'เพลง', cafe: 'คาเฟ่', travel: 'เดินทาง', fitness: 'ออกกำลังกาย', art: 'ศิลปะ', games: 'เกม' },
    en: { services: 'Services', feed: 'Feed', interests: 'Interests', locations: 'Locations', find: 'Find members', profile: 'Manage profile', ownPosts: 'My posts', memberPosts: 'Explore members’ posts', all: 'All interests', music: 'Music', cafe: 'Cafés', travel: 'Travel', fitness: 'Fitness', art: 'Art', games: 'Games' }
  };

  // Preserve stored area values when the existing language switch changes labels.
  for (const select of [$('#area'), $('#profileArea')]) {
    if (select) [...select.options].forEach(option => {
      if (!option.hasAttribute('value')) option.value = option.textContent.trim();
    });
  }

  function language() { return $('#languageSelect')?.value === 'en' ? 'en' : 'th'; }
  function signedIn() { return $('#memberTools')?.classList.contains('visible'); }
  function closeMenus(except) { menus.forEach(menu => { if (menu !== except) menu.open = false; }); }
  function active(item) {
    nav.querySelectorAll('.navactive').forEach(el => el.classList.remove('navactive'));
    item?.classList.add('navactive');
  }
  function jump(id) { if($('#cluffHomePage')?.hidden){location.hash=id;return;}document.getElementById(id)?.scrollIntoView({behavior:'smooth', block:'start'}); }
  function updateLabels() {
    const copy = labels[language()];
    nav.setAttribute('aria-label', language() === 'en' ? 'Main navigation' : 'เมนูหลัก');
    nav.querySelectorAll('[data-nav-label]').forEach(el => { el.textContent = copy[el.dataset.navLabel]; });
    updateSelections();
  }
  function updateSelections() {
    const chips = [...document.querySelectorAll('#chips .chip')];
    nav.querySelectorAll('[data-interest-index]').forEach(el => el.setAttribute('aria-pressed', String(Boolean(chips[Number(el.dataset.interestIndex)]?.classList.contains('active')))));
  }
  function showMyProfile(posts) {
    if (!signedIn()) { $('#loginBtn')?.click(); return; }
    if (posts) { $('#myPublicProfileBtn')?.click(); return; }
    $('#myProfileBtn')?.click();
  }

  nav.addEventListener('click', event => {
    if(event.target.closest('.cluff-location-panel')) return;
    const anchor = event.target.closest('a');
    if (anchor) { active(anchor); closeMenus(); return; }
    const button = event.target.closest('button');
    if (!button) return;
    const menu = button.closest('details');
    if (button.hasAttribute('data-interest-index')) {
      document.querySelectorAll('#chips .chip')[Number(button.dataset.interestIndex)]?.click();
      active(menu);
      jump('profiles');
    } else {
      switch (button.dataset.navAction) {
        case 'find': jump('directorySearch'); break;
        case 'memberPosts': jump('profiles'); break;
        case 'profile': showMyProfile(false); break;
        case 'ownPosts': showMyProfile(true); break;
      }
      active(menu);
    }
    closeMenus();
    if (!['profile', 'ownPosts'].includes(button.dataset.navAction)) menu?.querySelector('summary')?.focus({preventScroll:true});
    updateSelections();
  });
  menus.forEach(menu => menu.addEventListener('toggle', () => { if (menu.open) closeMenus(menu); }));
  document.addEventListener('pointerdown', event => { if (!nav.contains(event.target)) closeMenus(); });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const menu = menus.find(el => el.open);
    if (menu) { closeMenus(); menu.querySelector('summary')?.focus(); }
  });
  $('#languageSelect')?.addEventListener('change', updateLabels);
  new MutationObserver(updateLabels).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  $('#area')?.addEventListener('change', updateSelections);
  $('#chips')?.addEventListener('click', () => queueMicrotask(updateSelections));
  updateLabels();
})();
