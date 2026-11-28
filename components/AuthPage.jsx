/**
 * AuthPage — 로그인 / 회원가입 / 비밀번호 재설정 화면
 *
 * mode: 'login' | 'signup' | 'reset'
 *
 * 기능:
 *  - 회원가입: 이름 + 이메일 + 비밀번호 + 비밀번호 확인 / updateProfile로 displayName 저장
 *  - 로그인: 이메일 + 비밀번호
 *  - 비밀번호 실패 5회 이상 → 재설정 안내 배너 + 버튼 (자동 발송 안 함)
 *  - 비밀번호 재설정: 이메일 입력 → sendPasswordResetEmail
 *  - 재설정 버튼 누른 뒤 60초 비활성화
 *  - 모든 에러 한국어
 */

import { useState, useEffect, useCallback } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../firebase';
import {
  getAuthErrorMsg,
  getFailCount,
  incrementFailCount,
  resetFailCount,
} from '../utils/authErrors';

/** 비밀번호 실패 5회 이상이면 재설정 배너 표시 */
const FAIL_THRESHOLD = 5;

/** 재설정 메일 발송 후 재발송 대기 시간(초) */
const RESET_COOLDOWN = 60;

/* ────────────────────────────────────────────────────────────
   비밀번호 재설정 섹션 (로그인 폼 하단 + 독립 재설정 모드 공유)
──────────────────────────────────────────────────────────── */
function ResetSection({ initialEmail = '', onBack }) {
  const [resetEmail, setResetEmail]   = useState(initialEmail);
  const [resetMsg, setResetMsg]       = useState(null);   // 발송 후 안내 문구
  const [resetError, setResetError]   = useState(null);
  const [cooldown, setCooldown]       = useState(0);      // 남은 초
  const [sending, setSending]         = useState(false);

  // 쿨다운 카운트다운
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!resetEmail.trim()) { setResetError('이메일을 입력해 주세요.'); return; }
    setSending(true);
    setResetError(null);
    setResetMsg(null);

    try {
      await sendPasswordResetEmail(auth, resetEmail.trim());
    } catch (err) {
      // 가입 여부 노출 금지: too-many-requests만 별도 처리, 나머지는 성공처럼
      if (err.code === 'auth/too-many-requests') {
        setResetError('잠시 후 다시 시도해 주세요.');
        setSending(false);
        return;
      }
      // 그 외 에러도 사용자에게는 성공처럼 보임 (가입 여부 미노출 정책)
    }

    setResetMsg('가입된 이메일이라면 재설정 링크를 보냈어요. 스팸함도 확인해 주세요.');
    setCooldown(RESET_COOLDOWN);
    setSending(false);
  };

  return (
    <div className="reset-section">
      <p className="reset-section-title">비밀번호 재설정</p>
      <form onSubmit={handleSend} noValidate>
        <div className="auth-field">
          <label className="auth-label" htmlFor="reset-email">이메일</label>
          <input
            id="reset-email"
            className="auth-input"
            type="email"
            placeholder="가입 시 사용한 이메일"
            value={resetEmail}
            onChange={(e) => { setResetEmail(e.target.value); setResetError(null); }}
            disabled={sending}
            autoComplete="email"
          />
        </div>

        {resetError && (
          <p className="auth-error" role="alert"><span aria-hidden="true">⚠ </span>{resetError}</p>
        )}
        {resetMsg && (
          <p className="auth-info" role="status">{resetMsg}</p>
        )}

        <button
          id="reset-send-btn"
          className="auth-submit"
          type="submit"
          disabled={sending || cooldown > 0 || !resetEmail.trim()}
        >
          {cooldown > 0
            ? `재발송 대기 (${cooldown}초)`
            : sending
              ? <span className="btn-spinner" aria-label="발송 중" />
              : '재설정 메일 보내기'}
        </button>
      </form>

      {onBack && (
        <button className="auth-back-btn" type="button" onClick={onBack}>
          ← 로그인으로 돌아가기
        </button>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
   메인 컴포넌트
──────────────────────────────────────────────────────────── */
function AuthPage() {
  const [mode, setMode]             = useState('login'); // 'login' | 'signup' | 'reset'

  // 공통 필드
  const [email, setEmail]           = useState('');
  const [password, setPassword]     = useState('');

  // 회원가입 추가 필드
  const [name, setName]             = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');

  // UI 상태
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState(null);

  // 로그인 실패 횟수 (email 바뀔 때마다 재계산)
  const [failCount, setFailCount]   = useState(0);

  // 쿨다운 상태는 ResetSection 내부에서 관리

  const isLogin  = mode === 'login';
  const isSignup = mode === 'signup';
  const isReset  = mode === 'reset';

  // 이메일 변경 시 실패 횟수 업데이트
  useEffect(() => {
    if (email) setFailCount(getFailCount(email));
    else       setFailCount(0);
  }, [email]);

  const clearForm = useCallback(() => {
    setEmail(''); setPassword(''); setName(''); setPasswordConfirm('');
    setError(null); setFailCount(0);
  }, []);

  const switchTo = (newMode) => {
    clearForm();
    setMode(newMode);
  };

  /* 클라이언트 사이드 검증 */
  const validate = () => {
    if (!email.trim()) return '이메일을 입력해 주세요.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return '올바른 이메일 형식이 아닙니다.';
    if (!password) return '비밀번호를 입력해 주세요.';
    if (isSignup) {
      if (!name.trim()) return '이름을 입력해 주세요.';
      if (password.length < 6) return '비밀번호는 6자 이상이어야 합니다.';
      if (password !== passwordConfirm) return '비밀번호가 일치하지 않습니다.';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErr = validate();
    if (validationErr) { setError(validationErr); return; }

    setLoading(true);
    setError(null);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        // 성공 → onAuthStateChanged가 user 갱신 → App이 화면 전환 처리
        resetFailCount(email.trim());
        setFailCount(0);
      } else {
        // 회원가입
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(cred.user, { displayName: name.trim() });
        // 가입 성공 → 자동 로그인 상태 (Firebase 기본 동작)
      }
    } catch (err) {
      const isWrongPw =
        err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential';

      if (isLogin && isWrongPw) {
        const next = incrementFailCount(email.trim());
        setFailCount(next);
      }

      setError(getAuthErrorMsg(err.code));
    } finally {
      setLoading(false);
    }
  };

  /* ── 비밀번호 실패 5회 이상 배너 ─────────────────────────── */
  const showFailBanner = isLogin && failCount >= FAIL_THRESHOLD;

  /* ── 렌더링 ─────────────────────────────────────────────── */
  return (
    <div className="auth-backdrop">
      <div className="auth-card">

        {/* 브랜드 헤더 */}
        <div className="auth-brand">
          <span className="auth-icon" aria-hidden="true">🍱</span>
          <h1 className="auth-title">급식 알레르기 알리미</h1>
          <p className="auth-subtitle">부산진여자중학교</p>
        </div>

        {/* ── 비밀번호 재설정 모드 ── */}
        {isReset && (
          <ResetSection
            initialEmail={email}
            onBack={() => switchTo('login')}
          />
        )}

        {/* ── 로그인 / 회원가입 모드 ── */}
        {!isReset && (
          <>
            {/* 탭 */}
            <div className="auth-tabs" role="tablist">
              <button
                role="tab"
                aria-selected={isLogin}
                className={`auth-tab${isLogin ? ' active' : ''}`}
                onClick={() => switchTo('login')}
              >
                로그인
              </button>
              <button
                role="tab"
                aria-selected={isSignup}
                className={`auth-tab${isSignup ? ' active' : ''}`}
                onClick={() => switchTo('signup')}
              >
                회원가입
              </button>
            </div>

            {/* 폼 */}
            <form className="auth-form" onSubmit={handleSubmit} noValidate>

              {/* 이름 (회원가입만) */}
              {isSignup && (
                <div className="auth-field">
                  <label className="auth-label" htmlFor="auth-name">이름</label>
                  <input
                    id="auth-name"
                    className="auth-input"
                    type="text"
                    placeholder="홍길동"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    autoComplete="name"
                    disabled={loading}
                  />
                </div>
              )}

              {/* 이메일 */}
              <div className="auth-field">
                <label className="auth-label" htmlFor="auth-email">이메일</label>
                <input
                  id="auth-email"
                  className="auth-input"
                  type="email"
                  placeholder="example@email.com"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(null); }}
                  required
                  autoComplete="email"
                  disabled={loading}
                />
              </div>

              {/* 비밀번호 */}
              <div className="auth-field">
                <label className="auth-label" htmlFor="auth-password">비밀번호</label>
                <input
                  id="auth-password"
                  className="auth-input"
                  type="password"
                  placeholder={isSignup ? '6자 이상 입력' : '비밀번호 입력'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(null); }}
                  required
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  disabled={loading}
                />
              </div>

              {/* 비밀번호 확인 (회원가입만) */}
              {isSignup && (
                <div className="auth-field">
                  <label className="auth-label" htmlFor="auth-password-confirm">비밀번호 확인</label>
                  <input
                    id="auth-password-confirm"
                    className="auth-input"
                    type="password"
                    placeholder="비밀번호를 다시 입력하세요"
                    value={passwordConfirm}
                    onChange={(e) => { setPasswordConfirm(e.target.value); setError(null); }}
                    required
                    autoComplete="new-password"
                    disabled={loading}
                  />
                </div>
              )}

              {/* 에러 메시지 */}
              {error && (
                <p className="auth-error" role="alert">
                  <span aria-hidden="true">⚠ </span>{error}
                </p>
              )}

              {/* 비밀번호 5회 실패 배너 */}
              {showFailBanner && !error && (
                <div className="auth-fail-banner" role="alert">
                  <p className="auth-fail-msg">
                    비밀번호를 5번 틀렸어요. 재설정 메일을 받아보세요.
                  </p>
                  <button
                    id="auth-reset-from-banner-btn"
                    className="auth-reset-inline-btn"
                    type="button"
                    onClick={() => switchTo('reset')}
                  >
                    재설정 메일 보내기
                  </button>
                </div>
              )}

              {/* 제출 버튼 */}
              <button
                id="auth-submit-btn"
                className="auth-submit"
                type="submit"
                disabled={loading || !email || !password || (isSignup && (!name || !passwordConfirm))}
              >
                {loading
                  ? <span className="btn-spinner" aria-label="처리 중" />
                  : isLogin ? '로그인' : '가입하기'}
              </button>

              {/* 비밀번호를 잊으셨나요 (로그인만) */}
              {isLogin && (
                <div className="auth-forgot">
                  <button
                    id="auth-forgot-btn"
                    className="auth-link-btn"
                    type="button"
                    onClick={() => switchTo('reset')}
                  >
                    비밀번호를 잊으셨나요?
                  </button>
                </div>
              )}
            </form>

            {/* 모드 전환 */}
            <p className="auth-switch">
              {isLogin ? '아직 계정이 없으신가요?' : '이미 계정이 있으신가요?'}
              {' '}
              <button
                className="auth-switch-btn"
                onClick={() => switchTo(isLogin ? 'signup' : 'login')}
                type="button"
              >
                {isLogin ? '회원가입' : '로그인'}
              </button>
            </p>
          </>
        )}

      </div>
    </div>
  );
}

export default AuthPage;
