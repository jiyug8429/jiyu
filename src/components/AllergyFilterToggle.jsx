/**
 * AllergyFilterToggle — "내 알레르기만 보기" 토글 스위치
 *
 * 로그인한 사용자에게만 표시되며,
 * 활성화 시 알레르기 겹침 메뉴를 강하게 강조하고
 * 겹치지 않는 메뉴는 흐리게 처리합니다.
 *
 * @param {{
 *   checked: boolean,
 *   onChange: (checked: boolean) => void,
 *   disabled?: boolean
 * }} props
 */
function AllergyFilterToggle({ checked, onChange, disabled = false }) {
  return (
    <label
      className={`allergy-toggle-label ${checked ? 'is-active' : ''} ${disabled ? 'is-disabled' : ''}`}
      title="내 알레르기가 포함된 메뉴를 집중해서 봅니다 (해당 없는 메뉴는 흐리게 표시)"
    >
      <input
        type="checkbox"
        className="allergy-toggle-checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
        role="switch"
        aria-checked={checked}
      />
      <span className="allergy-toggle-switch">
        <span className="allergy-toggle-knob" />
      </span>
      <span className="allergy-toggle-text">내 알레르기만 보기</span>
    </label>
  );
}

export default AllergyFilterToggle;

