const statusConfig = {
    '모집중': {
        bg: 'bg-status-recruiting',
        text: 'text-white',
        label: '모집중',
    },
    '마감임박': {
        bg: 'bg-status-closing',
        text: 'text-white',
        label: '마감임박',
    },
    '모집종료': {
        bg: 'bg-slate-500',
        text: 'text-white',
        label: '모집종료',
    },
    '종료': {
        bg: 'bg-status-ended',
        text: 'text-white',
        label: '종료',
    },
}

export default function StatusBadge({ status }) {
    const config = statusConfig[status] || statusConfig['종료']

    return (
        <span
            className={`
        inline-flex items-center px-3 py-1 rounded-full
        ${config.bg} ${config.text}
        text-xs font-bold uppercase tracking-wider
        shadow-sm backdrop-blur-md bg-opacity-90
      `}
        >
            {config.label}
        </span>
    )
}
