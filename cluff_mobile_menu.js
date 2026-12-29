/* Responsive CLUFF menu: move the original controls, never duplicate them. */
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const toggle = $('#cluffMobileMenuToggle');
  const nav = $('.cluff-navigation .nav-row');
  const account = $('.top .account');
  const join = $('#joinBtn');
  const header = $('.top');
  if (!toggle || !nav || !account || !join || !header || typeof HTMLDialogElement === 'undefined' || !('showModal' in HTMLDialogElement.prototype)) return;

  const mobile = matchMedia('(max-width:900px)');
  const desktopNav = nav.parentElement;
  const dialog = document.createElement('dialog');
  dialog.id = 'cluffMobileMenu';
  dialog.className = 'cluff-mobile-menu';
  dialog.setAttribute('aria-labelledby', 'cluffMobileMenuTitle');
  dialog.innerHTML = '<div class="cluff-mobile-panel"><div class="cluff-mobile-head"><div><div class="brand" aria-hidden="true">cluff<b>.</b></div><h2 id="cluffMobileMenuTitle">เมนู</h2></div><button type="button" class="cluff-mobile-close" aria-label="ปิดเมนู" autofocus>×</button></div><div class="cluff-mobile-scroll"><div class="cluff-mobile-account"></div><div class="cluff-mobile-nav-slot"></div></div></div>';
  document.body.append(dialog);
  const accountSlot = dialog.querySelector('.cluff-mobile-account');
  const navSlot = dialog.querySelector('.cluff-mobile-nav-slot');
  const closeButton = dialog.querySelector('.cluff-mobile-close');
  let mounted = false;

  function translate() {
    const english = $('#languageSelect')?.value === 'en';
    toggle.setAttribute('aria-label', english ? 'Open menu' : 'เปิดเมนู');
    closeButton.setAttribute('aria-label', english ? 'Close menu' : 'ปิดเมนู');
    $('#cluffMobileMenuTitle').textContent = english ? 'Menu' : 'เมนู';
  }
  function collapse() {
    nav.querySelectorAll('details[open]').forEach(menu => { menu.open = false; });
    $('#accountMenu')?.classList.remove('show');
  }
  function close() {
    if (!dialog.open) return;
    dialog.close();
    toggle.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('cluff-mobile-menu-open');
    if (mobile.matches) toggle.focus({preventScroll:true});
  }
  function sync() {
    if (mobile.matches === mounted) return;
    close();
    collapse();
    mounted = mobile.matches;
    if (mounted) {
      accountSlot.append(account, join);
      navSlot.append(nav);
    } else {
      desktopNav.append(nav);
      header.insertBefore(account, toggle);
      header.insertBefore(join, toggle);
    }
    document.documentElement.classList.toggle('cluff-mobile-menu-ready', mounted);
  }
  function open() {
    if (!mounted || dialog.open) return;
    const ambient = $('#ambientControl');
    if (ambient) ambient.open = false;
    collapse();
    globalThis.CluffHub?.refreshCreatorAccess?.();
    dialog.showModal();
    toggle.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('cluff-mobile-menu-open');
    dialog.querySelector('.cluff-mobile-scroll').scrollTop = 0;
    closeButton.focus({preventScroll:true});
  }
  toggle.addEventListener('click', open);
  closeButton.addEventListener('click', close);
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('click', event => { if (event.target === dialog) close(); });

  // Close before existing handlers run so their dialogs/routes are not covered.
  // Capture handles location selections even when location code stops bubbling.
  dialog.addEventListener('click', event => {
    const item = event.target.closest('a, button');
    if (!item || item === closeButton) return;
    if (item.id === 'loginBtn' && item.classList.contains('profile-open')) return;
    if (item.matches('a,[data-hub-open],[data-creator-open],[data-nav-action],[data-interest-index],[data-location-value],[data-location-reset],#joinBtn,#loginBtn,#editProfileBtn,#logoutBtn')) close();
  }, true);
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    toggle.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('cluff-mobile-menu-open');
    collapse();
  });
  mobile.addEventListener('change', sync);
  $('#languageSelect')?.addEventListener('change', translate);
  new MutationObserver(translate).observe(document.documentElement, {attributes:true,attributeFilter:['lang']});
  translate();
  sync();
})();
