# 🛠️ TECH: 기술 스택 및 환경 설정 명세서

## 1. 프론트엔드 (Frontend)
가볍고 빠른 사용자 경험(UX)과 직관적인 UI 개발을 목표로 합니다.

* **빌드 도구 및 개발 서버:** Vite
  * 빠른 HMR(Hot Module Replacement)을 통한 쾌적한 개발 환경과 최적화된 정적 파일 빌드 제공.
* **스타일링:** Tailwind CSS
  * 별도의 CSS 파일 없이 유틸리티 클래스를 활용하여, 모바일 친화적인 반응형 웹과 '어반 그린 & 웜 오렌지' 테마를 빠르게 구현.
* **UI 프레임워크:** React (또는 Vue.js)
  * 반복되는 봉사활동 카드 UI, 상태 뱃지, 모달(바텀 시트) 등을 재사용 가능한 컴포넌트로 관리.
* **주요 패키지:**
  * `@supabase/supabase-js`: Supabase 데이터베이스, 인증, 스토리지 연동을 위한 공식 클라이언트.

## 2. 백엔드 및 서비스 (BaaS: Backend as a Service)
복잡한 백엔드 코딩 없이 데이터와 인증을 안전하게 통합 관리합니다.

* **핵심 플랫폼:** Supabase
* **데이터베이스 (Database):** PostgreSQL
  * 봉사활동 정보(활동명, 상세 설명, 신청/활동 기간, 외부 폼 링크 등) 및 상태 값 저장.
* **스토리지 (Storage):** Supabase Storage 버킷
  * 봉사활동 카드에 노출될 썸네일 이미지 파일 업로드 및 정적 URL 제공.
* **인증 (Authentication):** Supabase Auth
  * 일반 사용자(입주민)는 인증 없이 DB 조회(Read)만 가능.
  * 관리자는 히든 페이지(`/admin`)에서 단일 패스코드 인증을 통해 관리자 세션을 발급받아 쓰기/수정/삭제 권한 획득.

## 3. 인프라 및 호스팅 (Infrastructure & Hosting)
외부 클라우드 서비스 대신 개인 서버를 활용하여 호스팅 유지 비용을 최소화합니다.

* **서버 환경:** 개인 서버 (Personal Server)
* **웹 서버 (Web Server):** Nginx 또는 Caddy
  * **정적 파일 호스팅:** Vite로 빌드한 프론트엔드 최종 결과물(`dist/` 폴더)을 서빙.
  * **HTTPS (SSL 인증서):** 모바일 기기에서의 원활한 접속과 브라우저 보안 경고 방지를 위해 Let's Encrypt 등을 활용한 HTTPS 필수 적용. (Caddy 사용 시 인증서 발급 및 갱신 자동화 추천)

## 4. 환경 변수 설정 (Environment Variables)
앱 구동에 필요한 키값은 `.env` 파일로 분리하여 보안을 유지하며, Vite 빌드 시 주입합니다.

* `VITE_SUPABASE_URL`: Supabase 프로젝트 고유 URL
* `VITE_SUPABASE_ANON_KEY`: Supabase Public API Key (클라이언트 접근 및 RLS 정책용)