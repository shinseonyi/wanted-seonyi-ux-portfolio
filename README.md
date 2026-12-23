# Seonyi Shin — UX/UI · 콘텐츠 디자이너 포트폴리오

> **Good Attitude, Better Decisions.**
> 과정을 살피고 더 나은 결정을 돕는 일, 그 바탕에 논리적 다정함을 잊지 않겠습니다.

**[포트폴리오 보러 가기 →](https://wanted-seonyi-ux-portfolio.vercel.app)**

## 일하는 기준 — A-C-E Mindset

| | | |
| --- | --- | --- |
| **A**ctivate | 탐색과 실행 | AI와 프로토타이핑으로 아이디어를 구체화하고 개선합니다. |
| **C**onnect | 이해와 연결 | 복잡한 정보를 시각화해 사용자와 비즈니스의 목표를 연결합니다. |
| **E**nable | 의사결정 지원 | 설계 근거를 정리해 더 나은 의사결정을 돕습니다. |

## 프로젝트

| Spacelog | BetterFit | Career Route |
| :---: | :---: | :---: |
| <img src="images/spacelog/spacelog.webp" alt="Spacelog" width="260"> | <img src="images/betterfit/betterfit.webp" alt="BetterFit" width="260"> | <img src="images/career-route/career-route.webp" alt="Career Route" width="260"> |
| 흩어진 기록을 모으고 쉽게 찾는 서비스 | 지난주의 나와 비교하는 운동 기록 앱 | 경험을 기록하고 목표를 관리하는 서비스 |
| 팀 프로젝트 · 팀장 | 디벨롭 후보 1 | 디벨롭 후보 2 |
| [케이스](https://wanted-seonyi-ux-portfolio.vercel.app/spacelog.html) · [서비스](https://web-ten-delta-98.vercel.app) | [케이스](https://wanted-seonyi-ux-portfolio.vercel.app/betterfit.html) · [프로토타입](https://wanted-seonyi-ux-portfolio.vercel.app/prototype/betterfit/index.html) | [케이스](https://wanted-seonyi-ux-portfolio.vercel.app/career-route.html) · [시안](https://wanted-seonyi-ux-portfolio.vercel.app/prototype/career-route/index.html) |

CareLink(외국인 의료 번역)와 동행(사후 행정 안내)은 프로젝트 페이지에서 간단히 소개합니다. 상세 페이지는 준비중입니다.

## 문서

| 문서 | 내용 |
| --- | --- |
| [brand.md](brand.md) | 나는 어떤 사람인가 |
| [DESIGN.md](DESIGN.md) | 색·글꼴·반응형 규칙 |
| [역량 매트릭스](docs/역량매트릭스.md) | 채용 공고에서 뽑은 역량과 근거 |
| [위임 로그](docs/위임로그/신선이.md) | AI에게 맡긴 일과 내 판단 |
| [최종 프로젝트 기획](docs/최종프로젝트_기획_BetterFit.md) | BetterFit · Career Route 디벨롭 후보 |
| [발표 자료](docs/발표자료_신선이.pdf) | 발표 PDF (20쪽) |
| [제출서](제출서.md) | 3차 프로젝트 제출 정보 |

## AI 사용 지도

실제로 한 작업만 적었습니다.

| 작업 | 도구 | 내가 결정한 것 |
| --- | --- | --- |
| 공개용 사이트 분리와 배포 | Claude Code | 공개·제외할 페이지, 새 저장소로 시작 |
| 화면 구현·반응형·폴더 정리 | Claude Code | 배치, 색, 글자 크기, 움직임 |
| 로고·파비콘 적용 | Claude Code, Figma 커넥터 | 로고 원본, 색, 위치와 크기 |
| Career Route 화면 캡처 | Claude Code | 넣을 메뉴, 글꼴, 예시 문구 |
| Spacelog 시안·화면정의서 (팀) | Claude Design, `/def` 점검 스킬 | 점검 결과 확인과 수정 |
| Spacelog 행성·우주인 이미지 | ChatGPT 이미지 생성 | 에셋 스타일 |
| 디자인 규칙·브랜드 문서 초안 | Claude Code | 문구와 규칙의 원본 |
| 발표 자료 초안 | Claude Code | 구성, 문구, 최종 수정 |
| 시연 영상 녹화·편집 | Claude Code | 장면, 자막, 음악, 마무리 문구 |

## 만든 방법

- HTML · CSS · JavaScript, 빌드 도구 없음
- 글꼴(Pretendard, Plus Jakarta Sans, Instrument Serif)은 `fonts/`에 직접 포함
- 라이트·다크 모드, PC·모바일 대응, 서비스 워커 캐시

```
├── index · about · resume · projects .html
├── spacelog · betterfit · career-route .html  # 케이스
├── assets/          # 공통 스타일·스크립트
├── images/          # 프로젝트별 이미지
├── prototype/       # BetterFit 프로토타입, Career Route 시안
├── screen-definition/   # Spacelog 화면정의서
└── docs/            # 역량 매트릭스, 위임 로그
```

로컬에서 보기: `python -m http.server 8000` → `http://localhost:8000`

## 원칙

- 확인하지 않은 수치와 성과는 쓰지 않습니다.
- 전화번호, 주소, 생년월일, 타인의 실명, 키·토큰은 넣지 않습니다.
