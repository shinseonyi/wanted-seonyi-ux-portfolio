# 포트폴리오 사이트 작업 지침

UX/UI·콘텐츠 디자이너 포트폴리오(3차 프로젝트 제출용). 빌드 도구 없는 정적 사이트.

## 구조
- `index.html` 첫 화면·프로젝트 카드 / `about.html`·`resume.html`·`projects.html` / `career-route.html`·`spacelog.html`·`betterfit.html` 케이스 페이지
- `fonts/` `icons/` `images/` `prototype/betterfit/` `screen-definition/`(Spacelog 화면정의서)
- `assets/css/`·`assets/js/` 공통 스타일·스크립트. 이미지는 `images/<프로젝트>/`. `_unused/`는 안 쓰는 파일 보관(올리지 않음).
- `sw.js` 서비스 워커. 정적 파일을 바꾸면 `VERSION`을 올리고, 새 파일은 `CORE`에 넣는다.

## 규칙
- 케이스는 6단계 구조(문제, 내 역할 및 판단, 과정, 결과, 배운 점, 링크)로 쓴다.
- 확인되지 않은 수치·성과·사용자 테스트 결과를 만들지 않는다. 모르면 `[확인 필요]`.
- 실제로 하지 않은 AI 활용을 기록하지 않는다.
- 개인정보(전화번호, 주소, 생년월일, 타인 실명, 키·토큰)를 넣지 않는다. 연락처는 GitHub와 공개하기로 한 이메일만.
- 프레임워크로 바꾸지 않는다. 디자인·콘텐츠의 큰 결정은 사용자와 정한다.
- 화면 확인은 1440px·390px, 라이트·다크 모두.
- 사용자가 직접 지시하기 전에는 커밋·푸시·배포(`vercel deploy`)를 하지 않는다. 수정은 로컬에서만 하고, 올릴지는 사용자가 정한다.

## 디자인 토큰
point `#31afee` / `#009ae7`, 글꼴 Pretendard·Plus Jakarta Sans, 브레이크포인트 1180 / 900 / 560px. (정식 규칙은 `DESIGN.md`)
