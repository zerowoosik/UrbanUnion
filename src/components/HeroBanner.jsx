export default function HeroBanner() {
    return (
        <div className="p-4">
            <div className="relative w-full h-64 rounded-xl overflow-hidden shadow-lg group">
                {/* 그라데이션 오버레이 */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent z-10" />

                {/* 배경 이미지 */}
                <img
                    src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800&h=500&fit=crop"
                    alt="커뮤니티 봉사활동"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                {/* 텍스트 오버레이 */}
                <div className="absolute bottom-0 left-0 p-5 z-20 w-full">
                    <h2 className="text-white text-2xl font-bold leading-tight mb-2">
                        어반 유니온,<br />우리 아파트의<br />따뜻한 연결고리
                    </h2>
                    <button className="mt-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white text-sm font-semibold rounded-lg shadow-sm backdrop-blur-sm transition-colors">
                        자세히 보기
                    </button>
                </div>
            </div>
        </div>
    )
}
