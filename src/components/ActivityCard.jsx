import StatusBadge from './StatusBadge'

/**
 * 날짜를 한국어 형식으로 변환
 */
function formatDateKR(dateStr) {
    if (!dateStr) return ''
    const date = new Date(dateStr + 'T00:00:00')
    const month = date.getMonth() + 1
    const day = date.getDate()
    const weekdays = ['일', '월', '화', '수', '목', '금', '토']
    const weekday = weekdays[date.getDay()]
    return `${month}월 ${day}일 (${weekday})`
}

export default function ActivityCard({ activity, displayStatus, onCardClick }) {
    const status = displayStatus || activity.status
    const isEnded = status === '종료'

    return (
        <div
            className={`
        bg-white rounded-xl overflow-hidden shadow-card
        border border-slate-100 cursor-pointer
        transition-all duration-200 hover:shadow-md active:scale-[0.98]
        ${isEnded ? 'opacity-75 grayscale-[0.4]' : ''}
      `}
            onClick={() => onCardClick?.({ ...activity, status })}
        >
            {/* 썸네일 이미지 */}
            <div className="relative aspect-video w-full overflow-hidden">
                <img
                    src={activity.thumbnail_url}
                    alt={activity.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    loading="lazy"
                />
                {/* 상태 뱃지 */}
                <div className="absolute top-3 left-3">
                    <StatusBadge status={status} />
                </div>
            </div>

            {/* 카드 정보 */}
            <div className="p-5">
                <h3 className="text-xl font-bold text-slate-900 leading-tight mb-2">
                    {activity.title}
                </h3>

                <div className="flex flex-col gap-1.5 mb-4">
                    <div className="flex items-center text-slate-500 text-sm font-medium">
                        <span className="material-symbols-outlined text-lg mr-1.5">
                            calendar_today
                        </span>
                        {formatDateKR(activity.activity_date)}
                    </div>
                    {activity.location && (
                        <div className="flex items-center text-slate-500 text-sm font-medium">
                            <span className="material-symbols-outlined text-lg mr-1.5">
                                location_on
                            </span>
                            {activity.location}
                        </div>
                    )}
                </div>

                {/* CTA 버튼 */}
                <div className="flex items-center justify-end border-t border-slate-100 pt-4">
                    {isEnded ? (
                        <button
                            className="w-full bg-slate-300 text-slate-500 font-bold py-3 px-4 rounded-lg text-sm flex items-center justify-center cursor-not-allowed"
                            disabled
                        >
                            모집 마감
                        </button>
                    ) : (
                        <button className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3 px-4 rounded-lg text-sm flex items-center justify-center transition-colors shadow-sm">
                            활동 알아보기
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}
