/* 얼굴빛에스테틱 홈페이지 v17 — 메뉴 클릭 즉시 전환형 8페이지 (v17: #process FAQ 아코디언 · #faq 해시 이동)
   · 해시 라우터 (#home #brand #face #body #process #reviews #homecare #contact)
   · 회원권 모달 · D-1 무보정 전후 비교 갤러리(카테고리 탭·페이저·확대 모달 ‹ › ← →) · 원장 프로필 모달 · 홈케어 릴스 모달(#reelModal)
   · 모바일 메뉴 · 카드 선택 칩 · 의존성 없음 · 휠/터치 스와이프/키보드 페이지 넘김 코드 0줄 */
(function () {
  'use strict';

  var PAGES = ['home', 'brand', 'face', 'body', 'process', 'reviews', 'homecare', 'contact'];
  var ALIASES = {
    event: 'home', top: 'home',
    program: 'face', membership: 'face',
    faq: 'process', reels: 'homecare', reel: 'homecare',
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
    if (reelOpen) closeReel();
    if (isMembership) openMem();
    else if (memOpen) closeMem();
    if (isProfile) openProfile();
    else if (profOpen) closeProfile();
    if (raw === 'faq') scrollToFaq();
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

  /* ---------- v17: FAQ(#faq) 해시로 들어오면 FAQ 블록까지 부드럽게 스크롤 ---------- */
  function scrollToFaq() {
    var idx = pageIndexFromHash();
    if (idx < 0) return;
    function run() {
      var fq = document.getElementById('faq');
      var sc = scrollerOf(idx);
      if (!fq || !sc) return;
      var top = fq.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop;
      var hh = header ? header.getBoundingClientRect().height : 0;
      sc.scrollTo({ top: Math.max(0, top - hh - 14), behavior: 'smooth' });
    }
    run();
    /* 웹폰트 적용 뒤 레이아웃이 커지므로 한 번 더 보정 */
    window.setTimeout(run, 350);
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(function () { run(); });
    }
    refreshFit(pages[idx]);
  }

  /* ---------- v17: FAQ 아코디언 열림/닫힘 시 페이지 넘침 힌트 갱신 ---------- */
  Array.prototype.slice.call(document.querySelectorAll('#faq details')).forEach(function (d) {
    d.addEventListener('toggle', function () { refreshFit(pages[current]); });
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

  /* ---------- v8: 무보정 전후 비교 D-1 갤러리 (카테고리 탭 · 4/3/2장 페이저) ---------- */
  var baGallery = document.getElementById('baGallery');
  var baCards = Array.prototype.slice.call(document.querySelectorAll('#baGallery .ba-card'));
  var baTabs = Array.prototype.slice.call(document.querySelectorAll('#baGallery .ba-tab'));
  var baPrev = document.querySelector('#baGallery .ba-prev');
  var baNext = document.querySelector('#baGallery .ba-next');
  var baCount = document.getElementById('baCount');
  var baFilter = 'all';
  var baPage = 0;
  var baList = baCards.slice();

  function baPerView() {
    if (window.matchMedia('(max-width: 760px)').matches) return 2;
    if (window.matchMedia('(max-width: 1180px)').matches) return 3;
    return 4;
  }
  function baPad(n) { return (n < 10 ? '0' : '') + n; }
  function baApplyFilter() {
    baList = baCards.filter(function (c) {
      return baFilter === 'all' || c.getAttribute('data-ba-cat') === baFilter;
    });
    var per = baPerView();
    var pagesN = Math.max(1, Math.ceil(baList.length / per));
    if (baPage > pagesN - 1) baPage = pagesN - 1;
    if (baPage < 0) baPage = 0;
    baCards.forEach(function (c) { c.hidden = true; });
    var from = baPage * per;
    baList.slice(from, from + per).forEach(function (c) { c.hidden = false; });
    if (baCount) baCount.textContent = baPad(baPage + 1) + ' / ' + baPad(pagesN);
    if (baPrev) baPrev.disabled = baPage <= 0;
    if (baNext) baNext.disabled = baPage >= pagesN - 1;
  }
  function setBaFilter(f) {
    baFilter = f;
    baPage = 0;
    baTabs.forEach(function (t) {
      var on = t.getAttribute('data-ba-filter') === f;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    baApplyFilter();
    refreshFit(pages[current]);
  }
  baTabs.forEach(function (t) {
    t.addEventListener('click', function () { setBaFilter(t.getAttribute('data-ba-filter')); });
  });
  if (baPrev) baPrev.addEventListener('click', function () { baPage -= 1; baApplyFilter(); });
  if (baNext) baNext.addEventListener('click', function () { baPage += 1; baApplyFilter(); });
  if (baGallery) baApplyFilter();

  /* ---------- 무보정 전후 비교 모달 (#baModal · ‹ › · ← → 로 넘기기) ---------- */
  var baModal = document.getElementById('baModal');
  var baOpeners = Array.prototype.slice.call(document.querySelectorAll('[data-ba-open]'));
  var baClosers = Array.prototype.slice.call(document.querySelectorAll('[data-ba-close]'));
  var baSteppers = Array.prototype.slice.call(document.querySelectorAll('[data-ba-step]'));
  var baOpen = false;
  var baReturnFocus = null;
  var baIdx = 0;

  function showBa(i) {
    if (!baList.length) return;
    baIdx = (i + baList.length) % baList.length;
    var btn = baList[baIdx];
    var img = document.getElementById('baModalImg');
    var title = document.getElementById('baModalTitle');
    var meta = document.getElementById('baModalMeta');
    var cat = document.getElementById('baModalCat');
    var cnt = document.getElementById('baModalCount');
    if (img) {
      img.src = btn.getAttribute('data-ba-img') || img.getAttribute('src');
      img.alt = btn.getAttribute('data-ba-alt') || img.getAttribute('alt');
    }
    if (title) title.textContent = btn.getAttribute('data-ba-title') || '';
    if (meta) meta.textContent = btn.getAttribute('data-ba-meta') || '';
    if (cat) cat.textContent = btn.getAttribute('data-ba-cat-label') || '';
    if (cnt) cnt.textContent = baPad(baIdx + 1) + ' / ' + baPad(baList.length);
  }
  function openBa(btn) {
    if (!baModal || baOpen) return;
    baOpen = true;
    baReturnFocus = btn;
    baModal.hidden = false;
    document.body.classList.add('modal-open');
    showBa(baList.indexOf(btn));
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
  function stepBa(d) { if (baOpen) showBa(baIdx + d); }
  baOpeners.forEach(function (b) {
    b.addEventListener('click', function () { openBa(b); });
  });
  baClosers.forEach(function (b) {
    b.addEventListener('click', function () { closeBa(); });
  });
  baSteppers.forEach(function (b) {
    b.addEventListener('click', function () { stepBa(parseInt(b.getAttribute('data-ba-step'), 10) || 0); });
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

  /* ---------- v14: 홈케어 릴스 모달 (#reelModal · 열 때 재생 시도 · 닫을 때 pause + 0초) ---------- */
  var reelModal = document.getElementById('reelModal');
  var reelVideo = document.getElementById('reelVideo');
  var reelOpeners = Array.prototype.slice.call(document.querySelectorAll('[data-reel-open]'));
  var reelClosers = Array.prototype.slice.call(document.querySelectorAll('[data-reel-close]'));
  var reelOpen = false;
  var reelReturnFocus = null;

  function openReel() {
    if (!reelModal || reelOpen) return;
    reelOpen = true;
    reelModal.hidden = false;
    document.body.classList.add('modal-open');
    var btn = reelModal.querySelector('.reel-modal-close');
    if (btn) btn.focus({ preventScroll: true });
    if (reelVideo) {
      try { reelVideo.currentTime = 0; } catch (err) { /* noop */ }
      var pr = reelVideo.play();
      if (pr && typeof pr.catch === 'function') { pr.catch(function () { /* 정책상 막히면 컨트롤로 재생 */ }); }
    }
  }
  function closeReel() {
    if (!reelModal || !reelOpen) return;
    reelOpen = false;
    reelModal.hidden = true;
    document.body.classList.remove('modal-open');
    if (reelVideo) {
      try { reelVideo.pause(); } catch (err) { /* noop */ }
      try { reelVideo.currentTime = 0; } catch (err) { /* noop */ }
    }
    var back = reelReturnFocus && document.body.contains(reelReturnFocus) ? reelReturnFocus : null;
    reelReturnFocus = null;
    if (back) back.focus({ preventScroll: true });
  }
  reelOpeners.forEach(function (b) {
    b.addEventListener('click', function () {
      reelReturnFocus = b;
      openReel();
    });
  });
  reelClosers.forEach(function (b) {
    b.addEventListener('click', function () { closeReel(); });
  });

  /* ---------- 키보드: 페이지 넘김 없음 (Esc 닫기 · 전후 비교 모달에서만 ← → 넘기기) ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (reelOpen) { closeReel(); return; }
      if (profOpen) { closeProfile(); return; }
      if (baOpen) { closeBa(); return; }
      if (memOpen) { closeMem(); return; }
      if (menuOpen) {
        setMenu(false);
        if (menuToggle) menuToggle.focus();
      }
      return;
    }
    if (!baOpen) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); stepBa(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); stepBa(1); }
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
    if (raw === 'faq') scrollToFaq();
    pages.forEach(refreshFit);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  window.addEventListener('load', function () { pages.forEach(refreshFit); });
  window.addEventListener('resize', function () { pages.forEach(refreshFit); if (baGallery) baApplyFilter(); });
  if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
    document.fonts.ready.then(function () { pages.forEach(refreshFit); });
  }
})();
