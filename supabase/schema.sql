-- ============================================
-- Urban Union - Supabase 테이블 스키마
-- 
-- 사용법:
--   1. Supabase Dashboard (https://supabase.com/dashboard) 접속
--   2. 프로젝트 선택
--   3. 왼쪽 메뉴 → SQL Editor 클릭
--   4. 이 파일 내용 전체 복사 → 붙여넣기
--   5. "Run" 버튼 클릭
-- ============================================

-- 1. activities 테이블 생성
CREATE TABLE activities (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  apply_start_date DATE,
  apply_end_date DATE,
  activity_date DATE,
  location TEXT,
  form_link TEXT,
  status TEXT DEFAULT '모집중' CHECK (status IN ('모집중', '마감임박', '모집종료', '종료')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. RLS(Row Level Security) 활성화
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

-- 3. 읽기: 누구나 가능 (홈페이지에서 활동 목록 볼 수 있도록)
CREATE POLICY "Anyone can read activities"
  ON activities FOR SELECT
  USING (true);

-- 4. 쓰기: anon key로 허용 (패스코드 인증 방식이므로)
CREATE POLICY "Allow all inserts" ON activities FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow all updates" ON activities FOR UPDATE USING (true);
CREATE POLICY "Allow all deletes" ON activities FOR DELETE USING (true);

-- 5. 샘플 데이터 (선택사항 - 테스트용)
INSERT INTO activities (title, description, thumbnail_url, apply_start_date, apply_end_date, activity_date, location, form_link, status)
VALUES
  (
    '봄맞이 아파트 화단 가꾸기',
    '이웃들과 함께 화단을 새롭게 단장해보세요. 겨울 동안 방치되었던 화단을 봄꽃이 피기 전에 되살리고자 합니다.\n\n자원봉사자들은 새로운 관목 심기, 낙엽 및 잔해 치우기, 나무 울타리 페인트칠 작업을 돕게 됩니다.',
    'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&h=340&fit=crop',
    '2026-03-01', '2026-03-20',
    '2026-03-25',
    '아파트 중앙 화단',
    'https://forms.gle/example1',
    '모집중'
  ),
  (
    '지역 보호소 음식 기부',
    '지역 보호소에 전달할 음식을 함께 준비하는 활동입니다. 커뮤니티 센터 로비에서 진행됩니다.\n\n준비물:\n- 장갑 및 앞치마 제공\n- 간단한 다과 및 생수 제공\n- 가족 단위 참여 환영',
    'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=600&h=340&fit=crop',
    '2026-02-15', '2026-02-24',
    '2026-02-28',
    '커뮤니티 센터 로비',
    'https://forms.gle/example2',
    '마감임박'
  ),
  (
    '아파트 단지 플로깅 대회',
    '조깅하며 쓰레기를 줍는 플로깅 활동입니다. 환경을 지키면서 건강도 챙기세요!\n\n코스: 단지 내 산책로 → 인근 공원 → 단지 복귀 (약 3km)\n소요 시간: 약 1시간 30분',
    'https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=600&h=340&fit=crop',
    '2026-03-05', '2026-03-25',
    '2026-04-01',
    '단지 정문 앞 집합',
    'https://forms.gle/example4',
    '모집중'
  ),
  (
    '어르신 치매 예방 교실',
    '전문 강사와 함께하는 치매 예방 활동입니다. 두뇌 운동, 미술 활동, 음악 치료 등 다양한 프로그램이 준비되어 있습니다.',
    'https://images.unsplash.com/photo-1559234938-b60fff04894d?w=600&h=340&fit=crop',
    '2026-03-10', '2026-03-30',
    '2026-04-05',
    '주민센터 2층 강당',
    'https://forms.gle/example5',
    '모집중'
  );

-- ============================================
-- 관리자 패스코드 설정 테이블
-- ============================================

-- 6. admin_settings 테이블 (단일 행)
CREATE TABLE admin_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  passcode_hash TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- RLS 설정
ALTER TABLE admin_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read admin_settings" ON admin_settings FOR SELECT USING (true);
CREATE POLICY "Allow all updates on admin_settings" ON admin_settings FOR UPDATE USING (true);
CREATE POLICY "Allow insert admin_settings" ON admin_settings FOR INSERT WITH CHECK (true);

-- 초기 패스코드: "admin1234" (SHA-256 해시)
-- 처음 로그인 후 반드시 패스코드를 변경하세요!
INSERT INTO admin_settings (id, passcode_hash)
VALUES (1, '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4');
