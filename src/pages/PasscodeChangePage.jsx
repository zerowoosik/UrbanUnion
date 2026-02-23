import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { hashPasscode, generatePasscode, formatPasscode } from '../lib/crypto'

export default function PasscodeChangePage() {
    const navigate = useNavigate()
    const [currentPasscode, setCurrentPasscode] = useState('')
    const [newPasscode, setNewPasscode] = useState('')
    const [step, setStep] = useState('verify') // 'verify' | 'result'
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [copied, setCopied] = useState(false)

    // 현재 패스코드 확인
    const handleVerify = async (e) => {
        e.preventDefault()
        if (!currentPasscode) return
        setError('')
        setLoading(true)

        try {
            const inputHash = await hashPasscode(currentPasscode)

            const { data, error: fetchError } = await supabase
                .from('admin_settings')
                .select('passcode_hash')
                .eq('id', 1)
                .single()

            if (fetchError) {
                setError('서버 연결에 실패했습니다.')
                setLoading(false)
                return
            }

            if (inputHash !== data.passcode_hash) {
                setError('현재 패스코드가 올바르지 않습니다.')
                setLoading(false)
                return
            }

            // 새 패스코드 생성
            const generated = generatePasscode()
            setNewPasscode(generated)

            // 해시하여 DB에 저장
            const newHash = await hashPasscode(generated)
            const { error: updateError } = await supabase
                .from('admin_settings')
                .update({
                    passcode_hash: newHash,
                    updated_at: new Date().toISOString(),
                })
                .eq('id', 1)

            if (updateError) {
                console.error('패스코드 업데이트 실패:', updateError)
                setError('패스코드 변경에 실패했습니다.')
                setLoading(false)
                return
            }

            setStep('result')
        } catch (err) {
            console.error('오류:', err)
            setError('오류가 발생했습니다.')
        }

        setLoading(false)
    }

    // 클립보드에 복사
    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(newPasscode)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch {
            // fallback
            const textarea = document.createElement('textarea')
            textarea.value = newPasscode
            document.body.appendChild(textarea)
            textarea.select()
            document.execCommand('copy')
            document.body.removeChild(textarea)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        }
    }

    // 완료 → 로그아웃 후 로그인 페이지로
    const handleFinish = () => {
        localStorage.removeItem('urbanunion_admin')
        navigate('/admin')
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
                    패스코드 변경
                </h1>
                <div className="w-10" />
            </header>

            <main className="flex-1 flex flex-col items-center px-6 pt-12 pb-8">
                {step === 'verify' ? (
                    /* ===== 1단계: 현재 패스코드 확인 ===== */
                    <div className="w-full max-w-sm flex flex-col items-center">
                        <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mb-8">
                            <span className="material-symbols-outlined text-amber-500 text-4xl">
                                shield_lock
                            </span>
                        </div>

                        <h2 className="text-xl font-bold text-slate-900 mb-2 text-center">
                            현재 패스코드를 입력하세요
                        </h2>
                        <p className="text-slate-500 text-sm text-center mb-8">
                            보안을 위해 현재 패스코드 확인이 필요합니다.
                        </p>

                        <form onSubmit={handleVerify} className="w-full">
                            <div className="relative">
                                <input
                                    type="password"
                                    value={currentPasscode}
                                    onChange={(e) => setCurrentPasscode(e.target.value)}
                                    className="w-full h-14 pl-4 pr-12 text-lg rounded-xl border-2 border-slate-200 focus:border-primary focus:ring-0 transition-colors bg-slate-50 text-slate-900 placeholder:text-slate-400 outline-none"
                                    placeholder="현재 패스코드"
                                    autoFocus
                                />
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                                    <span className="material-symbols-outlined text-xl">key</span>
                                </div>
                            </div>

                            {error && (
                                <p className="mt-3 text-center text-red-500 text-sm font-medium">
                                    {error}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={loading || !currentPasscode}
                                className="w-full mt-6 h-14 bg-primary hover:bg-blue-700 active:bg-blue-800 text-white text-lg font-bold rounded-xl shadow-lg shadow-blue-500/30 transition-all transform active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <span className="animate-spin material-symbols-outlined">progress_activity</span>
                                ) : (
                                    <>
                                        새 패스코드 생성
                                        <span className="material-symbols-outlined">autorenew</span>
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                ) : (
                    /* ===== 2단계: 새 패스코드 표시 ===== */
                    <div className="w-full max-w-sm flex flex-col items-center">
                        <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-8">
                            <span className="material-symbols-outlined text-green-500 text-4xl">
                                check_circle
                            </span>
                        </div>

                        <h2 className="text-xl font-bold text-slate-900 mb-2 text-center">
                            새 패스코드가 생성되었습니다
                        </h2>
                        <p className="text-slate-500 text-sm text-center mb-8">
                            아래 패스코드를 안전한 곳에 보관하세요.<br />
                            이 화면을 벗어나면 다시 확인할 수 없습니다.
                        </p>

                        {/* 패스코드 표시 카드 */}
                        <div className="w-full bg-slate-900 rounded-2xl p-6 mb-6 shadow-xl">
                            <p className="text-slate-400 text-xs font-medium uppercase tracking-widest mb-3">
                                New Passcode
                            </p>
                            <p className="text-white text-2xl font-mono font-bold tracking-[0.2em] text-center">
                                {formatPasscode(newPasscode)}
                            </p>
                        </div>

                        {/* 복사 버튼 */}
                        <button
                            onClick={handleCopy}
                            className={`
                                w-full h-12 rounded-xl font-bold text-base flex items-center justify-center gap-2 transition-all
                                ${copied
                                    ? 'bg-green-100 text-green-700 border-2 border-green-300'
                                    : 'bg-white text-slate-700 border-2 border-slate-200 hover:border-primary hover:text-primary'
                                }
                            `}
                        >
                            <span className="material-symbols-outlined text-xl">
                                {copied ? 'check' : 'content_copy'}
                            </span>
                            {copied ? '복사되었습니다!' : '패스코드 복사'}
                        </button>

                        {/* 경고 */}
                        <div className="mt-6 w-full bg-amber-50 border border-amber-200 rounded-xl p-4">
                            <div className="flex items-start gap-2">
                                <span className="material-symbols-outlined text-amber-600 text-xl shrink-0 mt-0.5">
                                    warning
                                </span>
                                <p className="text-amber-800 text-sm leading-relaxed">
                                    패스코드 변경 후 현재 세션이 로그아웃됩니다.
                                    새 패스코드로 다시 로그인해주세요.
                                </p>
                            </div>
                        </div>

                        {/* 완료 버튼 */}
                        <button
                            onClick={handleFinish}
                            className="w-full mt-6 h-14 bg-primary hover:bg-blue-700 active:bg-blue-800 text-white text-lg font-bold rounded-xl shadow-lg shadow-blue-500/30 transition-all transform active:scale-[0.98] flex items-center justify-center gap-2"
                        >
                            확인 및 로그아웃
                            <span className="material-symbols-outlined">logout</span>
                        </button>
                    </div>
                )}
            </main>
        </>
    )
}
