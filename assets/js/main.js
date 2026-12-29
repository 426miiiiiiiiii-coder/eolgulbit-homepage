/* 얼굴빛에스테틱 홈페이지 v2 — 한 화면씩 넘어가는 쇼룸형 6페이지 (의존성 없음) */
(function () {
  'use strict';

  var PAGES = ['home', 'brand', 'program', 'process', 'faq', 'location'];
  var ALIASES = { event: 'home', top: 'home', membership: 'program', footer: 'location' };

  var pages = PAGES.map(function (id) { return document.getElementById(id); });
  var header = document.getElementById('siteHeader');
  var menuToggle = document.getElementById('menuToggle');
  var mobileMenu = document.getElementById('mobileMenu');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.main-nav a[data-nav]'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.pager-dots a'));
  var curEl = document.getElementById('pgCur');
  var totEl = document.getElementById('pgTot');
  var prevBtn = document.getElementById('pgPrev');
  var nextBtn = document.getElementById('pgNext');
  var skipLink = document.querySelector('.skip-link');
  var deck = document.getElementById('main');

  var current = -1;
  var menuOpen = false;

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  if (totEl) totEl.textContent = pad2(PAGES.length);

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

  /* ---------- 페이지 전환 ---------- */
  function setActive(idx) {
    if (idx < 0 || idx >= PAGES.length) return;
    var prev = current;
    if (prev === idx) return;

    if (prev >= 0) {
      var prevSc = scrollerOf(prev);
      if (prevSc) prevSc.scrollTop = 0;
    }
    current = idx;

    pages.forEach(function (p, i) {
      if (!p) return;
      var on = i === idx;
      p.classList.toggle('is-active', on);
      p.classList.toggle('is-before', i < idx);
      p.classList.toggle('is-after', i > idx);
      if (on) {
        p.removeAttribute('aria-hidden');
        p.removeAttribute('inert');
      } else {
        p.setAttribute('aria-hidden', 'true');
        p.setAttribute('inert', '');
      }
    });

    var id = PAGES[idx];
    var dark = id === 'process';
    document.body.setAttribute('data-page', id);
    document.body.classList.toggle('on-dark', dark);
    if (header) header.classList.toggle('is-dark', dark);

    navLinks.forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('data-nav') === id);
    });
    dots.forEach(function (a) {
      var on = a.getAttribute('data-goto') === id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (curEl) curEl.textContent = pad2(idx + 1);
    if (prevBtn) prevBtn.disabled = idx === 0;
    if (nextBtn) nextBtn.disabled = idx === PAGES.length - 1;

    refreshFit(pages[idx]);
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
    if (idx < 0) { idx = 0; }
    if (idx !== current) setActive(idx);
    if (isMembership && typeof setTab === 'function') setTab('membership');
  }

  window.addEventListener('hashchange', handleHash);

  if (prevBtn) prevBtn.addEventListener('click', function () { go(current - 1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { go(current + 1); });

  /* ---------- 스크롤 여유 표시 (페이지 안쪽 미세 스크롤 힌트) ---------- */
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

  /* ---------- 키보드 ↑ ↓ ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target;
    var tag = t && t.tagName ? t.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || (t && t.isContentEditable)) return;
    if (menuOpen) {
      if (e.key === 'Escape') { setMenu(false); if (menuToggle) menuToggle.focus(); }
      return;
    }
    switch (e.key) {
      case 'ArrowDown': case 'PageDown': case 'ArrowRight':
        e.preventDefault(); go(current + 1); break;
      case 'ArrowUp': case 'PageUp': case 'ArrowLeft':
        e.preventDefault(); go(current - 1); break;
      case 'Home':
        e.preventDefault(); go(0); break;
      case 'End':
        e.preventDefault(); go(PAGES.length - 1); break;
      default: break;
    }
  });

  /* ---------- 휠 / 트랙패드 ---------- */
  var wheelAcc = 0, wheelLast = 0, wheelLockUntil = 0;
  window.addEventListener('wheel', function (e) {
    if (e.ctrlKey || menuOpen) return;
    var dy = e.deltaY;
    if (!dy) return;
    var now = Date.now();
    if (now < wheelLockUntil) { wheelLast = now; return; }
    if (wheelLockUntil) {
      if (now - wheelLast < 200) { wheelLast = now; wheelAcc = 0; return; }
      wheelLockUntil = 0;
    }
    var sc = scrollerOf(current);
    if (sc && sc.scrollHeight > sc.clientHeight + 2) {
      if (dy > 0 && sc.scrollTop + sc.clientHeight < sc.scrollHeight - 2) { wheelAcc = 0; return; }
      if (dy < 0 && sc.scrollTop > 2) { wheelAcc = 0; return; }
    }
    if (now - wheelLast > 250) wheelAcc = 0;
    wheelLast = now;
    wheelAcc += dy;
    if (Math.abs(wheelAcc) >= 55) {
      var dir = wheelAcc > 0 ? 1 : -1;
      wheelAcc = 0;
      wheelLockUntil = now + 950;
      go(current + dir);
    }
  }, { passive: true });

  /* ---------- 모바일 스와이프 (세로) ---------- */
  var tStartX = 0, tStartY = 0, tStartT = 0, tTracking = false, tScrollable = false, tScrollTop0 = 0, tSc = null;
  if (deck) {
    deck.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { tTracking = false; return; }
      var t = e.touches[0];
      tStartX = t.clientX; tStartY = t.clientY; tStartT = Date.now(); tTracking = true;
      tSc = scrollerOf(current);
      tScrollTop0 = tSc ? tSc.scrollTop : 0;
      tScrollable = !!(tSc && tSc.scrollHeight > tSc.clientHeight + 2);
    }, { passive: true });
    deck.addEventListener('touchend', function (e) {
      if (!tTracking) return;
      tTracking = false;
      var t = e.changedTouches && e.changedTouches[0];
      if (!t) return;
      if (Date.now() - tStartT > 900) return;
      var dx = t.clientX - tStartX;
      var dy = t.clientY - tStartY;
      if (Math.abs(dy) < 46) return;
      if (Math.abs(dy) < Math.abs(dx) * 1.3) return;
      if (tScrollable && tSc) {
        if (dy < 0 && tScrollTop0 + tSc.clientHeight < tSc.scrollHeight - 3) return;
        if (dy > 0 && tScrollTop0 > 3) return;
      }
      if (dy < 0) go(current + 1); else go(current - 1);
    }, { passive: true });
  }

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

  /* ---------- PROGRAM 탭 ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.prog-tab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.prog-panel'));

  function setTab(name) {
    if (!tabs.length) return;
    tabs.forEach(function (b) {
      var on = b.getAttribute('data-tab') === name;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
    panels.forEach(function (p) {
      var on = p.getAttribute('data-panel') === name;
      p.hidden = !on;
      p.classList.toggle('is-active', on);
    });
    refreshFit(pages[current]);
  }
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { setTab(b.getAttribute('data-tab')); });
    b.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
      e.preventDefault();
      e.stopPropagation();
      var ni = i;
      if (k === 'ArrowRight') ni = (i + 1) % tabs.length;
      if (k === 'ArrowLeft') ni = (i - 1 + tabs.length) % tabs.length;
      if (k === 'Home') ni = 0;
      if (k === 'End') ni = tabs.length - 1;
      tabs[ni].focus();
      setTab(tabs[ni].getAttribute('data-tab'));
    });
  });

  /* ---------- 모바일 카드 선택 칩 (FACE/BODY 3종 중 1장씩) ---------- */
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

  /* ---------- FAQ 아코디언 (하나씩 열림) ---------- */
  var accBtns = Array.prototype.slice.call(document.querySelectorAll('.acc-btn'));
  accBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      accBtns.forEach(function (b) {
        if (b === btn) return;
        if (b.getAttribute('aria-expanded') === 'true') {
          b.setAttribute('aria-expanded', 'false');
          var p = document.getElementById(b.getAttribute('aria-controls'));
          if (p) p.hidden = true;
        }
      });
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (panel) panel.hidden = open;
      refreshFit(pages[current]);
    });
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
    if (raw === 'membership') setTab('membership');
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
