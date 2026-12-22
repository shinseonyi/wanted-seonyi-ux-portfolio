/* 하위 페이지의 좁은 화면 햄버거 메뉴 (모양은 assets/css/lnb-sub.css) */
(function () {
  var bar = document.getElementById('lnb'), left = bar && bar.querySelector('.lnb-left'), nav = bar && bar.querySelector('.lnb-nav');
  if (!left || !nav) return;
  var toggle = document.createElement('button'), menu = document.createElement('div'), close = document.createElement('button');
  toggle.type = close.type = 'button'; toggle.className = 'sm-toggle'; toggle.innerHTML = '<span></span><span></span>';
  toggle.setAttribute('aria-controls', 'subMenu'); menu.className = 'sm-menu'; menu.id = 'subMenu'; close.className = 'sm-close';
  var links = [].slice.call(nav.querySelectorAll('a')), copies = links.map(function (a) {var c = a.cloneNode(true); menu.appendChild(c); return c;});
  menu.appendChild(close); left.insertBefore(toggle, left.firstChild); bar.appendChild(menu);
  function set(open) {
    var en = /^[A-Za-z]/.test(links[0].textContent.trim());
    copies.forEach(function (c, i) {c.textContent = links[i].textContent;});
    close.textContent = en ? 'Close' : '닫기';
    bar.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', en ? (open ? 'Close menu' : 'Open menu') : (open ? '메뉴 닫기' : '메뉴 열기'));
  }
  toggle.addEventListener('click', function () {set(!bar.classList.contains('menu-open'));});
  close.addEventListener('click', function () {set(false); toggle.focus();});
  menu.addEventListener('click', function (e) {if (e.target.closest('a')) set(false);});
  document.addEventListener('pointerdown', function (e) {if (bar.classList.contains('menu-open') && !bar.contains(e.target)) set(false);});
  document.addEventListener('keydown', function (e) {if (e.key === 'Escape' && bar.classList.contains('menu-open')) {set(false); toggle.focus();}});
  function scrolled() {bar.classList.toggle('sm-scrolled', window.scrollY > 10);}
  window.addEventListener('scroll', scrolled, {passive: true}); scrolled(); set(false);
})();
