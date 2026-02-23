import { useEffect } from 'react'
import StatusBadge from './StatusBadge'

function formatDateKR(dateStr) {
    if (!dateStr) return ''
    const date = new Date(dateStr + 'T00:00:00')
    const month = date.getMonth() + 1
    const day = date.getDate()
    const weekdays = ['일', '월', '화', '수', '목', '금', '토']
    const weekday = weekdays[date.getDay()]
    return `${month}월 ${day}일 (${weekday})`
}

export default function ActivityDetailSheet({ activity, onClose }) {
    const isEnded = activity?.status === '종료'

    // 바텀 시트 열릴 때 배경 스크롤 방지
    useEffect(() => {
        document.body.style.overflow = 'hidden'
        return () => {
            document.body.style.overflow = ''
        }
    }, [])

    if (!activity) return null

    const handleApply = () => {
        if (activity.form_link) {
            window.open(activity.form_link, '_blank', 'noopener,noreferrer')
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
            {/* 백드롭 */}
            <div
                className="absolute inset-0 bg-black/40 animate-fade-in"
                onClick={onClose}
            />

            {/* 바텀 시트 */}
            <div className="relative w-full max-w-md h-[90vh] flex flex-col justify-end z-10">
                <div className="w-full bg-bg-light rounded-t-2xl flex flex-col h-[85vh] shadow-sheet relative overflow-hidden animate-slide-up">
                    {/* 드래그 핸들 */}
                    <div className="w-full flex justify-center pt-3 pb-1 shrink-0 bg-bg-light z-10">
                        <div className="h-1.5 w-12 rounded-full bg-stone-300" />
                    </div>

                    {/* 닫기 버튼 */}
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 z-20 size-10 flex items-center justify-center rounded-full bg-white/80 backdrop-blur-sm text-stone-600 hover:bg-white transition-colors shadow-sm"
                    >
                        <span className="material-symbols-outlined text-xl">close</span>
                    </button>

                    {/* 스크롤 콘텐츠 */}
                    <div className="flex-1 overflow-y-auto no-scrollbar pb-28">
                        {/* 썸네일 */}
                        <div className="px-4 mt-2">
                            <div className="w-full aspect-video rounded-xl bg-gray-200 overflow-hidden relative shadow-sm">
                                <img
                                    src={activity.thumbnail_url}
                                    alt={activity.title}
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
                            </div>
                        </div>

                        {/* 헤더 정보 */}
                        <div className="px-6 pt-6 pb-2">
                            <div className="flex flex-wrap items-center gap-3 mb-2">
                                <StatusBadge status={activity.status} />
                                {!isEnded && (
                                    <span className="inline-flex items-center gap-1 text-xs text-stone-500 font-medium">
                                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                                        신청 가능
                                    </span>
                                )}
                            </div>
                            <h1 className="text-2xl font-bold text-slate-900 leading-tight mb-1">
                                {activity.title}
                            </h1>
                            <p className="text-stone-500 text-sm">주최: 어반 유니온</p>
                        </div>

                        {/* 일정 정보 카드 */}
                        <div className="px-4 mt-4">
                            <div className="bg-white rounded-xl p-4 shadow-sm border border-stone-100 flex flex-col gap-5">
                                {/* 신청 기간 */}
                                <div className="flex items-start gap-4">
                                    <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-primary">
                                        <span className="material-symbols-outlined">date_range</span>
                                    </div>
                                    <div className="flex-1 pt-0.5">
                                        <p className="text-xs text-stone-400 font-medium uppercase tracking-wider mb-0.5">
                                            신청 기간
                                        </p>
                                        <p className="text-slate-800 font-medium text-sm">
                                            {activity.apply_start_date} ~ {activity.apply_end_date}
                                        </p>
                                    </div>
                                </div>

                                {/* 활동 일시 */}
                                <div className="flex items-start gap-4">
                                    <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-primary">
                                        <span className="material-symbols-outlined">schedule</span>
                                    </div>
                                    <div className="flex-1 pt-0.5">
                                        <p className="text-xs text-stone-400 font-medium uppercase tracking-wider mb-0.5">
                                            활동 일시
                                        </p>
                                        <p className="text-slate-800 font-medium text-sm">
                                            {formatDateKR(activity.activity_date)}
                                        </p>
                                    </div>
                                </div>

                                {/* 장소 */}
                                {activity.location && (
                                    <div className="flex items-start gap-4">
                                        <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-primary">
                                            <span className="material-symbols-outlined">location_on</span>
                                        </div>
                                        <div className="flex-1 pt-0.5">
                                            <p className="text-xs text-stone-400 font-medium uppercase tracking-wider mb-0.5">
                                                장소
                                            </p>
                                            <p className="text-slate-800 font-medium text-sm">
                                                {activity.location}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* 활동 상세 설명 */}
                        <div className="px-6 mt-8 mb-6">
                            <h3 className="text-lg font-bold text-slate-900 mb-3">활동 상세</h3>
                            <div className="text-stone-600 leading-relaxed text-sm space-y-3">
                                {activity.description.split('\n').map((paragraph, i) => (
                                    <p key={i}>{paragraph}</p>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* 하단 고정 CTA */}
                    <div className="absolute bottom-0 left-0 w-full bg-bg-light/95 backdrop-blur-md border-t border-stone-100 p-4 pb-8 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-30">
                        <div className="flex justify-between items-center px-1">
                            <div className="flex flex-col">
                                <span className="text-xs text-stone-500 font-medium uppercase">
                                    봉사활동
                                </span>
                                <span className="text-slate-900 font-bold text-lg">어반 유니온</span>
                            </div>
                            {isEnded ? (
                                <button
                                    className="flex-1 ml-6 bg-slate-300 text-slate-500 font-semibold text-base py-3.5 px-8 rounded-lg cursor-not-allowed"
                                    disabled
                                >
                                    모집 마감
                                </button>
                            ) : (
                                <button
                                    onClick={handleApply}
                                    className="flex-1 ml-6 bg-primary hover:bg-blue-700 text-white font-semibold text-base py-3.5 px-8 rounded-lg shadow-lg shadow-blue-500/30 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                                >
                                    <span>지금 신청하기</span>
                                    <span className="material-symbols-outlined text-[20px]">
                                        open_in_new
                                    </span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
