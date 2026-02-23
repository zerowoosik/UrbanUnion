# 🌿 어반 유니온 (Urban Union)

아파트 입주민들의 자발적인 봉사활동(플로깅, 재능 기부, 치매 예방 활동, 아파트 꾸미기 등) 참여를 돕고, 따뜻한 커뮤니티를 연결하기 위한 모바일 친화적 웹 앱입니다.

## ✨ 주요 기능 (Key Features)

* **👤 입주민 (User):** * 회원가입 및 로그인 없이 전체 봉사활동 카드 열람
  * 뱃지(모집중/마감임박/종료)를 통한 직관적인 상태 확인
  * 외부 폼(네이버 폼, 구글 폼 등) 연동을 통한 빠르고 쉬운 활동 신청
* **🔐 관리자 (Admin):**
  * 일반 사용자에게 노출되지 않는 숨겨진 페이지(`/admin`) 접속
  * 단일 패스코드(Passcode) 기반의 안전하고 간편한 권한 인증
  * 봉사활동 카드 생성, 수정, 삭제 및 상태 변경 관리 (CRUD)

## 🛠 기술 스택 (Tech Stack)

* **Frontend:** Vite, Tailwind CSS (UI 컴포넌트 개발)
* **Backend & DB:** Supabase (PostgreSQL, Storage, Auth 기반의 BaaS)
* **Hosting:** 개인 웹 서버 환경

## 📁 문서 구조 (Documentation)

프로젝트의 기획 의도와 기술적인 세부 사항은 `docs/` 폴더 내에 순차적으로 정리되어 있습니다. 개발 전 해당 문서들을 먼저 확인해 주세요.

* `docs/PRD.md` : 제품 요구사항 명세서 (기획 및 UI/UX 디자인 컨셉)
* `docs/TECH.md` : 상세 기술 스택, 라이브러리 및 서버 환경 설정
* `docs/ERD.md` : Supabase 데이터베이스 테이블 스키마 및 RLS 보안 정책
* `docs/AUTH.md` : 패스코드 인증 로직 및 보안 규칙
* `docs/DESIGN.md` : UI/UX 디자인 에셋 및 구현 가이드

## 🚀 로컬 실행 방법 (Getting Started)

```bash
# 1. 의존성 설치
npm install

# 2. 환경 변수 설정 (Supabase 연동 시)
cp .env.example .env
# .env 파일에 VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY 입력

# 3. 로컬 개발 서버 실행
npm run dev
# → http://localhost:5173/ 에서 확인

# 4. 관리자 페이지 접속
# 브라우저에서 http://localhost:5173/admin 접속
# 임시 패스코드: admin1234
```