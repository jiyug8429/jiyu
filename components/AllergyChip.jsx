import { getAllergenName } from '../utils/allergens';
import { hexToRgba } from '../utils/allergenColors';

/**
 * 알레르기 칩 컴포넌트
 *
 * - 내 알레르기와 겹치는 항목: 배정된 색상의 테두리 + 왼쪽 컬러 점 + 연한 배경색 + 선명한 어두운 글씨
 * - 겹치지 않는 항목: 작은 회색 칩에 이름만 표시
 * - 색각이상(색약) 사용자도 이름(shortName) 텍스트로 항상 식별 가능
 *
 * @param {{
 *   id: number | string,
 *   isMatched?: boolean,
 *   color?: string,
 *   className?: string
 * }} props
 */
function AllergyChip({ id, isMatched = false, color, className = '' }) {
  const shortName = getAllergenName(id);

  if (isMatched && color) {
    const bg = hexToRgba(color, 0.14);

    return (
      <span
        className={`allergy-chip allergy-chip--matched ${className}`.trim()}
        style={{
          borderColor: color,
          backgroundColor: bg,
        }}
        title={`내 알레르기: ${shortName} (${id}번)`}
      >
        <span
          className="allergy-chip-dot"
          style={{ backgroundColor: color }}
          title={shortName}
          aria-label={shortName}
        />
        <span className="allergy-chip-name">{shortName}</span>
      </span>
    );
  }

  return (
    <span
      className={`allergy-chip allergy-chip--unmatched ${className}`.trim()}
      title={`${shortName} (${id}번)`}
    >
      <span className="allergy-chip-name">{shortName}</span>
    </span>
  );
}

export default AllergyChip;
