/**
 * AllergySetup — 회원가입 직후 최초 알레르기 선택 화면
 *
 * - AuthContext의 user가 존재하고, profileLoading이 끝났으며,
 *   allergies가 null(문서 없음)인 경우에만 App에서 렌더링
 * - [저장하고 시작하기]: Firestore users/{uid}에 저장 후 메인으로 이동
 * - 아무것도 선택하지 않으면(noneChecked도 false) 버튼 비활성화
 */

import { useState } from 'react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import AllergySelector from './AllergySelector';

function AllergySetup() {
  const { user, setAllergies } = useAuth();

  const [selected, setSelected]       = useState([]);       // 선택된 알레르기 id 배열
  const [noneChecked, setNoneChecked] = useState(false);    // "해당 없음" 체크 여부
  const [saving, setSaving]           = useState(false);
  const [error, setError]             = useState(null);

  // 저장 가능 여부: 최소 하나라도 선택되거나 "해당 없음"이 체크돼야 함
  const canSave = noneChecked || selected.length > 0;

  const handleSave = async () => {
    if (!canSave || saving) return;
    setSaving(true);
    setError(null);

    const allergiesData = noneChecked ? [] : [...selected].sort((a, b) => a - b);

    try {
      await setDoc(doc(db, 'users', user.uid), {
        name:       user.displayName ?? '',
        allergies:  allergiesData,
        updatedAt:  serverTimestamp(),
      });
      // Context 업데이트 → App이 알레르기 설정 화면에서 메인으로 전환
      setAllergies(allergiesData);
    } catch (err) {
      console.error('AllergySetup 저장 오류:', err);
      setError('저장에 실패했어요. 잠시 후 다시 시도해 주세요.');
      setSaving(false);
    }
  };

  return (
    <div className="setup-backdrop">
      <div className="setup-card">

        {/* 헤더 */}
        <div className="setup-header">
          <span className="setup-icon" aria-hidden="true">🌾</span>
          <h2 className="setup-title">알레르기 정보 등록</h2>
          <p className="setup-desc">
            알레르기가 있는 식품을 선택해 주세요.<br />
            나중에 마이페이지에서 바꿀 수 있어요.
          </p>
        </div>

        {/* 선택기 */}
        <AllergySelector
          selected={selected}
          onChange={setSelected}
          noneChecked={noneChecked}
          onNoneChange={setNoneChecked}
          disabled={saving}
        />

        {/* 에러 */}
        {error && (
          <p className="setup-error" role="alert">
            <span aria-hidden="true">⚠ </span>{error}
          </p>
        )}

        {/* 저장 버튼 */}
        <button
          id="allergy-setup-save-btn"
          className="setup-save-btn"
          onClick={handleSave}
          disabled={!canSave || saving}
        >
          {saving
            ? <span className="btn-spinner" aria-label="저장 중" />
            : '저장하고 시작하기'}
        </button>

        {/* 선택 전 안내 */}
        {!canSave && (
          <p className="setup-hint">
            알레르기가 없으면 <strong>해당 없음</strong>을 선택해 주세요.
          </p>
        )}
      </div>
    </div>
  );
}

export default AllergySetup;
