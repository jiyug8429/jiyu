import { useState, useEffect, useMemo } from 'react';
import { fetchMealData } from './utils/neisApi';
import ViewToggle from './components/ViewToggle';
import MonthSelector from './components/MonthSelector';
import MonthlyView from './components/MonthlyView';
import WeeklyView from './components/WeeklyView';
import DailyView from './components/DailyView';
import AuthPage from './components/AuthPage';
import AllergySetup from './components/AllergySetup';
import AllergyFilterToggle from './components/AllergyFilterToggle';
import AllergyLegend from './components/AllergyLegend';
import MyPage from './components/MyPage';
import { useAuth } from './contexts/AuthContext';
import { getAllergenColorMap } from './utils/allergenColors';
import './App.css';

/**
 * page state:
 *  'main'    — 급식표 메인 (로그인 여부 무관 볼 수 있음)
 *  'mypage'  — 마이페이지 (로그인 필요)
 *
 * 별도 모달:
 *  showAuth  — 로그인/회원가입 모달
 *
 * AllergySetup은 page와 별개로 조건부 전체화면 오버레이로 표시
 *  - 로그인 && profileLoading 완료 && allergies === null
 */
function App() {
  const now = new Date();
  const { user, authLoading, profileLoading, allergies, signOut } = useAuth();

  // ── 현재 페이지 ────────────────────────────────────────────
  const [page, setPage] = useState('main'); // 'main' | 'mypage'

  // ── 인증 모달 ──────────────────────────────────────────────
  const [showAuth, setShowAuth] = useState(false);

  // 로그인 성공 시 모달 닫기
  useEffect(() => {
    if (user) setShowAuth(false);
  }, [user]);

  // 로그아웃 시 마이페이지에 있었다면 메인으로
  useEffect(() => {
    if (!user) setPage('main');
  }, [user]);

  // ── 보기 모드 ──────────────────────────────────────────────
  const [viewMode, setViewMode] = useState('monthly');

  // ── "내 알레르기만 보기" 토글 상태 (보기 모드/월 변경 시에도 유지) ──
  const [onlyMyAllergies, setOnlyMyAllergies] = useState(false);

  // ── 월 선택 ───────────────────────────────────────────────
  const [selectedYear, setSelectedYear]   = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedDate, setSelectedDate]   = useState(new Date(now));

  // ── 급식 데이터 ────────────────────────────────────────────
  const [mealRows, setMealRows] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchMealData(selectedYear, selectedMonth)
      .then((rows) => setMealRows(rows))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [selectedYear, selectedMonth]);

  const handleMonthChange = (year, month) => {
    setSelectedYear(year);
    setSelectedMonth(month);
    setSelectedDate(new Date(year, month - 1, 1));
  };

  // ── 알레르기 설정 화면 표시 조건 ──────────────────────────
  const showAllergySetup =
    !!user && !authLoading && !profileLoading && allergies === null;

  // ── 로딩 중 표시 (깜빡임 방지) ─────────────────────────────
  const isAppLoading = authLoading || (!!user && profileLoading);

  // ── 유효 알레르기 목록 ────────────────────────────────────
  const activeAllergies = useMemo(() => {
    if (!user || profileLoading || !Array.isArray(allergies)) {
      return [];
    }
    return allergies;
  }, [user, profileLoading, allergies]);

  // ── 색약 친화적 알레르기 색상 매핑 ({ 번호: 색상 }) ─────────
  const colorMap = useMemo(() => {
    return getAllergenColorMap(activeAllergies);
  }, [activeAllergies]);

  // ── 마이페이지 ─────────────────────────────────────────────
  if (page === 'mypage' && user) {
    return (
      <div className="app">
        <header className="app-header">
          <div className="header-inner">
            <div className="header-brand">
              <span className="header-icon" aria-hidden="true">🍱</span>
              <div className="header-text">
                <h1 className="app-title">급식 알레르기 알리미</h1>
                <p className="app-subtitle">부산진여자중학교</p>
              </div>
            </div>
          </div>
        </header>
        <MyPage onBack={() => setPage('main')} />
      </div>
    );
  }

  // ── 메인 화면 ──────────────────────────────────────────────
  return (
    <div className="app">
      {/* ── 헤더 ── */}
      <header className="app-header">
        <div className="header-inner">
          {/* 브랜드 */}
          <div className="header-brand">
            <span className="header-icon" aria-hidden="true">🍱</span>
            <div className="header-text">
              <h1 className="app-title">급식 알레르기 알리미</h1>
              <p className="app-subtitle">부산진여자중학교</p>
            </div>
          </div>

          {/* 컨트롤 */}
          <div className="controls">
            {/* 로그인한 경우에만 "내 알레르기만 보기" 토글 스위치 표시 */}
            {user && !authLoading && (
              <AllergyFilterToggle
                checked={onlyMyAllergies}
                onChange={setOnlyMyAllergies}
              />
            )}

            <MonthSelector
              year={selectedYear}
              month={selectedMonth}
              onChange={handleMonthChange}
            />
            <ViewToggle viewMode={viewMode} onChange={setViewMode} />

            {/* ── 로그인 상태 영역 ── */}
            {!authLoading && (
              <div className="header-auth">
                {user ? (
                  <>
                    {/* "OOO님" 클릭 → 마이페이지 */}
                    <button
                      id="header-mypage-btn"
                      className="header-username header-username--btn"
                      onClick={() => setPage('mypage')}
                      title="마이페이지로 이동"
                    >
                      {user.displayName || user.email}님
                    </button>
                    <button
                      id="header-signout-btn"
                      className="header-auth-btn header-auth-btn--ghost"
                      onClick={() => signOut()}
                    >
                      로그아웃
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      id="header-login-btn"
                      className="header-auth-btn header-auth-btn--ghost"
                      onClick={() => setShowAuth(true)}
                    >
                      로그인
                    </button>
                    <button
                      id="header-signup-btn"
                      className="header-auth-btn header-auth-btn--solid"
                      onClick={() => setShowAuth(true)}
                    >
                      회원가입
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── 알레르기 설정 전체화면 오버레이 ── */}
      {showAllergySetup && (
        <div className="fullscreen-overlay">
          <AllergySetup />
        </div>
      )}

      {/* ── 인증 모달 오버레이 ── */}
      {showAuth && !user && (
        <div className="auth-modal-overlay" onClick={() => setShowAuth(false)}>
          <div onClick={(e) => e.stopPropagation()}>
            <AuthPage />
          </div>
        </div>
      )}

      {/* ── 본문 ── */}
      <main className="app-main">
        {/* 상단 알레르기 색상 범례 (로그인 & 알레르기 1개 이상일 때 표시) */}
        {!isAppLoading && user && activeAllergies.length > 0 && (
          <div className="main-top-legend">
            <AllergyLegend
              userAllergies={activeAllergies}
              colorMap={colorMap}
            />
          </div>
        )}

        {/* 앱 초기 로딩 스피너 */}
        {isAppLoading && (
          <div className="loading-wrap">
            <span className="spinner" aria-label="불러오는 중" />
            <p className="loading-text">불러오는 중…</p>
          </div>
        )}

        {/* 급식 로딩 (앱 로딩 완료 후) */}
        {!isAppLoading && loading && (
          <div className="loading-wrap">
            <span className="spinner" aria-label="로딩 중" />
            <p className="loading-text">급식 데이터를 불러오는 중…</p>
          </div>
        )}

        {!isAppLoading && error && (
          <div className="error-wrap">
            <span className="error-icon" aria-hidden="true">⚠️</span>
            <p className="error-text">{error}</p>
          </div>
        )}

        {!isAppLoading && !loading && !error && (
          <div className="view-container">
            {viewMode === 'monthly' && (
              <MonthlyView
                year={selectedYear}
                month={selectedMonth}
                mealRows={mealRows}
                userAllergies={activeAllergies}
                colorMap={colorMap}
                onlyMyAllergies={onlyMyAllergies}
              />
            )}
            {viewMode === 'weekly' && (
              <WeeklyView
                selectedDate={selectedDate}
                onDateChange={setSelectedDate}
                mealRows={mealRows}
                userAllergies={activeAllergies}
                colorMap={colorMap}
                onlyMyAllergies={onlyMyAllergies}
              />
            )}
            {viewMode === 'daily' && (
              <DailyView
                selectedDate={selectedDate}
                onDateChange={setSelectedDate}
                mealRows={mealRows}
                userAllergies={activeAllergies}
                colorMap={colorMap}
                onlyMyAllergies={onlyMyAllergies}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
