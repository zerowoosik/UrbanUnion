import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function formatDateKR(dateStr) {
    if (!dateStr) return ''
    const date = new Date(dateStr + 'T00:00:00')
    const month = date.getMonth() + 1
    const day = date.getDate()
    const weekdays = ['일', '월', '화', '수', '목', '금', '토']
    const weekday = weekdays[date.getDay()]
    return `${month}월 ${day}일 (${weekday})`
}

function getComputedStatus(activity) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (activity.activity_date) {
        const actDate = new Date(activity.activity_date + 'T00:00:00')
        if (actDate < today) return '종료'
    }

    if (activity.apply_end_date) {
        const endDate = new Date(activity.apply_end_date + 'T00:00:00')
        if (endDate < today) return '모집종료'

        const daysLeft = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24))
        if (daysLeft <= 3) return '마감임박'
    }

    return '모집중'
}

export default function AdminDashboardPage() {
    const navigate = useNavigate()
    const [activities, setActivities] = useState([])
    const [loading, setLoading] = useState(true)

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
            setActivities(data.map((a) => ({ ...a, computedStatus: getComputedStatus(a) })))
        }
        setLoading(false)
    }

    const activeCount = activities.filter((a) => a.computedStatus !== '종료').length
    const endedCount = activities.filter((a) => a.computedStatus === '종료').length

    const handleLogout = () => {
        localStorage.removeItem('urbanunion_admin')
        navigate('/admin')
    }

    const handleDelete = async (id) => {
        if (window.confirm('이 활동을 삭제하시겠습니까?')) {
            const { error } = await supabase
                .from('activities')
                .delete()
                .eq('id', id)

            if (error) {
                console.error('삭제 실패:', error)
                alert('삭제에 실패했습니다.')
            } else {
                setActivities((prev) => prev.filter((a) => a.id !== id))
            }
        }
    }

    const getStatusBadgeClass = (status) => {
        switch (status) {
            case '모집중':
                return 'bg-blue-100 text-blue-700 ring-blue-600/20'
            case '마감임박':
                return 'bg-orange-100 text-orange-700 ring-orange-600/20'
            case '모집종료':
                return 'bg-slate-100 text-slate-600 ring-slate-500/10'
            case '종료':
                return 'bg-gray-100 text-gray-600 ring-gray-500/10'
            default:
                return 'bg-gray-100 text-gray-600 ring-gray-500/10'
        }
    }

    return (
        <>
            {/* 헤더 */}
            <header className="sticky top-0 z-50 w-full bg-bg-light/95 backdrop-blur-md border-b border-primary/10 px-4 py-3 pb-2">
                <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => navigate('/')}
                            className="flex items-center justify-center size-9 rounded-full hover:bg-primary/10 transition-colors text-primary"
                            aria-label="홈으로"
                        >
                            <span className="material-symbols-outlined text-[22px]">home</span>
                        </button>
                        <h1 className="text-xl font-bold tracking-tight text-primary">
                            어반 유니온 관리자
                        </h1>
                    </div>
                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => navigate('/admin/passcode')}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-full hover:bg-primary/10 transition-colors text-slate-500 text-sm font-semibold"
                            aria-label="패스코드 변경"
                        >
                            <span className="material-symbols-outlined text-[20px]">
                                key
                            </span>
                        </button>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-full hover:bg-primary/10 transition-colors text-slate-500 text-sm font-semibold"
                        >
                            <span className="material-symbols-outlined text-[20px]">
                                logout
                            </span>
                            <span>로그아웃</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* 메인 */}
            <main className="flex-1 w-full p-4 pb-24 flex flex-col gap-4 overflow-y-auto">
                {/* 통계 카드 */}
                <div className="grid grid-cols-2 gap-3 mb-2">
                    <div className="bg-white p-3 rounded-xl shadow-card border border-primary/5">
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                            진행 중인 활동
                        </p>
                        <p className="text-2xl font-bold text-primary mt-1">{activeCount}</p>
                    </div>
                    <div className="bg-white p-3 rounded-xl shadow-card border border-primary/5">
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                            종료된 활동
                        </p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">{endedCount}</p>
                    </div>
                </div>

                {/* 섹션 헤더 */}
                <div className="flex items-center justify-between px-1">
                    <h2 className="text-lg font-semibold text-slate-900">활동 목록</h2>
                </div>

                {/* 로딩 상태 */}
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-16 gap-3">
                        <span className="material-symbols-outlined text-4xl text-primary animate-spin">
                            progress_activity
                        </span>
                        <p className="text-slate-400 text-sm">활동을 불러오는 중...</p>
                    </div>
                ) : activities.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 gap-3">
                        <span className="material-symbols-outlined text-4xl text-slate-300">
                            inbox
                        </span>
                        <p className="text-slate-400 text-sm">등록된 활동이 없습니다.</p>
                    </div>
                ) : (
                    /* 활동 카드 리스트 */
                    activities.map((activity) => (
                        <div
                            key={activity.id}
                            className={`
              group relative flex bg-white p-3 rounded-xl shadow-card
              border border-primary/10 transition-all hover:shadow-md
              ${activity.computedStatus === '종료' ? 'opacity-80' : ''}
            `}
                        >
                            <div className="flex flex-1 gap-3 items-start overflow-hidden">
                                {/* 썸네일 */}
                                <div className="shrink-0 h-[80px] w-[80px] rounded-lg overflow-hidden bg-gray-200 relative">
                                    <img
                                        src={activity.thumbnail_url}
                                        alt={activity.title}
                                        className={`w-full h-full object-cover ${activity.computedStatus === '종료' ? 'grayscale' : ''}`}
                                    />
                                </div>

                                {/* 정보 */}
                                <div className="flex flex-col justify-center min-w-0 h-full py-0.5">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span
                                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${getStatusBadgeClass(activity.computedStatus)}`}
                                        >
                                            {activity.computedStatus}
                                        </span>
                                    </div>
                                    <h3 className="text-base font-semibold leading-tight text-slate-900 truncate pr-2">
                                        {activity.title}
                                    </h3>
                                    <div className="flex items-center gap-1 mt-1 text-sm text-slate-500">
                                        <span className="material-symbols-outlined text-[16px]">
                                            calendar_today
                                        </span>
                                        <span className="truncate">{formatDateKR(activity.activity_date)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* 액션 버튼 */}
                            <div className="flex flex-col justify-center gap-2 ml-2 pl-2 border-l border-gray-100">
                                <button
                                    onClick={() => navigate(`/admin/edit/${activity.id}`)}
                                    aria-label="수정"
                                    className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                                >
                                    <span className="material-symbols-outlined text-[20px]">
                                        edit
                                    </span>
                                </button>
                                <button
                                    onClick={() => handleDelete(activity.id)}
                                    aria-label="삭제"
                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                    <span className="material-symbols-outlined text-[20px]">
                                        delete
                                    </span>
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </main>

            {/* FAB 버튼 */}
            <div className="absolute bottom-6 right-6 z-40">
                <button
                    onClick={() => navigate('/admin/create')}
                    className="flex items-center justify-center h-16 w-16 bg-primary text-white rounded-full shadow-fab hover:scale-105 active:scale-95 transition-transform duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                >
                    <span className="material-symbols-outlined text-4xl font-light">
                        add
                    </span>
                    <span className="sr-only">새 활동 등록</span>
                </button>
            </div>
        </>
    )
}
