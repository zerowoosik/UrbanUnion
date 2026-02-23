/**
 * SHA-256 단방향 해시 유틸리티
 * Web Crypto API를 사용하여 브라우저에서 안전하게 해싱합니다.
 */
export async function hashPasscode(passcode) {
    const encoder = new TextEncoder()
    const data = encoder.encode(passcode)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * 16자리 숫자 패스코드 생성
 */
export function generatePasscode() {
    const array = new Uint32Array(4)
    crypto.getRandomValues(array)
    return Array.from(array)
        .map((n) => String(n % 10000).padStart(4, '0'))
        .join('')
}

/**
 * 패스코드를 4자리씩 띄어서 표시 (카드번호 형식)
 * 예: "1234567890123456" → "1234 5678 9012 3456"
 */
export function formatPasscode(passcode) {
    return passcode.replace(/(.{4})/g, '$1 ').trim()
}
