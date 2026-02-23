import { useState, useEffect } from 'react'
import HeroBanner from '../components/HeroBanner'
import ActivityCard from '../components/ActivityCard'
import ActivityDetailSheet from '../components/ActivityDetailSheet'
import { supabase } from '../lib/supabase'

/**
 * 날짜 기반으로 표시 상태를 계산
 * - activity_date < 오늘 → 종료
 * - apply_end_date < 오늘 → 모집종료
 * - apply_end_date까지 3일 이내 → 마감임박
 * - 그 외 → 모집중
 */
function getComputedStatus(activity) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // 활동일이 지나면 종료
    if (activity.activity_date) {
        const actDate = new Date(activity.activity_date + 'T00:00:00')
        if (actDate < today) return '종료'
    }

    // 신청 마감일이 지나면 모집종료
    if (activity.apply_end_date) {
        const endDate = new Date(activity.apply_end_date + 'T00:00:00')
        if (endDate < today) return '모집종료'

        // 마감 3일 이내
        const daysLeft = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24))
        if (daysLeft <= 3) return '마감임박'
    }

    return '모집중'
}

/**
 * 날짜를 한국어 형식으로 변환
 * 예: "2026-03-25" → "3월 25일 (수)"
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

export default function HomePage() {
    const [selectedActivity, setSelectedActivity] = useState(null)
    const [activities, setActivities] = useState([])
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState('active') // 'active' | 'ended'

    useEffect(() => {
        fetchActivities()
    }, [])

    const fetchActivities = async () => {
        setLoading(true)
        const { data, error } = await supabase
            .from('activities')
            .select('*')
            .order('created_at', { ascending: false })

        if (error) {
            console.error('활동 목록 로딩 실패:', error)
        } else {
            setActivities(data)
        }
        setLoading(false)
    }

    // 날짜 기반 상태를 적용한 활동 목록
    const enrichedActivities = activities.map((a) => ({
        ...a,
        computedStatus: getComputedStatus(a),
        formattedDate: formatDateKR(a.activity_date),
    }))

    const activeActivities = enrichedActivities.filter((a) => a.computedStatus !== '종료')
    const endedActivities = enrichedActivities.filter((a) => a.computedStatus === '종료')

    const displayActivities = activeTab === 'active' ? activeActivities : endedActivities

    return (
        <>
            {/* 헤더 */}
            <header className="bg-urban-blue px-5 py-4 flex items-center sticky top-0 z-50">
                <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-white text-3xl">
                        volunteer_activism
                    </span>
                    <h1 className="text-white text-xl font-bold tracking-tight">
                        어반 유니온
                    </h1>
                </div>
            </header>

            {/* 메인 콘텐츠 */}
            <main className="flex-1 overflow-y-auto no-scrollbar pb-8">
                <HeroBanner />

                {/* 탭 버튼 */}
                <div className="flex gap-2 px-4 py-3">
                    <button
                        onClick={() => setActiveTab('active')}
                        className={`
                            flex-1 py-3 rounded-xl text-sm font-bold transition-all
                            ${activeTab === 'active'
                                ? 'bg-primary text-white shadow-md shadow-blue-500/25'
                                : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'
                            }
                        `}
                    >
                        <span className="flex items-center justify-center gap-1.5">
                            <span className="material-symbols-outlined text-lg">campaign</span>
                            진행 중
                            <span className={`text-xs font-bold rounded-full px-1.5 py-0.5 ${activeTab === 'active' ? 'bg-white/20' : 'bg-slate-100'}`}>
                                {activeActivities.length}
                            </span>
                        </span>
                    </button>
                    <button
                        onClick={() => setActiveTab('ended')}
                        className={`
                            flex-1 py-3 rounded-xl text-sm font-bold transition-all
                            ${activeTab === 'ended'
                                ? 'bg-slate-700 text-white shadow-md shadow-slate-500/25'
                                : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'
                            }
                        `}
                    >
                        <span className="flex items-center justify-center gap-1.5">
                            <span className="material-symbols-outlined text-lg">history</span>
                            종료
                            <span className={`text-xs font-bold rounded-full px-1.5 py-0.5 ${activeTab === 'ended' ? 'bg-white/20' : 'bg-slate-100'}`}>
                                {endedActivities.length}
                            </span>
                        </span>
                    </button>
                </div>

                {/* 활동 카드 목록 */}
                <div className="flex flex-col gap-6 px-4 pb-8">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-16 gap-3">
                            <span className="material-symbols-outlined text-4xl text-primary animate-spin">
                                progress_activity
                            </span>
                            <p className="text-slate-400 text-sm">활동을 불러오는 중...</p>
                        </div>
                    ) : displayActivities.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 gap-3">
                            <span className="material-symbols-outlined text-4xl text-slate-300">
                                {activeTab === 'active' ? 'inbox' : 'history'}
                            </span>
                            <p className="text-slate-400 text-sm">
                                {activeTab === 'active'
                                    ? '진행 중인 활동이 없습니다.'
                                    : '종료된 활동이 없습니다.'
                                }
                            </p>
                        </div>
                    ) : (
                        displayActivities.map((activity) => (
                            <ActivityCard
                                key={activity.id}
                                activity={activity}
                                displayStatus={activity.computedStatus}
                                onCardClick={setSelectedActivity}
                            />
                        ))
                    )}
                </div>
            </main>

            {/* 바텀 시트 */}
            {selectedActivity && (
                <ActivityDetailSheet
                    activity={{
                        ...selectedActivity,
                        status: selectedActivity.computedStatus || selectedActivity.status,
                    }}
                    onClose={() => setSelectedActivity(null)}
                />
            )}
        </>
    )
}
