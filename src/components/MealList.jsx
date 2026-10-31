import { parseDdishNm } from '../utils/parseMenu';
import { getMatchedAllergies } from '../utils/allergyMatch';
import MenuAllergyChips from './MenuAllergyChips';

/**
 * 날짜별 급식 메뉴를 텍스트로 표시하는 컴포넌트
 *
 * @param {{
 *   mealRows: Array,
 *   userAllergies?: number[],
 *   colorMap?: Record<number, string>,
 *   onlyMyAllergies?: boolean
 * }} props
 */
function MealList({
  mealRows,
  userAllergies = [],
  colorMap = {},
  onlyMyAllergies = false,
}) {
  if (!mealRows || mealRows.length === 0) {
    return <p className="no-data">급식 정보가 없습니다.</p>;
  }

  const hasUserAllergies = Array.isArray(userAllergies) && userAllergies.length > 0;

  return (
    <ul className="meal-list">
      {mealRows.map((row) => {
        const date = row.MLSV_YMD;
        const menuItems = parseDdishNm(row.DDISH_NM);

        // 날짜 포맷: "20261001" → "2026-10-01"
        const formattedDate = `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}`;

        return (
          <li key={date} className="meal-day">
            <h2 className="meal-date">{formattedDate}</h2>
            <ul className="menu-items">
              {menuItems.map((item, idx) => {
                const matched = hasUserAllergies
                  ? getMatchedAllergies(item.allergyNums, userAllergies)
                  : [];
                const isMatched = matched.length > 0;
                const isDimmed = onlyMyAllergies && hasUserAllergies && !isMatched;

                return (
                  <li
                    key={idx}
                    className={[
                      'menu-item',
                      isMatched ? 'allergy-highlighted' : '',
                      isDimmed ? 'allergy-dimmed' : '',
                      isMatched && onlyMyAllergies ? 'allergy-highlighted--strong' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {/* 1단: 메뉴 이름 및 우측 뱃지 */}
                    <div className="daily-menu-row1">
                      <div className="daily-menu-left">
                        <span className="daily-menu-num">{idx + 1}</span>
                        {isMatched && (
                          <span className="allergy-warn-icon" aria-hidden="true">
                            ⚠️
                          </span>
                        )}
                        <span className="menu-name">{item.name}</span>
                      </div>

                      {isMatched && (
                        <span className="allergy-matched-badge">
                          ⚠️ {matched.length}개 항목 포함
                        </span>
                      )}
                    </div>

                    {/* 2단: 알레르기 칩들 */}
                    <div className="daily-menu-row2">
                      <MenuAllergyChips
                        allergyNums={item.allergyNums}
                        userAllergies={userAllergies}
                        colorMap={colorMap}
                        onlyMyAllergies={onlyMyAllergies}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}

export default MealList;
