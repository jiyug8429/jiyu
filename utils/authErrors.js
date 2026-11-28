/**
 * authErrors.js — Firebase Auth 에러 코드 → 한국어 메시지 변환 유틸
 *
 * 화면 컴포넌트에 에러 문자열을 직접 적지 않고 이 파일에 모아서 관리합니다.
 */

/** @type {Record<string, string>} */
const AUTH_ERROR_MAP = {
  'auth/invalid-email': '올바른 이메일 형식이 아닙니다.',
  'auth/user-not-found': '존재하지 않는 계정입니다.',
  'auth/wrong-password': '비밀번호가 올바르지 않습니다.',
  'auth/invalid-credential': '이메일 또는 비밀번호가 올바르지 않습니다.',
  'auth/email-already-in-use': '이미 사용 중인 이메일입니다.',
  'auth/weak-password': '비밀번호는 6자 이상이어야 합니다.',
  'auth/too-many-requests': '잠시 후 다시 시도해 주세요.',
  'auth/network-request-failed': '네트워크 오류가 발생했습니다.',
  'auth/user-disabled': '비활성화된 계정입니다.',
  'auth/missing-email': '이메일을 입력해 주세요.',
  'auth/operation-not-allowed': '이 로그인 방식은 현재 비활성화되어 있습니다.',
};

/**
 * Firebase 에러 코드를 한국어 메시지로 변환합니다.
 * 매핑에 없는 코드는 코드 자체를 포함한 기본 메시지를 반환합니다.
 *
 * @param {string} code - err.code (예: 'auth/wrong-password')
 * @returns {string} 사용자에게 표시할 한국어 메시지
 */
export function getAuthErrorMsg(code) {
  return AUTH_ERROR_MAP[code] ?? `오류가 발생했습니다. (${code})`;
}

/**
 * 로그인 실패 횟수를 localStorage에서 읽거나 씁니다.
 * key: `auth_fail_${email}`
 */
const failKey = (email) => `auth_fail_${email.toLowerCase().trim()}`;

/** 특정 이메일의 로그인 실패 횟수 반환 */
export function getFailCount(email) {
  return parseInt(localStorage.getItem(failKey(email)) ?? '0', 10);
}

/** 특정 이메일의 로그인 실패 횟수를 +1 */
export function incrementFailCount(email) {
  const next = getFailCount(email) + 1;
  localStorage.setItem(failKey(email), String(next));
  return next;
}

/** 특정 이메일의 로그인 실패 횟수 초기화 */
export function resetFailCount(email) {
  localStorage.removeItem(failKey(email));
}
