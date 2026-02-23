export default function AnnouncementBar({ message = '📢 공지사항: 이번 주 토요일 아파트 대청소가 예정되어 있습니다!' }) {
    return (
        <div className="px-4 mb-2">
            <div className="flex items-center gap-3 bg-white border border-slate-200 p-3 rounded-lg shadow-sm">
                <div className="bg-blue-100 p-1.5 rounded-full flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-blue-600 text-xl">
                        campaign
                    </span>
                </div>
                <div className="flex-1 overflow-hidden">
                    <p className="text-slate-700 text-sm font-medium truncate">
                        {message}
                    </p>
                </div>
                <span className="material-symbols-outlined text-slate-400 text-lg">
                    chevron_right
                </span>
            </div>
        </div>
    )
}
