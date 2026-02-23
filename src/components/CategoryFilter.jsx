const categories = [
    { id: 'all', label: '전체', emoji: '' },
    { id: 'environment', label: '환경', emoji: '🌱' },
    { id: 'sharing', label: '나눔', emoji: '🤝' },
    { id: 'health', label: '건강', emoji: '🧘' },
    { id: 'education', label: '교육', emoji: '📚' },
]

export default function CategoryFilter({ selected = 'all', onSelect }) {
    return (
        <div className="w-full overflow-x-auto no-scrollbar pl-4 py-4 mb-2">
            <div className="flex gap-3 pr-4">
                {categories.map((cat) => (
                    <button
                        key={cat.id}
                        onClick={() => onSelect?.(cat.id)}
                        className={`
              shrink-0 px-5 py-2.5 rounded-full text-base font-semibold
              whitespace-nowrap transition-all active:scale-95
              ${selected === cat.id
                                ? 'bg-urban-blue text-white shadow-md'
                                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                            }
            `}
                    >
                        {cat.label} {cat.emoji}
                    </button>
                ))}
            </div>
        </div>
    )
}
