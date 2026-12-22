/* 케이스 페이지: 스크롤할 때 블록이 순서대로 나타난다. JS가 없거나 '동작 줄이기'면 그대로 보인다. */
(function () {
  if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // 묶음 요소는 통째로가 아니라 안의 항목을 하나씩 보여 준다
  var GROUP = '.inner, .grid, .sm3, .sm4, .prow, .shots, .learn, .cols2, .cols2-l, .cols2-r, .sheet-pair, .flow, #process';
  var items = [];
  function collect(el) {
    [].forEach.call(el.children, function (c) {
      if (c.hidden || /^(SCRIPT|STYLE)$/.test(c.tagName)) return;
      if (c.matches(GROUP)) collect(c); else items.push(c);
    });
  }
  [].forEach.call(document.querySelectorAll('section.hero, section.video, section.block'), collect);

  var io = new IntersectionObserver(function (entries) {
    entries.filter(function (e) { return e.isIntersecting; }).forEach(function (e, i) {
      var el = e.target;
      io.unobserve(el);
      el.style.opacity = '';
      el.animate(
        [{opacity: 0, translate: '0 32px'}, {opacity: 1, translate: '0 0'}],
        {duration: 700, delay: Math.min(i * 120, 600), easing: 'cubic-bezier(.2, .7, .2, 1)', fill: 'backwards'}
      );
    });
  }, {rootMargin: '0px 0px -8% 0px'});

  items.forEach(function (el) { el.style.opacity = '0'; io.observe(el); });
  window.addEventListener('beforeprint', function () {
    items.forEach(function (el) { el.style.opacity = ''; io.unobserve(el); });
  });
})();
