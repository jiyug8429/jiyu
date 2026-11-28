import AllergyChip from './AllergyChip';

/**
 * AllergyLegend — 상단 "내 알레르기" 범례
 *
 * 로그인하고 알레르기가 1개 이상 등록된 사용자에게만 표시되며,
 * 각 알레르기별 배정된 색상과 이름을 칩 형태로 보여줍니다.
 *
 * @param {{
 *   userAllergies?: number[],
 *   colorMap?: Record<number, string>
 * }} props
 */
function AllergyLegend({ userAllergies = [], colorMap = {} }) {
  if (!Array.isArray(userAllergies) || userAllergies.length === 0) {
    return null;
  }

  // 오름차순 정렬
  const sortedIds = [...userAllergies]
    .map((x) => (typeof x === 'number' ? x : parseInt(String(x), 10)))
    .filter((n) => !isNaN(n) && n >= 1 && n <= 19)
    .sort((a, b) => a - b);

  if (sortedIds.length === 0) {
    return null;
  }

  return (
    <div className="allergy-legend" aria-label="내 알레르기 색상 범례">
      <span className="allergy-legend-title">내 알레르기:</span>
      <div className="allergy-legend-chips">
        {sortedIds.map((id) => (
          <AllergyChip
            key={id}
            id={id}
            isMatched={true}
            color={colorMap[id]}
            className="allergy-legend-chip"
          />
        ))}
      </div>
    </div>
  );
}

export default AllergyLegend;

