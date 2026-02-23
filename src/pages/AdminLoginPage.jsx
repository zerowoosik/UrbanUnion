import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { hashPasscode } from '../lib/crypto'

export default function AdminLoginPage() {
    const [passcode, setPasscode] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    const handleLogin = async (e) => {
        e.preventDefault()
        if (!passcode) return
        setError('')
        setLoading(true)

        try {
            // 입력된 패스코드를 SHA-256 해싱
            const inputHash = await hashPasscode(passcode)

            // DB에서 저장된 해시 조회
            const { data, error: fetchError } = await supabase
                .from('admin_settings')
                .select('passcode_hash')
                .eq('id', 1)
                .single()

            if (fetchError) {
                console.error('패스코드 조회 실패:', fetchError)
                setError('서버 연결에 실패했습니다.')
                setLoading(false)
                return
            }

            // 해시 비교
            if (inputHash === data.passcode_hash) {
                localStorage.setItem('urbanunion_admin', 'true')
                navigate('/admin/dashboard')
            } else {
                setError('패스코드가 올바르지 않습니다.')
            }
        } catch (err) {
            console.error('로그인 오류:', err)
            setError('오류가 발생했습니다. 다시 시도해주세요.')
        }

        setLoading(false)
    }

    return (
        <div className="flex-1 flex flex-col p-8 bg-white">
            {/* 아이콘 */}
            <header className="flex justify-center pt-16 pb-12">
                <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center">
                    <span className="material-symbols-outlined text-primary text-5xl">
                        lock
                    </span>
                </div>
            </header>

            {/* 폼 */}
            <main className="flex-1 flex flex-col items-center w-full max-w-sm mx-auto">
                <h1 className="text-2xl font-bold text-center text-slate-900 mb-2 leading-snug">
                    관리자 패스코드를<br />입력하세요.
                </h1>
                <p className="text-slate-500 text-sm text-center mb-10">
                    관리자 권한이 필요한 서비스입니다.
                </p>

                <form onSubmit={handleLogin} className="w-full">
                    <div className="w-full relative group">
                        <input
                            type="password"
                            value={passcode}
                            onChange={(e) => setPasscode(e.target.value)}
                            className="w-full h-14 pl-4 pr-12 text-lg rounded-xl border-2 border-slate-200 focus:border-primary focus:ring-0 transition-colors bg-slate-50 text-slate-900 placeholder:text-slate-400 outline-none"
                            placeholder="비밀번호"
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
                </form>
            </main>

            {/* 접속 버튼 */}
            <footer className="mt-auto w-full pb-8">
                <button
                    onClick={handleLogin}
                    disabled={loading || !passcode}
                    className="w-full h-14 bg-primary hover:bg-blue-700 active:bg-blue-800 text-white text-lg font-bold rounded-xl shadow-lg shadow-blue-500/30 transition-all transform active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? (
                        <span className="animate-spin material-symbols-outlined">progress_activity</span>
                    ) : (
                        <>
                            접속하기
                            <span className="material-symbols-outlined">arrow_forward</span>
                        </>
                    )}
                </button>
            </footer>
        </div>
    )
}
