/**
 * MyPage — 마이페이지 (알레르기 수정)
 *
 * - 헤더의 "OOO님" 클릭 시 App에서 page='mypage'로 전환해 표시
 * - 현재 저장된 allergies로 AllergySelector 초기화
 * - [저장] 버튼 → Firestore 업데이트 → Context 반영
 * - 뒤로가기 → 급식표 메인
 */

import { useState, useEffect } from 'react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import AllergySelector from './AllergySelector';

function MyPage({ onBack }) {
  const { user, allergies, setAllergies } = useAuth();

  // allergies가 null(미로드)이면 []로 폴백
  const initialAllergies = allergies ?? [];
  const initialNone      = Array.isArray(allergies) && allergies.length === 0;

  const [selected, setSelected]       = useState(initialAllergies);
  const [noneChecked, setNoneChecked] = useState(initialNone);
  const [saving, setSaving]           = useState(false);
  const [error, setError]             = useState(null);
  const [saved, setSaved]             = useState(false);

  // allergies가 나중에 로드되는 경우(매우 드물지만) 동기화
  useEffect(() => {
    if (Array.isArray(allergies)) {
      setSelected(allergies);
      setNoneChecked(allergies.length === 0);
      setSaved(false);
    }
  }, [allergies]);

  const canSave = noneChecked || selected.length > 0;

  const handleSave = async () => {
    if (!canSave || saving) return;
    setSaving(true);
    setError(null);
    setSaved(false);

    const allergiesData = noneChecked ? [] : [...selected].sort((a, b) => a - b);

    try {
      await setDoc(
        doc(db, 'users', user.uid),
        { name: user.displayName ?? '', allergies: allergiesData, updatedAt: serverTimestamp() },
        { merge: true },
      );
      setAllergies(allergiesData);
      setSaved(true);
    } catch (err) {
      console.error('MyPage 저장 오류:', err);
      setError('저장에 실패했어요. 잠시 후 다시 시도해 주세요.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mypage-wrap">
      <div className="mypage-card">

        {/* 헤더 */}
        <div className="mypage-header">
          <button
            id="mypage-back-btn"
            className="mypage-back-btn"
            onClick={onBack}
            aria-label="급식표로 돌아가기"
          >
            ← 급식표로
          </button>
          <h2 className="mypage-title">마이페이지</h2>
        </div>

        {/* 사용자 정보 */}
        <div className="mypage-user-info">
          <span className="mypage-user-icon" aria-hidden="true">👤</span>
          <div>
            <p className="mypage-user-name">{user?.displayName || '사용자'}</p>
            <p className="mypage-user-email">{user?.email}</p>
          </div>
        </div>

        <hr className="mypage-divider" />

        {/* 알레르기 선택 섹션 */}
        <section className="mypage-section">
          <h3 className="mypage-section-title">알레르기 정보</h3>
          <p className="mypage-section-desc">
            알레르기가 있는 식품을 선택해 주세요.
          </p>

          <AllergySelector
            selected={selected}
            onChange={(ids) => { setSelected(ids); setSaved(false); setError(null); }}
            noneChecked={noneChecked}
            onNoneChange={(v) => { setNoneChecked(v); setSaved(false); setError(null); }}
            disabled={saving}
          />
        </section>

        {/* 피드백 메시지 */}
        {error && (
          <p className="mypage-error" role="alert">
            <span aria-hidden="true">⚠ </span>{error}
          </p>
        )}
        {saved && !error && (
          <p className="mypage-success" role="status">✓ 저장했어요.</p>
        )}

        {/* 저장 버튼 */}
        <button
          id="mypage-save-btn"
          className="mypage-save-btn"
          onClick={handleSave}
          disabled={!canSave || saving}
        >
          {saving
            ? <span className="btn-spinner" aria-label="저장 중" />
            : '저장'}
        </button>

        {!canSave && (
          <p className="setup-hint" style={{ textAlign: 'center', marginTop: '8px' }}>
            알레르기가 없으면 <strong>해당 없음</strong>을 선택해 주세요.
          </p>
        )}
      </div>
    </div>
  );
}

export default MyPage;
