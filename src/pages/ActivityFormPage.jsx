import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'

const statusOptions = ['모집중', '마감임박', '종료']

export default function ActivityFormPage() {
    const navigate = useNavigate()
    const { id } = useParams()
    const isEditMode = Boolean(id)

    const [form, setForm] = useState({
        title: '',
        description: '',
        thumbnail_url: '',
        apply_start_date: '',
        apply_end_date: '',
        activity_date: '',
        location: '',
        form_link: '',
        status: '모집중',
    })

    const [thumbnailPreview, setThumbnailPreview] = useState(null)
    const [saving, setSaving] = useState(false)

    // 수정 모드일 때 기존 데이터 로드
    useEffect(() => {
        if (isEditMode) {
            fetchActivity()
        }
    }, [id, isEditMode])

    const fetchActivity = async () => {
        const { data, error } = await supabase
            .from('activities')
            .select('*')
            .eq('id', id)
            .single()

        if (error) {
            console.error('활동 로딩 실패:', error)
            alert('활동을 찾을 수 없습니다.')
            navigate('/admin/dashboard')
            return
        }

        setForm({
            title: data.title || '',
            description: data.description || '',
            thumbnail_url: data.thumbnail_url || '',
            apply_start_date: data.apply_start_date || '',
            apply_end_date: data.apply_end_date || '',
            activity_date: data.activity_date || '',
            location: data.location || '',
            form_link: data.form_link || '',
            status: data.status || '모집중',
        })
        setThumbnailPreview(data.thumbnail_url)
    }

    const handleChange = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }))
    }

    const handleImageChange = (e) => {
        const file = e.target.files?.[0]
        if (file) {
            const reader = new FileReader()
            reader.onloadend = () => {
                setThumbnailPreview(reader.result)
                // 이미지는 URL로 저장 (Supabase Storage 연동 시 업로드 로직 추가 가능)
                handleChange('thumbnail_url', reader.result)
            }
            reader.readAsDataURL(file)
        }
    }

    const handleSave = async () => {
        if (!form.title.trim()) {
            alert('활동 제목을 입력해주세요.')
            return
        }

        setSaving(true)

        if (isEditMode) {
            // UPDATE
            const { error } = await supabase
                .from('activities')
                .update({
                    title: form.title,
                    description: form.description,
                    thumbnail_url: form.thumbnail_url,
                    apply_start_date: form.apply_start_date || null,
                    apply_end_date: form.apply_end_date || null,
                    activity_date: form.activity_date || null,
                    location: form.location,
                    form_link: form.form_link,
                    status: form.status,
                })
                .eq('id', id)

            if (error) {
                console.error('수정 실패:', error)
                alert('수정에 실패했습니다.')
                setSaving(false)
                return
            }
            alert('활동이 수정되었습니다.')
        } else {
            // INSERT
            const { error } = await supabase
                .from('activities')
                .insert({
                    title: form.title,
                    description: form.description,
                    thumbnail_url: form.thumbnail_url,
                    apply_start_date: form.apply_start_date || null,
                    apply_end_date: form.apply_end_date || null,
                    activity_date: form.activity_date || null,
                    location: form.location,
                    form_link: form.form_link,
                    status: form.status,
                })

            if (error) {
                console.error('등록 실패:', error)
                alert('등록에 실패했습니다.')
                setSaving(false)
                return
            }
            alert('활동이 등록되었습니다.')
        }

        setSaving(false)
        navigate('/admin/dashboard')
    }

    const handleDelete = async () => {
        if (window.confirm('이 활동을 삭제하시겠습니까?')) {
            const { error } = await supabase
                .from('activities')
                .delete()
                .eq('id', id)

            if (error) {
                console.error('삭제 실패:', error)
                alert('삭제에 실패했습니다.')
                return
            }
            navigate('/admin/dashboard')
        }
    }

    return (
        <>
            {/* 헤더 */}
            <header className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-bg-light/95 backdrop-blur-sm border-b border-primary/10">
                <button
                    onClick={() => navigate(-1)}
                    aria-label="뒤로가기"
                    className="flex size-10 shrink-0 items-center justify-center rounded-full text-slate-900 hover:bg-primary/10 transition-colors"
                >
                    <span className="material-symbols-outlined text-2xl">arrow_back</span>
                </button>
                <h1 className="text-lg font-bold leading-tight tracking-tight truncate flex-1 text-center px-2">
                    {isEditMode ? '활동 수정' : '새 활동 등록'}
                </h1>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex h-10 items-center justify-center px-2 text-warm-orange text-base font-bold leading-normal tracking-wide hover:opacity-80 transition-opacity disabled:opacity-50"
                >
                    {saving ? (
                        <span className="animate-spin material-symbols-outlined text-xl">progress_activity</span>
                    ) : (
                        '저장'
                    )}
                </button>
            </header>

            {/* 폼 */}
            <main className="flex-1 overflow-y-auto px-4 pb-12 pt-4">
                {/* 이미지 업로드 */}
                <div className="mb-8">
                    <label className="relative w-full aspect-[16/9] flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 hover:bg-primary/10 transition-colors cursor-pointer group overflow-hidden">
                        {thumbnailPreview ? (
                            <img
                                src={thumbnailPreview}
                                alt="썸네일 미리보기"
                                className="w-full h-full object-cover absolute inset-0"
                            />
                        ) : (
                            <>
                                <div className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary mb-3 group-hover:scale-110 transition-transform">
                                    <span className="material-symbols-outlined text-3xl">
                                        add_a_photo
                                    </span>
                                </div>
                                <p className="text-slate-600 text-sm font-medium">사진 등록</p>
                                <p className="text-slate-400 text-xs mt-1">16:9 비율 권장</p>
                            </>
                        )}
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="hidden"
                        />
                    </label>
                </div>

                {/* 상태 선택 */}
                <section className="mb-8">
                    <h3 className="text-slate-900 text-base font-bold mb-3 px-1">
                        상태 선택
                    </h3>
                    <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar -mx-4 px-4">
                        {statusOptions.map((status) => (
                            <button
                                key={status}
                                onClick={() => handleChange('status', status)}
                                className={`
                  flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-full px-5 transition-all
                  ${form.status === status
                                        ? 'bg-primary text-white shadow-sm shadow-primary/20'
                                        : 'bg-white border border-primary/20 text-slate-600 hover:border-primary/50'
                                    }
                `}
                            >
                                <span className="text-sm font-semibold">{status}</span>
                            </button>
                        ))}
                    </div>
                </section>

                {/* 입력 필드 */}
                <div className="flex flex-col gap-6">
                    {/* 제목 */}
                    <div className="flex flex-col gap-2">
                        <label
                            htmlFor="title"
                            className="text-slate-900 text-sm font-bold ml-1"
                        >
                            활동 제목
                        </label>
                        <input
                            id="title"
                            type="text"
                            value={form.title}
                            onChange={(e) => handleChange('title', e.target.value)}
                            placeholder="예: 마을 정원 가꾸기"
                            className="w-full rounded-xl border border-primary/20 bg-white px-4 py-3.5 text-lg font-semibold text-slate-900 placeholder:text-slate-400 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-shadow"
                        />
                    </div>

                    {/* 신청 기간 */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-2">
                            <label
                                htmlFor="apply_start"
                                className="text-slate-900 text-sm font-medium ml-1"
                            >
                                신청 시작일
                            </label>
                            <div className="relative">
                                <input
                                    id="apply_start"
                                    type="date"
                                    value={form.apply_start_date}
                                    onChange={(e) =>
                                        handleChange('apply_start_date', e.target.value)
                                    }
                                    className="w-full rounded-xl border border-primary/20 bg-white pl-10 pr-4 py-3 text-base text-slate-900 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-shadow"
                                />
                                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-primary pointer-events-none">
                                    <span className="material-symbols-outlined text-[20px]">
                                        calendar_today
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col gap-2">
                            <label
                                htmlFor="apply_end"
                                className="text-slate-900 text-sm font-medium ml-1"
                            >
                                신청 마감일
                            </label>
                            <div className="relative">
                                <input
                                    id="apply_end"
                                    type="date"
                                    value={form.apply_end_date}
                                    onChange={(e) =>
                                        handleChange('apply_end_date', e.target.value)
                                    }
                                    className="w-full rounded-xl border border-primary/20 bg-white pl-10 pr-4 py-3 text-base text-slate-900 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-shadow"
                                />
                                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-primary pointer-events-none">
                                    <span className="material-symbols-outlined text-[20px]">
                                        calendar_today
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 활동 일시 */}
                    <div className="flex flex-col gap-2">
                        <label
                            htmlFor="activity_date"
                            className="text-slate-900 text-sm font-medium ml-1"
                        >
                            활동 일자
                        </label>
                        <div className="relative">
                            <input
                                id="activity_date"
                                type="date"
                                value={form.activity_date}
                                onChange={(e) => handleChange('activity_date', e.target.value)}
                                className="w-full rounded-xl border border-primary/20 bg-white pl-10 pr-4 py-3 text-base text-slate-900 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-shadow"
                            />
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-primary pointer-events-none">
                                <span className="material-symbols-outlined text-[20px]">
                                    schedule
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* 장소 */}
                    <div className="flex flex-col gap-2">
                        <label
                            htmlFor="location"
                            className="text-slate-900 text-sm font-medium ml-1"
                        >
                            활동 장소
                        </label>
                        <div className="relative">
                            <input
                                id="location"
                                type="text"
                                value={form.location}
                                onChange={(e) => handleChange('location', e.target.value)}
                                placeholder="예: 아파트 중앙 화단"
                                className="w-full rounded-xl border border-primary/20 bg-white pl-10 pr-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-shadow"
                            />
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-primary pointer-events-none">
                                <span className="material-symbols-outlined text-[20px]">
                                    location_on
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* 신청 폼 링크 */}
                    <div className="flex flex-col gap-2">
                        <label
                            htmlFor="form_link"
                            className="text-slate-900 text-sm font-medium ml-1"
                        >
                            신청 폼 링크
                        </label>
                        <div className="relative">
                            <div className="absolute left-3 top-3.5 text-slate-400 pointer-events-none">
                                <span className="material-symbols-outlined text-[20px]">
                                    link
                                </span>
                            </div>
                            <input
                                id="form_link"
                                type="url"
                                value={form.form_link}
                                onChange={(e) => handleChange('form_link', e.target.value)}
                                placeholder="https://forms.gle/..."
                                className="w-full rounded-xl border border-primary/20 bg-white pl-10 pr-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-shadow"
                            />
                        </div>
                        <p className="text-xs text-slate-500 px-1">
                            외부 자원봉사 신청 양식 링크를 입력하세요.
                        </p>
                    </div>

                    {/* 상세 설명 */}
                    <div className="flex flex-col gap-2">
                        <label
                            htmlFor="description"
                            className="text-slate-900 text-sm font-bold ml-1"
                        >
                            활동 상세 설명
                        </label>
                        <textarea
                            id="description"
                            value={form.description}
                            onChange={(e) => handleChange('description', e.target.value)}
                            placeholder="활동 내용, 준비물 등 중요한 세부 사항을 적어주세요..."
                            rows={6}
                            className="w-full rounded-xl border border-primary/20 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-shadow resize-none"
                        />
                    </div>
                </div>

                {/* 삭제 버튼 (수정 모드일 때만) */}
                {isEditMode && (
                    <div className="mt-10 mb-6 flex justify-center">
                        <button
                            onClick={handleDelete}
                            className="group flex items-center justify-center gap-2 px-6 py-2 rounded-lg hover:bg-red-50 transition-colors"
                        >
                            <span className="material-symbols-outlined text-red-600 text-xl group-hover:scale-110 transition-transform">
                                delete
                            </span>
                            <span className="text-red-600 font-bold text-base">
                                이 활동 삭제하기
                            </span>
                        </button>
                    </div>
                )}
            </main>
        </>
    )
}
