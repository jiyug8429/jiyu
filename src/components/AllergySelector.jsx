/**
 * AllergySelector — 알레르기 19항목 체크박스 선택 컴포넌트 (재사용 가능)
 *
 * Props:
 *  - selected  : number[]  — 현재 선택된 알레르기 번호 배열
 *  - onChange  : (ids: number[]) => void
 *  - disabled  : boolean   — 저장 중 비활성화용 (optional)
 *
 * "해당 없음" 체크:
 *  - 체크 시 나머지 선택 모두 해제 → onChange([])
 *  - 다른 항목 체크 시 "해당 없음" 자동 해제
 *  - selected.length === 0 이어도 "해당 없음"이 체크된 것은 아님
 *    → 부모에서 noneChecked prop을 명시적으로 관리
 *
 * 내부에서 noneChecked 상태를 직접 들고 있으면 부모와 불일치가 생길 수 있어
 * onNoneChange 콜백도 함께 제공합니다.
 */

import { ALLERGENS } from '../utils/allergens';

/**
 * @param {{
 *   selected: number[],
 *   onChange: (ids: number[]) => void,
 *   noneChecked: boolean,
 *   onNoneChange: (checked: boolean) => void,
 *   disabled?: boolean,
 * }} props
 */
function AllergySelector({ selected, onChange, noneChecked, onNoneChange, disabled = false }) {

  const handleAllergenChange = (id, checked) => {
    if (checked) {
      // 일반 항목 선택 → "해당 없음" 자동 해제
      onNoneChange(false);
      onChange([...selected, id]);
    } else {
      onChange(selected.filter((v) => v !== id));
    }
  };

  const handleNoneChange = (checked) => {
    if (checked) {
      // "해당 없음" 선택 → 나머지 모두 해제
      onChange([]);
    }
    onNoneChange(checked);
  };

  return (
    <div className="allergy-selector" aria-label="알레르기 항목 선택">

      {/* 해당 없음 */}
      <label
        className={`allergy-item allergy-item--none${noneChecked ? ' checked' : ''}${disabled ? ' disabled' : ''}`}
        htmlFor="allergy-none"
      >
        <input
          id="allergy-none"
          type="checkbox"
          className="allergy-checkbox"
          checked={noneChecked}
          onChange={(e) => handleNoneChange(e.target.checked)}
          disabled={disabled}
        />
        <span className="allergy-badge allergy-badge--none">✓</span>
        <span className="allergy-name">해당 없음</span>
      </label>

      {/* 19항목 그리드 */}
      <div className="allergy-grid">
        {ALLERGENS.map(({ id, name }) => {
          const isChecked = selected.includes(id);
          return (
            <label
              key={id}
              className={`allergy-item${isChecked ? ' checked' : ''}${disabled ? ' disabled' : ''}`}
              htmlFor={`allergy-${id}`}
            >
              <input
                id={`allergy-${id}`}
                type="checkbox"
                className="allergy-checkbox"
                checked={isChecked}
                onChange={(e) => handleAllergenChange(id, e.target.checked)}
                disabled={disabled}
              />
              <span className="allergy-badge">{id}</span>
              <span className="allergy-name">{name}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
}

export default AllergySelector;
