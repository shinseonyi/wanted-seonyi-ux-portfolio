/* 첫 화면 제목 "Good Attitude. Better Decisions." — 빈 화면에서 배경 그라데이션이 채워지고 → 제목이 점에서 글자로 → 설명·스크롤 표시·로고·버튼이 함께 나타난다 (index.html 전용, 2026-12-18)
   - 참고: yebeen00 포트폴리오의 도입부(점 → 글자). 거기서는 three.js(WebGL)를 쓰지만, 여기서는 라이브러리 없이 2D 캔버스로 만든다.
   - 글자 모양은 실제 DOM 글자의 위치(Range 사각형)로 오프스크린 캔버스에 그려 점 좌표를 뽑는다. 줄바꿈·글꼴·화면 폭이 달라져도 따라간다.
   - 시작·끝은 <html class="dots-intro">로 제어한다. 이 클래스가 있는 동안 CSS가 실제 제목·설명을 숨기고(opacity 0),
     점이 다 모이면 클래스를 떼어 실제 글자가 서서히 나타난다. 클래스는 index.html <head>의 작은 스크립트가 붙인다
     ("동작 줄이기" 설정이거나 이미 스크롤된 상태로 열리면 붙이지 않아 효과 없이 바로 보인다. 5초 안전장치도 있음).
   - 점은 장식이다(aria-hidden). 접근성용 글자는 DOM에 처음부터 그대로 있다. */
(function () {
  'use strict';
  var root = document.documentElement;
  if (!root.classList.contains('dots-intro')) return;
  window.__dotsRun = true;   // 인트로가 실제로 돌고 있음 → head의 20초 안전장치가 강제로 끝내지 않는다
  var titleEl = document.querySelector('.hero-1 .hero-title');
  var heroEl = document.querySelector('.hero-1');
  var AUTO_DUR = 2.8, CUE_AT = .5;                   // 클릭했을 때 연출 전체(0→100%)가 자동으로 흘러가는 시간(초). 연출은 모두 스크롤 진행도(p)에 묶여 있어 스크롤을 멈추면 멈춘다
  function finishNow() { root.classList.remove('dots-intro'); root.classList.remove('dots-ui'); root.classList.remove('dots-nav'); root.style.removeProperty('--sy'); }
  if (!titleEl) { finishNow(); return; }

  function clamp01(x) { return Math.max(0, Math.min(1, x)); }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeOutBack(t) { var c1 = .8, c3 = c1 + 1, u = t - 1; return 1 + c3 * u * u * u + c1 * u * u; }   // 목표를 살짝 넘었다가 되돌아오는 탄성(쫀득함)
  function smooth01(x) { x = clamp01(x); return x * x * (3 - 2 * x); }
  function easeInOut(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function parseColor(v) {
    var c = document.createElement('canvas').getContext('2d');
    c.fillStyle = '#000'; c.fillStyle = v;
    var s = c.fillStyle;
    if (s.charAt(0) === '#') return [parseInt(s.substr(1, 2), 16), parseInt(s.substr(3, 2), 16), parseInt(s.substr(5, 2), 16)];
    var m = s.match(/[\d.]+/g); return [+m[0], +m[1], +m[2]];
  }
  function mix(c1, c2, t) { return [c1[0] + (c2[0] - c1[0]) * t, c1[1] + (c2[1] - c1[1]) * t, c1[2] + (c2[2] - c1[2]) * t]; }

  /* 요소 안의 글자를 한 글자씩 그려서, 글자가 있는 픽셀 좌표(요소 왼쪽 위 기준)를 n개 뽑는다 */
  function sample(el, n) {
    var r = el.getBoundingClientRect(), pad = 24;
    var w = Math.max(2, Math.ceil(r.width) + pad * 2), h = Math.max(2, Math.ceil(r.height) + pad * 2);
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    var c = cv.getContext('2d', {willReadFrequently: true});
    c.fillStyle = '#000'; c.textBaseline = 'alphabetic';
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), node, range = document.createRange();
    while ((node = walker.nextNode())) {
      var txt = node.nodeValue, cs = getComputedStyle(node.parentElement);
      c.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      for (var i = 0; i < txt.length; i++) {
        var ch = txt.charAt(i); if (/\s/.test(ch)) continue;
        range.setStart(node, i); range.setEnd(node, i + 1);
        var rc = range.getClientRects()[0]; if (!rc || rc.width < .5) continue;
        var m = c.measureText(ch), asc = (m.fontBoundingBoxAscent != null) ? m.fontBoundingBoxAscent : m.actualBoundingBoxAscent;
        c.fillText(ch, rc.left - r.left + pad, rc.top - r.top + pad + asc);
      }
    }
    var d = c.getImageData(0, 0, w, h).data, px = [];
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 128) px.push(x, y);
    var cnt = px.length / 2, xs = new Float32Array(n), ys = new Float32Array(n), k, j, t;
    if (!cnt) return null;
    var idx = new Uint32Array(cnt); for (k = 0; k < cnt; k++) idx[k] = k;
    if (cnt > n) { for (k = 0; k < n; k++) { j = k + Math.floor(Math.random() * (cnt - k)); t = idx[k]; idx[k] = idx[j]; idx[j] = t; } }
    for (k = 0; k < n; k++) {
      var p2 = idx[cnt > n ? k : Math.floor(Math.random() * cnt)];
      xs[k] = px[p2 * 2] - pad + (Math.random() - .5); ys[k] = px[p2 * 2 + 1] - pad + (Math.random() - .5);
    }
    return {xs: xs, ys: ys, w: r.width, h: r.height, rw: r.width, rh: r.height};
  }

  function run() {
    var N = innerWidth < 900 ? 3200 : 5500;
    var S = sample(titleEl, N);
    if (!S) { finishNow(); return; }
    var lastResample = 0;

    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:4;transition:opacity .6s ease';
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d'), vw = 0, vh = 0;
    // 캔버스는 '스크롤바를 뺀 실제 보이는 영역'과 1:1로 맞춘다. innerWidth(스크롤바 포함)로 만들면 스크롤바가 있는 환경(Windows 등)에서
    // 가로로 줄어들어 점이 왼쪽으로 밀린다.
    function fit() {
      var w = document.documentElement.clientWidth || innerWidth, h = innerHeight;
      if (w === vw && h === vh) return;
      vw = w; vh = h;
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    fit();

    var cs = getComputedStyle(root);
    var gB = parseColor(cs.getPropertyValue('--grad-b').trim() || '#f0f0f0'), gM = parseColor(cs.getPropertyValue('--grad-m').trim() || '#a7cbe5'), gA = parseColor(cs.getPropertyValue('--grad-a').trim() || '#5bc8ff');
    var NB = 24, binCol = new Array(NB), bin = new Uint8Array(N), paths = [], i, col = new Array(N), delay = new Float32Array(N), dur = new Float32Array(N), ox = new Float32Array(N), oy = new Float32Array(N), vy = new Float32Array(N);
    function derive() {                                   // 샘플이 바뀔 때마다 색과 높이(0~1)를 다시 계산
      var W = S.w || 1, H = S.h || 1;
      for (var k = 0; k < N; k++) {
        var u = clamp01(S.xs[k] / W);                     // 왼쪽 0 → 오른쪽 1 (색 계산용)
        var g = 1 - u;                                    // 제목 그라데이션은 'to left': 왼쪽이 --grad-a(파랑), 오른쪽이 --grad-b(연회색)
        var c = g < .495 ? mix(gB, gM, g / .495) : mix(gM, gA, (g - .495) / .505);
        col[k] = 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')';
        var bi = Math.min(NB - 1, (u * NB) | 0); bin[k] = bi; binCol[bi] = col[k];
        vy[k] = clamp01(S.ys[k] / H);                     // 위 0 → 아래 1
      }
    }
    derive();
    for (i = 0; i < N; i++) {
      delay[i] = Math.random() * .4;                    // 두 줄 모두 한꺼번에: 위치와 상관없이 무작위로 조금씩 어긋나게 출발(하늘에 거의 도착한 뒤부터 시간 기준)
      dur[i] = .65 + Math.random() * .3;
      oy[i] = -(120 + Math.random() * 220);               // 위에서 떨어져 들어옴
      ox[i] = (Math.random() - .5) * 70;
    }
    var r0 = titleEl.getBoundingClientRect();
    var S0 = Math.min(1.7, (document.documentElement.clientWidth * .94) / (r0.width || 1));   // 시작 배율: 화면 폭을 넘지 않는 범위에서 최대 1.7배
    if (S0 < 1.08) S0 = 1;
    var SC_START = 0, SC_DUR = 1.4;
    var FILL_START = .75, FILL_DUR = .7, TOTAL = FILL_START + FILL_DUR + .15, start = 0, ended = false, uiShown = false;

    // ---- 하강 진행도(p): 스크롤/터치/키 입력으로 올라가고, 한동안 입력이 없으면 자동으로 내려간다 ----
    var DIST = Math.max(900, vh * 1.4), p = 0, pd = 0, lastInput = 0, locked = true, tB = 0, lastNow = 0, touchY = null;
    // 검은 우주에서는 'SCROLL' 안내만 보인다. 원래 안내(.scroll-cue)는 hero 안에 있어 우주 층 아래에 깔리므로 복제해 맨 위에 둔다
    var cueSrc = document.querySelector('.scroll-cue'), cue = null;
    if (cueSrc) {
      cue = cueSrc.cloneNode(true); cue.removeAttribute('id'); cue.setAttribute('aria-hidden', 'true');
      cue.style.cssText = 'position:fixed;left:50%;bottom:0;transform:translateX(-50%);z-index:6;pointer-events:none;opacity:0;transition:opacity .6s ease';
      var cp = cue.querySelector('p'), cm = cue.querySelector('.cue-mouse'); if (cp) cp.style.color = 'rgba(255,255,255,.78)'; if (cm) { cm.style.color = '#fff'; cm.style.opacity = '.85'; }   // 검은 우주 위에서도 보이도록 밝게 document.body.appendChild(cue);
      document.body.appendChild(cue);
      cue.style.display = 'none';   // 검은 우주 화면의 아래쪽 SCROLL 안내는 숨김(중앙 뱃지가 대신 안내)   // 인사말이 다 나온 뒤에 스크롤 안내
    }
    // 중앙 안내 뱃지: 클릭/스크롤 어느 쪽이든 입장할 수 있음을 알린다 (테두리에 그라데이션이 돈다). 클릭은 화면 어디든 받으므로 pointer-events 없음
    var badge = document.createElement('div');
    badge.className = 'dots-enter'; badge.setAttribute('aria-hidden', 'true'); badge.textContent = 'Click or Scroll';
    var who = document.createElement('div'); who.className = 'dots-who'; who.setAttribute('aria-hidden', 'true');
    var whoL = document.createElement('span'), whoR = document.createElement('span');
    whoL.className = 'dots-name'; whoL.textContent = 'Seonyi Shin'; whoR.className = 'dots-role'; whoR.textContent = 'UX/UI Design Portfolio';
    who.appendChild(whoL); who.appendChild(whoR);
    // 이름은 클릭 후 나타나는 상단 로고(.brand)와 같은 자리·같은 글자 크기, 직군은 같은 높이의 반대편(좌우 여백 동일)
    function placeWho() {
      var br = document.querySelector('.lnb .brand') || document.querySelector('.brand'); if (!br) return;
      var r = br.getBoundingClientRect(), cs = getComputedStyle(br);
      [whoL, whoR].forEach(function (el) { el.style.top = r.top + 'px'; el.style.fontSize = cs.fontSize; el.style.fontFamily = cs.fontFamily; el.style.lineHeight = r.height + 'px'; el.style.letterSpacing = cs.letterSpacing; });
      whoL.style.left = r.left + 'px'; whoL.style.fontWeight = cs.fontWeight; whoL.style.color = cs.color;
      whoR.style.right = r.left + 'px'; whoR.style.fontWeight = cs.fontWeight; whoR.style.color = 'rgba(255,255,255,.6)';
      // 좁은 화면(560px 이하): 이름과 직군을 본문과 같은 좌우 여백에 두고, 겹치지 않게 직군만 14px
      if (window.innerWidth <= 560) { var sp = document.querySelector('.sc-split'), m = sp ? sp.getBoundingClientRect().left : 24; whoL.style.left = whoR.style.right = m + 'px'; whoR.style.fontSize = '14px'; }
    }
    if (!document.getElementById('dotsEnterCss')) {
      var st = document.createElement('style'); st.id = 'dotsEnterCss';
      st.textContent = '@property --dots-ang{syntax:"<angle>";inherits:false;initial-value:0deg}' +
        '.dots-enter{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:6;pointer-events:none;opacity:0;transition:opacity .6s ease;' +
        'padding:13px 26px;border-radius:999px;font:600 16px/1 var(--latin,sans-serif,sans-serif);letter-spacing:.8px;color:rgba(255,255,255,.88);background:rgba(10,12,18,.72);isolation:isolate}' +
        '.dots-enter::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1.5px;z-index:-1;' +
        'background:conic-gradient(from var(--dots-ang),rgba(255,255,255,.08) 0deg,rgba(255,255,255,.08) 200deg,#31afee 270deg,#a7e3ff 320deg,#fff 345deg,rgba(255,255,255,.08) 360deg);' +
        '-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);' +
        'animation:dotsEnterSpin 3.2s linear infinite}' +
        '@keyframes dotsEnterSpin{to{--dots-ang:360deg}}' +
        '.dots-who{position:fixed;inset:0;z-index:6;pointer-events:none;opacity:0;transition:opacity .6s ease}' +
        '.dots-who span{position:absolute;white-space:nowrap}';
      document.head.appendChild(st);
    }
    document.body.appendChild(badge); document.body.appendChild(who); placeWho(); window.addEventListener('resize', placeWho);
    setTimeout(function () { if (!ended && pd <= .08) { badge.style.opacity = '1'; who.style.opacity = '1'; } }, CUE_AT * 1000);
    var going = false, cueGone = false;
    function bump(d) { p = clamp01(p + d); lastInput = performance.now(); }
    function onClick(e) { if (!locked) return; if (e.target.closest && e.target.closest('a,button,input,select,textarea,[role="button"]')) return; going = true; }
    function onWheel(e) { if (!locked) return; e.preventDefault(); bump(e.deltaY / DIST); }
    function onTouchStart(e) { touchY = e.touches[0].clientY; }
    function onTouchMove(e) { if (!locked) return; e.preventDefault(); var y = e.touches[0].clientY; if (touchY != null) bump((touchY - y) / (DIST * .6)); touchY = y; }
    function onKey(e) {
      if (!locked) return;
      var k = e.key, d = 0;
      if (k === 'ArrowDown' || k === 'PageDown' || k === ' ' || k === 'Spacebar') d = k === 'ArrowDown' ? .12 : .3;
      else if (k === 'ArrowUp' || k === 'PageUp') d = k === 'ArrowUp' ? -.12 : -.3;
      else if (k === 'Enter') { if (!(e.target.closest && e.target.closest('a,button,input,select,textarea,[role="button"]'))) going = true; return; }
      else if (k === 'End') d = 1;
      else if (k === 'Home') d = -1;
      else return;
      e.preventDefault(); bump(d);
    }
    window.addEventListener('wheel', onWheel, {passive: false});
    window.addEventListener('touchstart', onTouchStart, {passive: true});
    window.addEventListener('touchmove', onTouchMove, {passive: false});
    window.addEventListener('keydown', onKey);
    window.addEventListener('click', onClick);
    function unlock() {
      locked = false; window.removeEventListener('click', onClick);
      window.removeEventListener('wheel', onWheel); window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove); window.removeEventListener('keydown', onKey);
    }

    function end() {
      if (ended) return; ended = true;
      window.removeEventListener('scroll', onScroll); unlock(); if (cue && cue.parentNode) cue.parentNode.removeChild(cue); if (badge && badge.parentNode) badge.parentNode.removeChild(badge); if (who && who.parentNode) who.parentNode.removeChild(who);
      finishNow();                                        // 마스크 제거: 이미 100% 드러난 상태라 변화 없음
      titleEl.style.removeProperty('--ro'); titleEl.style.removeProperty('--ts');

      canvas.style.opacity = '0';
      setTimeout(function () { if (canvas.parentNode) canvas.parentNode.removeChild(canvas); }, 800);
    }
    function onScroll() { if (locked) { if (scrollY > 0) scrollTo(0, 0); return; } if (scrollY > 100) end(); }
    window.addEventListener('scroll', onScroll, {passive: true});

    function frame(now) {
      if (ended) return;
      if (!start) { start = now; lastInput = now; lastNow = now; }
      var dt = Math.min(.05, (now - lastNow) / 1000); lastNow = now;
      var t = (now - start) / 1000;
      // 인사말과 안내가 다 나온 뒤 입력이 3.5초 없으면 자동으로 내려간다(빈 페이지로 오해하지 않도록)
      if (!root.classList.contains('dots-intro')) { end(); return; }   // head의 20초 안전장치가 클래스를 떼면 잠금도 풀고 끝낸다
      if (locked && going) p = clamp01(p + dt / AUTO_DUR);               // 클릭(또는 Enter)한 뒤에만 자동으로 내려간다
      pd += (p - pd) * (1 - Math.pow(.0005, dt));          // 부드럽게 따라가기(입력이 뚝뚝 끊겨도 움직임은 연속)
      if (p >= 1 && pd > .9985) pd = 1;
      var tt = pd * TOTAL, rt = titleEl.getBoundingClientRect();   // 제목 연출 시간은 시계가 아니라 진행도에서 나온다(멈추면 멈추고, 되감으면 되돌아간다)
      if (badge) { if (pd > .08) { badge.style.opacity = '0'; who.style.opacity = '0'; } else if (pd < .02 && !cueGone && badge.style.opacity === '0') { badge.style.opacity = '1'; who.style.opacity = '1'; } }
      if (cue) { if (pd > .08 && cue.style.opacity !== '0') cue.style.opacity = '0'; else if (pd < .02 && !cueGone && cue.style.opacity === '0') cue.style.opacity = '1'; }
      // 제목은 크게 시작해 제 크기로 줄어든다(중심 기준). 아래 계산은 모두 '줄어들기 전 원래 크기'를 기준으로 한다
      var sp = clamp01((tt - SC_START) / SC_DUR), sc = 1 + (S0 - 1) * (1 - easeOutBack(sp));
      titleEl.style.setProperty('--ts', sc.toFixed(4));
      rt = {left: rt.left + rt.width / 2 - rt.width / sc / 2, top: rt.top + rt.height / 2 - rt.height / sc / 2, width: rt.width / sc, height: rt.height / sc};
      // 실제 제목의 크기가 점을 뽑을 때와 달라졌으면(글꼴이 늦게 적용됨, 창 크기 변경 등) 점 좌표를 다시 뽑아 위치를 맞춘다
      if ((Math.abs(rt.width - S.rw) > .5 || Math.abs(rt.height - S.rh) > .5) && now - lastResample > 150) {
        lastResample = now;
        titleEl.style.setProperty('--ts', 1); var S2 = sample(titleEl, N); titleEl.style.setProperty('--ts', sc.toFixed(4));
        if (S2) { S = S2; derive(); }
      }
      // 글자가 드러나는 정도: 점이 내려앉는 파동 바로 뒤를 따라 위에서 아래로
      // 점이 대부분 내려앉을 즈음부터 실제 글자가 두 줄 전체에서 한꺼번에 서서히 진해지고, 같은 속도로 점은 옅어진다
      // ① 우주 → 하늘: 우주 층(높이 250vh)이 위로 걷히며 공기층이 차례로 지나간다. 별은 같은 속도로 함께 올라가며 옅어진다
      var sp0 = easeInOut(pd), spaceH = vh * 2.5, off = sp0 * spaceH;
      root.style.setProperty('--sy', (-off).toFixed(1) + 'px');
      var rp = tt < 0 ? 0 : clamp01((tt - FILL_START) / FILL_DUR), m = smooth01(rp);
      titleEl.style.setProperty('--ro', m.toFixed(3));
      if ((pd > .1) !== uiShown) { uiShown = pd > .1; root.classList.toggle('dots-ui', uiShown); } root.classList.toggle('dots-nav', pd >= .98);   // 상단 메뉴바는 내려오는 동작이 끝난 뒤에   // 글자가 드러나기 전(점이 떨어지는 중간)부터 나타남          // 설명·스크롤 표시·로고·버튼이 같이 나타남(되감으면 다시 숨음)
      fit();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);
      // 색 구간(24개)별로 한 번에 칠한다: 점마다 fill()을 부르던 7000번 → 24번
      var alpha = .92 * (1 - m), cx0 = rt.left + rt.width / 2, cy0 = rt.top + rt.height / 2, hw = S.w / 2, hh = S.h / 2, b, bs = null;
      for (b = 0; b < NB; b++) { paths[b] = new Path2D(); }
      if (tt >= 0 && m < 1) {
        for (var i = 0; i < N; i++) {
          var q = clamp01((tt - delay[i]) / dur[i]);
          if (q <= 0) continue;
          var k = 1 - easeOutBack(q);
          var x = cx0 + (S.xs[i] - hw) * sc + ox[i] * k, y = cy0 + (S.ys[i] - hh) * sc + oy[i] * k;
          var r = (.9 + k * .5 + m * .7) * Math.min(1, q * 2.2);    // 나타날 때는 점이 작게 시작(투명도 대신 크기로 페이드인)
          var pth = paths[bin[i]]; pth.moveTo(x + r, y); pth.arc(x, y, r, 0, 6.2832);
        }
        ctx.globalAlpha = alpha;
        for (b = 0; b < NB; b++) { if (!binCol[b]) continue; ctx.fillStyle = binCol[b]; ctx.fill(paths[b]); }
      }
      ctx.globalAlpha = 1;
      if (tt >= TOTAL) { end(); return; }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  var tcs = getComputedStyle(titleEl);
  var fontReady = (document.fonts && document.fonts.load)
    ? document.fonts.load(tcs.fontStyle + ' ' + tcs.fontWeight + ' ' + tcs.fontSize + ' ' + tcs.fontFamily, titleEl.textContent)
    : Promise.resolve();
  Promise.all([fontReady, document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()]).then(function () {
    try { run(); } catch (e) { finishNow(); }
  }, function () { try { run(); } catch (e) { finishNow(); } });
})();
