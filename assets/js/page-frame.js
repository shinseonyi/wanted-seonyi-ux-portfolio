/* index·소개를 제외한 하위 페이지 공통 푸터. 여기 한 곳만 고치면 됩니다. */
(function () {
  var MAIL = ''; // 공개할 Gmail 주소를 넣으면 아이콘이 새 창 메일 쓰기로 연결됩니다.
  var body = document.body;
  if (document.querySelector('section.closing')) return;   // 이미 CONTACT·푸터가 있는 페이지(소개)
  var gh = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>';
  var gm = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#EA4335" d="M2 6.5v11A1.5 1.5 0 0 0 3.5 19H6V9.9L2 6.5z" opacity="0"/><path fill="#4285F4" d="M2 7.2V18a1 1 0 0 0 1 1h3V10.2L2 7.2z"/><path fill="#34A853" d="M22 7.2V18a1 1 0 0 1-1 1h-3v-8.8l4-3z"/><path fill="#FBBC04" d="M18 5.2v5l4-3V6a2 2 0 0 0-3.2-1.6L18 5.2z"/><path fill="#EA4335" d="M6 10.2v-5l6 4.5 6-4.5v5l-6 4.5-6-4.5z"/><path fill="#C5221F" d="M2 6v1.2l4 3v-5L4.8 4.4A2 2 0 0 0 2 6z"/></svg>';
  var mail = MAIL
    ? '<a class="f-ic" href="https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(MAIL) + '" target="_blank" rel="noopener" aria-label="Gmail로 메일 쓰기 (새 창)">' + gm + '</a>'
    : '<button class="f-ic" type="button" aria-label="Gmail (주소 준비중)">' + gm + '</button><span class="f-soon" role="status"></span>';
  var box = document.createElement('div'); box.className = 'pf-frame';
  box.innerHTML = '<footer class="footer"><div class="inner"><div class="f-bottom">' +
    '<div><b>Good Attitude.</b> <b>Better Decisions.</b><p class="copy">© 2026 Seonyi Shin. All rights reserved.</p></div>' +
    '<div class="f-icons"><a class="f-ic" href="https://github.com/shinseonyi" target="_blank" rel="noopener" aria-label="GitHub (새 창)">' + gh + '</a>' + mail + '</div>' +
    '</div></div></footer>';
  var main = document.querySelector('main');
  if (main) main.parentNode.insertBefore(box, main.nextSibling); else body.appendChild(box);
  var soon = box.querySelector('.f-soon');
  if (soon) box.querySelector('button.f-ic').addEventListener('click', function () {
    soon.textContent = '이메일 준비중';
    setTimeout(function () { soon.textContent = ''; }, 2000);
  });
})();
