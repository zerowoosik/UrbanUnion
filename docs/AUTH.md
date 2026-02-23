# 🔐 AUTH: 패스코드 인증 로직 및 보안 규칙

어반 유니온 웹 앱은 불필요한 회원가입 시스템을 배제하고, 관리자(운영진)만이 특정 히든 URL을 통해 봉사활동 카드를 관리할 수 있도록 '단일 패스코드(Passcode)' 기반의 인증 방식을 사용합니다.

## 1. 인증 아키텍처 (Authentication Flow)

보안을 위해 프론트엔드 소스 코드에 비밀번호를 직접 하드코딩하지 않으며, **Supabase Auth**의 이메일/비밀번호 로그인 기능을 우회하여 구현합니다.

* **사전 준비 (Supabase 대시보드):**
  * Supabase Authentication에 관리자용 공용 계정을 하나 생성합니다. (예: `admin@urbanunion.com`)
  * 이 계정의 비밀번호를 운영진이 공유할 **'패스코드'**(예: `urban2024!@`)로 설정합니다.

* **로그인 흐름 (Frontend):**
  1. 관리자가 브라우저 주소창에 `웹주소.com/admin`을 직접 입력하여 접속합니다.
  2. 화면에는 이메일 입력창 없이 **오직 '패스코드' 입력창 하나만** 노출됩니다.
  3. 관리자가 패스코드를 입력하고 제출하면, 프론트엔드 내부에서 숨겨진 이메일(`admin@urbanunion.com`)과 입력받은 패스코드를 조합하여 Supabase 로그인 API(`signInWithPassword`)를 호출합니다.
  4. 인증이 성공하면 Supabase가 보안 세션(Token)을 발급하고, 관리자 대시보드 화면으로 이동합니다.

## 2. 프론트엔드 구현 예시 (Pseudo Code)

```javascript
// 관리자 로그인 함수 (Vite + React/Vue 등에서 활용)
async function handleAdminLogin(inputPasscode) {
  // 1. 고정된 관리자 이메일 (환경 변수로 빼두어도 무방함)
  const ADMIN_EMAIL = 'admin@urbanunion.com';
  
  // 2. Supabase Auth 로그인 요청
  const { data, error } = await supabase.auth.signInWithPassword({
    email: ADMIN_EMAIL,
    password: inputPasscode,
  });

  if (error) {
    alert('패스코드가 올바르지 않습니다.');
    return;
  }

  // 3. 로그인 성공 시 대시보드로 이동
  alert('관리자로 접속되었습니다.');
  router.push('/admin/dashboard');
}
```

## 3. 보안 규칙 (Security Rules)
Supabase의 **Row Level Security (RLS)**를 활성화하여 데이터베이스 수준에서 접근을 통제합니다.

* **읽기 (SELECT):** `true` (입주민 누구나 열람 가능)
* **쓰기/수정/삭제 (INSERT/UPDATE/DELETE):** `auth.role() = 'authenticated'` (인증된 관리자만 가능)

위 규칙은 `docs/ERD.md`에 포함된 SQL 스크립트를 통해 자동으로 적용됩니다.