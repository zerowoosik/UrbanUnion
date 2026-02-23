# 🗄️ ERD: 데이터베이스 스키마 및 보안 정책

어반 유니온의 모든 봉사활동 데이터는 Supabase(PostgreSQL)의 단일 테이블에서 관리합니다. 복잡한 관계형 구조(JOIN)를 배제하고, 직관적인 읽기/쓰기에 최적화된 형태입니다.

## 1. 테이블 구조 (Table Schema)

### 테이블명: `activities` (봉사활동 목록)

| 컬럼명 (Column) | 데이터 타입 (Type) | 필수 여부 (Constraints) | 설명 (Description) |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | Primary Key | 각 활동 카드의 고유 식별자 (자동 생성) |
| `title` | `text` | NOT NULL | 봉사활동 제목 (예: 봄맞이 화단 가꾸기) |
| `description` | `text` | NOT NULL | 활동 상세 설명 |
| `thumbnail_url` | `text` | NULL | Supabase Storage에 업로드된 썸네일 이미지 주소 |
| `apply_start_date`| `date` | NOT NULL | 신청 시작일 |
| `apply_end_date` | `date` | NOT NULL | 신청 마감일 |
| `activity_date` | `text` | NOT NULL | 실제 활동 일시 (예: 2023.10.20 (토) 10:00~12:00) |
| `form_link` | `text` | NOT NULL | 구글 폼 또는 네이버 폼 외부 링크 URL |
| `status` | `text` | NOT NULL | 현재 상태 (`모집중`, `마감임박`, `종료` 중 택 1) |
| `created_at` | `timestamptz` | Default: `now()` | 카드가 생성된 날짜 및 시간 |

---

## 2. Supabase SQL 초기화 스크립트
Supabase 대시보드의 **SQL Editor**에 아래 코드를 복사해서 실행하면 테이블과 정책이 한 번에 생성됩니다.

```sql
-- 1. activities 테이블 생성
CREATE TABLE activities (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  description text NOT NULL,
  thumbnail_url text,
  apply_start_date date NOT NULL,
  apply_end_date date NOT NULL,
  activity_date text NOT NULL,
  form_link text NOT NULL,
  status text NOT NULL CHECK (status IN ('모집중', '마감임박', '종료')),
  created_at timestamptz DEFAULT now()
);

-- 2. RLS(Row Level Security) 활성화
-- 이 설정을 켜야 누구나 맘대로 데이터를 지우는 것을 막을 수 있습니다.
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

-- 3. 보안 정책 (Policies) 설정

-- [읽기 정책] 입주민 누구나(Public) 봉사활동 카드를 볼 수 있음
CREATE POLICY "누구나 활동 목록 조회 가능" 
ON activities FOR SELECT 
USING (true);

-- [쓰기/수정/삭제 정책] 인증된 관리자(Authenticated)만 카드를 등록/수정/삭제할 수 있음
CREATE POLICY "관리자만 활동 등록 가능" 
ON activities FOR INSERT 
WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "관리자만 활동 수정 가능" 
ON activities FOR UPDATE 
USING (auth.role() = 'authenticated');

CREATE POLICY "관리자만 활동 삭제 가능" 
ON activities FOR DELETE 
USING (auth.role() = 'authenticated');