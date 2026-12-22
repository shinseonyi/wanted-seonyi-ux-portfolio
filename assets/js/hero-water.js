/* 첫 화면 배경: 마우스를 따라 번지는 물결. 물 높이를 작은 격자에서 계산하고, 경사면에 빛을 비춰 그린다. */
(function () {
  var hero = document.querySelector('.hero-1'), cv = hero && hero.querySelector('.hero-water');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d'), CELL = 6, W = 0, H = 0, cur, prev, img, t = 0, visible = true, raf = 0;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var off = false; try { off = sessionStorage.getItem('ss-water') === 'off'; } catch (e) {}
  var sysDark = window.matchMedia('(prefers-color-scheme: dark)');

  function resize() {
    var r = hero.getBoundingClientRect();
    W = Math.max(8, Math.ceil(r.width / CELL)); H = Math.max(8, Math.ceil(r.height / CELL));
    cv.width = W; cv.height = H;
    cur = new Float32Array(W * H); prev = new Float32Array(W * H); img = ctx.createImageData(W, H);
    draw();
  }
  function drop(x, y, radius, power) {
    for (var j = -radius; j <= radius; j++) for (var i = -radius; i <= radius; i++) {
      var d = Math.sqrt(i * i + j * j) / radius, px = x + i, py = y + j;
      if (d <= 1 && px > 0 && px < W - 1 && py > 0 && py < H - 1) cur[py * W + px] += power * (Math.cos(d * Math.PI) + 1) / 2;
    }
  }
  var lastInput = 0;
  function step() {
    // 마우스를 멈춘 뒤에도 천천히 잦아들고, 4초가 지나면 잔상까지 정리
    var damp = performance.now() - lastInput > 4000 ? 0.95 : 0.982;
    for (var y = 1; y < H - 1; y++) for (var x = 1, i = y * W + 1; x < W - 1; x++, i++)
      prev[i] = ((cur[i - 1] + cur[i + 1] + cur[i - W] + cur[i + W]) / 2 - prev[i]) * damp;
    var s = cur; cur = prev; prev = s;
  }
  function isDark() {
    var th = document.documentElement.getAttribute('data-theme');
    return th ? th === 'dark' : sysDark.matches;
  }
  function draw() {
    var d = img.data, dark = isDark(), k = 0.65;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var i = y * W + x, p = i * 4;
      var light = 0;   // 물결이 없는 곳은 완전히 투명
      // 마우스 물결의 경사면
      if (x > 0 && x < W - 1 && y > 0 && y < H - 1) light += ((cur[i - 1] - cur[i + 1]) + (cur[i - W] - cur[i + W])) * 1.5;
      light = Math.max(-1, Math.min(1, light));
      if (light > -0.07 && light < 0.07) light = 0;   // 잦아든 뒤의 옅은 잔상 제거
      var m = 0.5 + 0.5 * Math.sin((x + y) * CELL / 260 - t * 0.12);
      if (dark) {                 // 다크 모드: 은은한 블루 ↔ 보라 빛
        var warm = light > 0 ? m : 1 - m;
        d[p] = 122 + 46 * warm; d[p + 1] = 150 - 20 * warm; d[p + 2] = 214; d[p + 3] = Math.abs(light) * (light > 0 ? 46 : 28);
      } else if (light > 0) {     // 빛을 받는 면: 흰색
        d[p] = 255; d[p + 1] = 255; d[p + 2] = 255; d[p + 3] = light * 235 * k;
      } else if (window.innerWidth <= 900) {   // 좁은 화면: 그늘이 제목을 가려서 그리지 않음
        d[p + 3] = 0;
      } else {                    // 그늘진 면: 은빛 회청색에 하늘·연보라가 살짝
        d[p] = 160 + 26 * m; d[p + 1] = 188 - 14 * m; d[p + 2] = 226; d[p + 3] = -light * 92 * k;
      }
    }
    // 화면 갱신이 느린 기기에서도 마지막 움직임 뒤 9초면 깨끗해지도록 마무리 페이드
    var fade = Math.max(0, Math.min(1, (lastInput + 9000 - performance.now()) / 3000));
    if (fade < 1) for (var q = 3; q < d.length; q += 4) d[q] *= fade;
    if (fade === 0) { cur.fill(0); prev.fill(0); }
    ctx.putImageData(img, 0, 0);
  }
  var last = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < 32) return;           // 초당 30번이면 충분
    last = now; t += 0.032;
    step(); draw();
  }
  function run() {
    cancelAnimationFrame(raf); raf = 0;
    cv.style.display = off ? 'none' : '';
    if (off) return;
    if (still.matches) { draw(); return; }
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  var lx = null, ly = null;
  function move(e) {
    if (off || still.matches) return;
    var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / CELL | 0, y = (e.clientY - r.top) / CELL | 0;
    if (lx === null) { lx = x; ly = y; }
    var dist = Math.hypot(x - lx, y - ly);
    lastInput = performance.now();
    if (dist < 1.5) return;
    var n = Math.min(8, Math.ceil(dist / 4));
    for (var i = 1; i <= n; i++) drop(Math.round(lx + (x - lx) * i / n), Math.round(ly + (y - ly) * i / n), 6, 0.85);
    lx = x; ly = y;
  }
  hero.addEventListener('pointermove', move, {passive: true});
  hero.addEventListener('pointerdown', function (e) { lx = null; move(e); if (!off && !still.matches) drop(lx, ly, 8, 1.6); }, {passive: true});
  hero.addEventListener('pointerleave', function () { lx = null; });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; run(); }).observe(hero);
  document.addEventListener('visibilitychange', run);
  if (still.addEventListener) still.addEventListener('change', run);
  new MutationObserver(draw).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(resize, 200); });
  resize(); run();
  /* 밝기 버튼 옆의 물결 켜기·끄기 버튼. 새로 방문하면 항상 켜진 상태, 끈 선택은 이 탭에서만 유지 */
  var theme = document.getElementById('themeToggle');
  if (theme) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'icon-btn water-btn'; b.id = 'waterToggle';
    b.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round"><path class="pause" d="M5.75 4v8M10.25 4v8"/><path class="play" d="M4.5 4.6C4.5 3.2 6 2.4 7.2 3.1L12.2 6.5C13.3 7.2 13.3 8.8 12.2 9.5L7.2 12.9C6 13.6 4.5 12.8 4.5 11.4Z"/></svg>';
    var paint = function () {
      var label = off ? '배경 물결 켜기' : '배경 물결 끄기';
      b.setAttribute('aria-pressed', String(!off)); b.setAttribute('aria-label', label); b.title = label;
      b.querySelector('.pause').style.display = off ? 'none' : '';
      b.querySelector('.play').style.display = off ? '' : 'none';
    };
    b.addEventListener('click', function () {
      off = !off;
      try { sessionStorage.setItem('ss-water', off ? 'off' : 'on'); } catch (e) {}
      cur.fill(0); prev.fill(0); lx = null; draw(); paint(); run();
    });
    paint(); theme.parentNode.insertBefore(b, theme);
  }
})();
