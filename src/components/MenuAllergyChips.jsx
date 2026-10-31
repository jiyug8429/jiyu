import AllergyChip from './AllergyChip';
import { getMatchedAllergies } from '../utils/allergyMatch';

/**
 * 메뉴의 알레르기 번호 배열을 AllergyChip 목록으로 렌더링합니다.
 *
 * - 토글 ON(onlyMyAllergies = true): 겹치는 알레르기 칩만 표시, 겹치지 않는 회색 칩은 숨김
 * - 토글 OFF(onlyMyAllergies = false): 겹치는 칩(하이라이트 컬러) 우선, 회색 칩 후순 모두 표시
 * - 알레르기 정보가 없거나 빈 배열이면 아무것도 표시하지 않음
 *
 * @param {{
 *   allergyNums: number[],
 *   userAllergies?: number[],
 *   colorMap?: Record<number, string>,
 *   onlyMyAllergies?: boolean
 * }} props
 */
function MenuAllergyChips({
  allergyNums,
  userAllergies = [],
  colorMap = {},
  onlyMyAllergies = false,
}) {
  if (!Array.isArray(allergyNums) || allergyNums.length === 0) {
    return null;
  }

  const matched = Array.isArray(userAllergies) && userAllergies.length > 0
    ? getMatchedAllergies(allergyNums, userAllergies)
    : [];

  // "내 알레르기만 보기" 토글 ON일 때:
  // 내 알레르기와 겹치는 칩만 보여주고, 겹치지 않는 알레르기 칩(회색 칩)은 모두 숨김
  // 겹치지 않는 메뉴는 칩 미표시
  if (onlyMyAllergies) {
    if (matched.length === 0) {
      return null;
    }
    return (
      <div className="menu-allergy-chips" aria-label="알레르기 유발 성분 목록">
        {matched.map((id) => (
          <AllergyChip
            key={`matched-${id}`}
            id={id}
            isMatched={true}
            color={colorMap[id]}
          />
        ))}
      </div>
    );
  }

  const matchedSet = new Set(matched);

  // 겹치는 번호들을 먼저, 겹치지 않는 번호들을 뒤로 정렬
  const unmatched = allergyNums.filter((id) => !matchedSet.has(Number(id)));

  return (
    <div className="menu-allergy-chips" aria-label="알레르기 유발 성분 목록">
      {/* 겹치는 알레르기 칩 (우선 표시) */}
      {matched.map((id) => (
        <AllergyChip
          key={`matched-${id}`}
          id={id}
          isMatched={true}
          color={colorMap[id]}
        />
      ))}

      {/* 겹치지 않는 일반 알레르기 칩 (회색) */}
      {unmatched.map((id) => (
        <AllergyChip
          key={`unmatched-${id}`}
          id={id}
          isMatched={false}
        />
      ))}
    </div>
  );
}

export default MenuAllergyChips;
