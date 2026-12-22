/* 마우스 커서를 따라다니는 작은 점 — 모든 화면 페이지 공용 (2026-12-18)
   - 마우스가 있는 기기(hover:hover, pointer:fine)에서만 동작. 터치·"동작 줄이기"·인쇄에서는 숨김.
   - 기본 커서는 그대로 두고 점만 늦게 따라온다. a/button/[data-href]/[role=button] 위에서는 커져 연해진다.
   - 색은 각 페이지의 --point(없으면 #31afee). 스타일·요소를 스스로 만들므로 페이지에는 <script src="assets/js/cursor-dot.js" defer>만 넣는다.
   - <dialog>(모달)는 최상위 레이어라 점이 가려지므로, 점을 popover로 띄워 모달이 열릴 때마다 맨 위로 다시 올린다. */
(function () {
  'use strict';
  if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var style = document.createElement('style');
  style.textContent =
    '.cursor-dot{position:fixed;inset:auto;top:0;left:0;width:12px;height:12px;margin:-6px 0 0 -6px;padding:0;border:0;overflow:visible;' +
    'border-radius:50%;background:var(--point,#31afee);pointer-events:none;opacity:0;z-index:2147483000;will-change:transform;' +
    'transition:opacity .25s ease,width .2s ease,height .2s ease,margin .2s ease}' +
    '.cursor-dot.show{opacity:.9}' +
    '.cursor-dot.big{width:36px;height:36px;margin:-18px 0 0 -18px;opacity:.22}' +
    '@media print{.cursor-dot{display:none!important}}';
  document.head.appendChild(style);

  var dot = document.createElement('div');
  dot.className = 'cursor-dot';
  dot.setAttribute('aria-hidden', 'true');
  var canPopover = typeof dot.showPopover === 'function';
  if (canPopover) dot.setAttribute('popover', 'manual');
  document.body.appendChild(dot);

  function toTop() {
    if (!canPopover) return;
    try { if (dot.matches(':popover-open')) dot.hidePopover(); dot.showPopover(); } catch (e) { }
  }
  toTop();
  if (canPopover && window.MutationObserver) {
    new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].target.nodeName === 'DIALOG' && list[i].target.hasAttribute('open')) { toTop(); break; }
      }
    }).observe(document.documentElement, {attributes: true, attributeFilter: ['open'], subtree: true});
  }

  var cx = -100, cy = -100, tx = -100, ty = -100, raf = 0;
  function loop() {
    cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
    dot.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
    raf = (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) ? requestAnimationFrame(loop) : 0;
  }
  window.addEventListener('mousemove', function (e) {
    tx = e.clientX; ty = e.clientY;
    if (!dot.classList.contains('show')) { cx = tx; cy = ty; dot.classList.add('show'); }
    if (!raf) raf = requestAnimationFrame(loop);
    var t = e.target;
    dot.classList.toggle('big', !!(t && t.closest && t.closest('a, button, summary, label, [data-href], [role="button"], [role="link"], [role="switch"]')));
  }, {passive: true});
  document.addEventListener('mouseleave', function () { dot.classList.remove('show'); });
  document.addEventListener('mouseenter', function () { dot.classList.add('show'); });
})();

/* 상단 버튼·이름에 마우스를 올리면 설명(툴팁)이 뜨도록. 버튼 상태·언어가 바뀌면 글도 따라 바뀜 */
(function () {
  function init() {
    var theme = document.getElementById('themeToggle'), lang = document.getElementById('langToggle');
    function paint() {
      var en = !!lang && lang.getAttribute('aria-label') === '한국어 모드';
      var set = function (el, t) {if (el && el.title !== t) el.title = t;};
      if (theme) {var dark = /라이트/.test(theme.getAttribute('aria-label')); set(theme, en ? (dark ? 'Switch to light mode' : 'Switch to dark mode') : (dark ? '밝기 모드로 변경' : '다크 모드로 변경'));}   /* 설명은 누르면 바뀌는 모드 */
      set(lang, en ? '한국어로 보기' : '영문 모드로 변경');
      var water = document.getElementById('waterToggle');
      if (water) {var on = water.getAttribute('aria-pressed') === 'true'; set(water, en ? (on ? 'Pause background ripple' : 'Play background ripple') : water.getAttribute('aria-label'));}
      [].forEach.call(document.querySelectorAll('header .brand, header .back'), function (a) {
        if (/Seonyi/.test(a.textContent)) set(a, en ? 'Back to home' : 'Home으로 돌아가기');
      });
    }
    paint();
    new MutationObserver(paint).observe(document.body, {subtree: true, attributes: true, attributeFilter: ['aria-label', 'aria-pressed']});
  }
  if (document.readyState === 'complete') init(); else window.addEventListener('load', init);
})();
