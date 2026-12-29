/* 얼굴빛에스테틱 홈페이지 v7 — 메뉴 클릭 즉시 전환형 7페이지
   · 해시 라우터 (#home #brand #face #body #process #reviews #contact)
   · 회원권 모달 · 무보정 전후 비교 모달 · 원장 프로필 모달 · 모바일 메뉴 · 카드 선택 칩
   · 의존성 없음 · 휠/터치 스와이프/키보드 페이지 넘김 코드 0줄 */
(function () {
  'use strict';

  var PAGES = ['home', 'brand', 'face', 'body', 'process', 'reviews', 'contact'];
  var ALIASES = {
    event: 'home', top: 'home',
    program: 'face', membership: 'face',
    faq: 'reviews',
    location: 'contact', footer: 'contact',
    profile: 'brand'
  };

  var pages = PAGES.map(function (id) { return document.getElementById(id); });
  var header = document.getElementById('siteHeader');
  var menuToggle = document.getElementById('menuToggle');
  var mobileMenu = document.getElementById('mobileMenu');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('[data-nav]'));
  var skipLink = document.querySelector('.skip-link');
  var memModal = document.getElementById('memModal');
  var memOpeners = Array.prototype.slice.call(document.querySelectorAll('[data-mem-open]'));
  var memClosers = Array.prototype.slice.call(document.querySelectorAll('[data-mem-close]'));

  var current = -1;
  var menuOpen = false;
  var memOpen = false;
  var memReturnFocus = null;

  /* ---------- hash → page index ---------- */
  function rawHash() {
    return (window.location.hash || '').replace(/^#\/?/, '').split('?')[0].toLowerCase();
  }
  function pageIndexFromHash() {
    var h = rawHash();
    if (ALIASES[h]) h = ALIASES[h];
    return PAGES.indexOf(h);
  }
  function scrollerOf(idx) {
    var p = pages[idx];
    return p ? p.querySelector('.page-scroll') : null;
  }

  /* ---------- 페이지 즉시 전환 (위치 이동 0px · opacity 0.12s 미세 페이드) ---------- */
  function setActive(idx) {
    if (idx < 0 || idx >= PAGES.length) return;
    var prev = current;
    if (prev === idx) return;

    current = idx;

    pages.forEach(function (p, i) {
      if (!p) return;
      var on = i === idx;
      p.classList.toggle('is-active', on);
      if (on) {
        p.removeAttribute('aria-hidden');
        p.removeAttribute('inert');
        var sc = scrollerOf(i);
        if (sc) sc.scrollTop = 0;
      } else {
        p.setAttribute('aria-hidden', 'true');
        p.setAttribute('inert', '');
      }
    });

    var id = PAGES[idx];
    document.body.setAttribute('data-page', id);

    navLinks.forEach(function (a) {
      var on = a.getAttribute('data-nav') === id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });

    refreshFit(pages[idx]);
    window.setTimeout(function () { if (current === idx) refreshFit(pages[idx]); }, 160);
  }

  function go(idx) {
    if (idx < 0 || idx >= PAGES.length || idx === current) return;
    var target = '#' + PAGES[idx];
    if (window.location.hash === target) {
      handleHash();
    } else {
      window.location.hash = target;
    }
  }

  function handleHash() {
    var raw = rawHash();
    var idx = pageIndexFromHash();
    var isMembership = raw === 'membership';
    var isProfile = raw === 'profile';
    if (idx < 0) { idx = 0; }
    var canonical = '#' + PAGES[idx];
    if (window.location.hash !== canonical) {
      try { window.history.replaceState(null, '', canonical); }
      catch (err) { /* noop */ }
    }
    if (idx !== current) setActive(idx);
    if (baOpen) closeBa();
    if (isMembership) openMem();
    else if (memOpen) closeMem();
    if (isProfile) openProfile();
    else if (profOpen) closeProfile();
  }

  window.addEventListener('hashchange', handleHash);

  /* ---------- 내용이 화면보다 긴 경우에만 내부 스크롤(스크롤바 숨김) · 평소엔 넘침 0 ---------- */
  function refreshFit(page) {
    if (!page) return;
    var sc = page.querySelector('.page-scroll');
    if (!sc) return;
    var more = sc.scrollHeight > sc.clientHeight + 2;
    page.classList.toggle('has-more', more);
    page.classList.toggle('at-end', more && (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2));
  }
  pages.forEach(function (p) {
    if (!p) return;
    var sc = p.querySelector('.page-scroll');
    if (sc) sc.addEventListener('scroll', function () { refreshFit(p); }, { passive: true });
  });

  /* ---------- 회원권 모달 ---------- */
  function openMem() {
    if (!memModal || memOpen) return;
    memOpen = true;
    memModal.hidden = false;
    document.body.classList.add('modal-open');
    var btn = memModal.querySelector('.mem-modal-close');
    if (btn) btn.focus({ preventScroll: true });
  }
  function closeMem() {
    if (!memModal || !memOpen) return;
    memOpen = false;
    memModal.hidden = true;
    document.body.classList.remove('modal-open');
    var back = memReturnFocus && document.body.contains(memReturnFocus) ? memReturnFocus : null;
    memReturnFocus = null;
    if (back) back.focus({ preventScroll: true });
  }
  memOpeners.forEach(function (b) {
    b.addEventListener('click', function () {
      memReturnFocus = b;
      openMem();
    });
  });
  memClosers.forEach(function (b) {
    b.addEventListener('click', function () { closeMem(); });
  });

  /* ---------- 무보정 전후 비교 모달 ---------- */
  var baModal = document.getElementById('baModal');
  var baOpeners = Array.prototype.slice.call(document.querySelectorAll('[data-ba-open]'));
  var baClosers = Array.prototype.slice.call(document.querySelectorAll('[data-ba-close]'));
  var baOpen = false;
  var baReturnFocus = null;

  function openBa(btn) {
    if (!baModal || baOpen) return;
    var img = document.getElementById('baModalImg');
    var title = document.getElementById('baModalTitle');
    var meta = document.getElementById('baModalMeta');
    if (img) {
      img.src = btn.getAttribute('data-ba-img') || img.getAttribute('src');
      img.alt = btn.getAttribute('data-ba-alt') || img.getAttribute('alt');
    }
    if (title) title.textContent = btn.getAttribute('data-ba-title') || '';
    if (meta) meta.textContent = btn.getAttribute('data-ba-meta') || '';
    baOpen = true;
    baReturnFocus = btn;
    baModal.hidden = false;
    document.body.classList.add('modal-open');
    var cbtn = baModal.querySelector('.ba-modal-close');
    if (cbtn) cbtn.focus({ preventScroll: true });
  }
  function closeBa() {
    if (!baModal || !baOpen) return;
    baOpen = false;
    baModal.hidden = true;
    document.body.classList.remove('modal-open');
    var back = baReturnFocus && document.body.contains(baReturnFocus) ? baReturnFocus : null;
    baReturnFocus = null;
    if (back) back.focus({ preventScroll: true });
  }
  baOpeners.forEach(function (b) {
    b.addEventListener('click', function () { openBa(b); });
  });
  baClosers.forEach(function (b) {
    b.addEventListener('click', function () { closeBa(); });
  });

  /* ---------- 원장 프로필 모달 (#profileModal) ---------- */
  var profileModal = document.getElementById('profileModal');
  var profileOpeners = Array.prototype.slice.call(document.querySelectorAll('[data-profile-open]'));
  var profileClosers = Array.prototype.slice.call(document.querySelectorAll('[data-profile-close]'));
  var profOpen = false;
  var profReturnFocus = null;

  function openProfile() {
    if (!profileModal || profOpen) return;
    profOpen = true;
    profileModal.hidden = false;
    document.body.classList.add('modal-open');
    var btn = profileModal.querySelector('.profile-modal-close');
    if (btn) btn.focus({ preventScroll: true });
  }
  function closeProfile() {
    if (!profileModal || !profOpen) return;
    profOpen = false;
    profileModal.hidden = true;
    document.body.classList.remove('modal-open');
    var back = profReturnFocus && document.body.contains(profReturnFocus) ? profReturnFocus : null;
    profReturnFocus = null;
    if (back) back.focus({ preventScroll: true });
  }
  profileOpeners.forEach(function (b) {
    b.addEventListener('click', function () {
      profReturnFocus = b;
      openProfile();
    });
  });
  profileClosers.forEach(function (b) {
    b.addEventListener('click', function () { closeProfile(); });
  });

  /* ---------- 키보드: 페이지 넘김 없음 (Esc만) ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (profOpen) { closeProfile(); return; }
    if (baOpen) { closeBa(); return; }
    if (memOpen) { closeMem(); return; }
    if (menuOpen) {
      setMenu(false);
      if (menuToggle) menuToggle.focus();
    }
  });

  /* ---------- 모바일 메뉴 ---------- */
  function setMenu(open) {
    if (!menuToggle || !mobileMenu) return;
    menuOpen = open;
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    mobileMenu.hidden = !open;
    document.body.classList.toggle('menu-open', open);
  }
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () {
      setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
    });
    mobileMenu.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('a') : null;
      if (t) setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1023 && menuOpen) setMenu(false);
    });
  }

  /* ---------- 모바일 카드 선택 칩 (FACE/BODY 3종 중 1장씩) ---------- */
  var panels = Array.prototype.slice.call(document.querySelectorAll('.prog-panel'));
  panels.forEach(function (panel) {
    var sw = panel.querySelector('.prog-switch');
    var cards = Array.prototype.slice.call(panel.querySelectorAll('.cards .card'));
    if (!cards.length) return;
    function pick(i) {
      if (sw) {
        Array.prototype.slice.call(sw.querySelectorAll('button')).forEach(function (b, j) {
          b.classList.toggle('is-active', j === i);
          b.setAttribute('aria-pressed', j === i ? 'true' : 'false');
        });
      }
      cards.forEach(function (c, j) { c.classList.toggle('is-current', j === i); });
      refreshFit(pages[current]);
    }
    cards[0].classList.add('is-current');
    if (sw) {
      Array.prototype.slice.call(sw.querySelectorAll('button')).forEach(function (b, j) {
        b.addEventListener('click', function () { pick(j); });
      });
    }
  });

  /* ---------- 건너뛰기 링크 ---------- */
  if (skipLink) {
    skipLink.addEventListener('click', function (e) {
      e.preventDefault();
      var p = pages[current];
      if (!p) return;
      p.setAttribute('tabindex', '-1');
      p.focus({ preventScroll: true });
    });
  }

  /* ---------- 시작 ---------- */
  function init() {
    var raw = rawHash();
    var idx = pageIndexFromHash();
    if (idx < 0) idx = 0;
    var normalized = '#' + PAGES[idx];
    if (window.location.hash !== normalized) {
      try { window.history.replaceState(null, '', normalized); }
      catch (err) { window.location.hash = normalized; }
    }
    setActive(idx);
    if (raw === 'membership') openMem();
    if (raw === 'profile') openProfile();
    pages.forEach(refreshFit);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  window.addEventListener('load', function () { pages.forEach(refreshFit); });
  window.addEventListener('resize', function () { pages.forEach(refreshFit); });
  if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
    document.fonts.ready.then(function () { pages.forEach(refreshFit); });
  }
})();
