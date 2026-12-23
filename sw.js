/* 포트폴리오 서비스 워커
 * - 모든 경로는 상대경로: 어느 주소(하위 경로 포함)에 배포해도 이 파일이 있는 폴더가 범위가 된다.
 * - 정적 파일(폰트·이미지·아이콘)을 바꾸면 VERSION을 올린다. 그래야 기존 방문자의 캐시가 교체된다.
 * - 페이지(index.html 및 케이스 페이지)는 네트워크 우선(최신 내용), 실패하면 그 주소의 캐시(오프라인). 영상(mp4)은 캐시하지 않는다.
 */
const VERSION = 'pf-v387';

const CORE = [
  './',
  'index.html',
  'spacelog.html',
  'career-route.html',
  'resume.html',
  'about.html',
  'assets/css/page-frame.css',
  'assets/js/page-frame.js',
  'assets/js/reveal.js',
  'projects.html',
  'assets/css/lnb-sub.css',
  'assets/js/sub-menu.js',
  'images/donghaeng/phone-splash.webp',
  'images/donghaeng/phone-checklist.webp',
  'betterfit.html',
  'icons/skills/illustrator.svg',
  'icons/skills/photoshop.svg',
  'icons/skills/premiere.svg',
  'icons/skills/figma.svg',
  'icons/skills/claude.svg',
  'icons/skills/gemini.svg',
  'icons/skills/rhino.png',
  'icons/skills/keyshot.png',
  'icons/skills/blender.png',
  'icons/skills/chatgpt.svg',
  'icons/favicon.svg',
  'assets/css/type.css',
  'assets/css/more.css',
  'images/carelink/carelink.webp',
  'images/donghaeng/donghaeng.webp',
  'images/carelink/mock-cl-lang.webp',
  'images/carelink/mock-cl-home.webp',
  'images/career-route/mock-cr-home.webp',
  'images/betterfit/mock-bf-rhythm.webp',
  'images/betterfit/mock-bf-home.webp',
  'images/career-route/career-route-web.webp',
  'images/betterfit/betterfit.webp',
  'images/career-route/career-route.webp',
  'images/spacelog/spacelog.webp',
  'images/betterfit/compare.webp',
  'images/betterfit/home.webp',
  'images/betterfit/list.webp',
  'images/betterfit/norecord.webp',
  'images/betterfit/rhythm.webp',
  'images/spacelog/ab-a-list.webp',
  'images/spacelog/ab-a.webp',
  'images/spacelog/ab-b-list.webp',
  'images/spacelog/ab-b.webp',
  'images/spacelog/ai-1.webp',
  'images/spacelog/ai-2.webp',
  'images/spacelog/ai-3.webp',
  'images/spacelog/ai-4.webp',
  'images/spacelog/astronaut-sheet.webp',
  'images/spacelog/chat-answer.webp',
  'images/spacelog/chat-set.webp',
  'images/spacelog/ds-add.webp',
  'images/spacelog/ds-added.webp',
  'images/spacelog/ds-ai.webp',
  'images/spacelog/ds-bygroup.webp',
  'images/spacelog/ds-chat.webp',
  'images/spacelog/ds-chatans.webp',
  'images/spacelog/ds-chatset.webp',
  'images/spacelog/ds-detail.webp',
  'images/spacelog/ds-faq.webp',
  'images/spacelog/ds-land.webp',
  'images/spacelog/ds-list.webp',
  'images/spacelog/ds-login.webp',
  'images/spacelog/ds-loginmail.webp',
  'images/spacelog/ds-memo.webp',
  'images/spacelog/ds-move.webp',
  'images/spacelog/ds-signup.webp',
  'images/spacelog/ds-space.webp',
  'images/spacelog/planets-sheet.webp',
  'images/spacelog/shot-ai.webp',
  'images/spacelog/shot-mcp.webp',
  'images/spacelog/shot-save.webp',
  'images/spacelog/view-list.webp',
  'images/spacelog/view-space.webp',
  'fonts/PlusJakartaSans-Light.ttf',
  'fonts/InstrumentSerif-Italic.ttf',
  'fonts/PlusJakartaSans-SemiBold.ttf',
  'fonts/PlusJakartaSans-Regular.ttf',
  'fonts/Pretendard-Light.subset.woff2',
  'fonts/Pretendard-Medium.subset.woff2',
  'fonts/Pretendard-Regular.subset.woff2',
  'fonts/Pretendard-SemiBold.subset.woff2',
  'icons/apple-touch-icon.png',
  'icons/favicon-32.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'assets/js/cursor-dot.js',
  'assets/js/hero-dots.js',
  'assets/js/hero-water.js',
  'manifest.webmanifest'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(VERSION)
      .then(function (cache) { return cache.addAll(CORE); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k.indexOf('pf-') === 0 && k !== VERSION; })
          .map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  /* 내 컴퓨터(localhost)에서 열 때는 캐시를 쓰지 않고 항상 최신 파일을 보여 준다 */
  if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') return;

  /* 프로토타입(약 22MB)은 서비스 워커를 거치지 않고 브라우저가 직접 불러온다 (캐시에 넣지 않음) */
  if (url.pathname.indexOf('/prototype/') !== -1) return;

  /* 페이지 이동: 네트워크 우선, 오프라인이면 그 주소의 캐시(없으면 index.html). 주소별로 따로 저장한다 */
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(function (res) {
          if (res.ok) {
            var copy = res.clone();
            caches.open(VERSION).then(function (c) { c.put(req, copy); });
          }
          return res;
        })
        .catch(function () {
          return caches.match(req, { ignoreSearch: true }).then(function (hit) {
            return hit || caches.match('index.html');
          });
        })
    );
    return;
  }

  /* 정적 파일: 캐시 우선, 없으면 네트워크 후 저장 (Range 요청은 건드리지 않음) */
  if (req.headers.has('range')) return;
  event.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res.ok) {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
    })
  );
});
