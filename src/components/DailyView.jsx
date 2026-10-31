/**
 * 일간 보기 — 하루의 급식 메뉴 전체 표시
 *
 * - 이전 날 / 다음 날 이동 버튼
 * - 메뉴 한 줄을 2단 구조로 표시:
 *   1단: [번호] [⚠️ 아이콘] [메뉴 이름] [우측 뱃지]
 *   2단: 알레르기 칩들 (flex-wrap)
 * - "내 알레르기만 보기" 토글 지원
 *
 * @param {{
 *   selectedDate: Date,
 *   onDateChange: (date: Date) => void,
 *   mealRows: Array,
 *   userAllergies?: number[],
 *   colorMap?: Record<number, string>,
 *   onlyMyAllergies?: boolean
 * }} props
 */

import { parseDdishNm } from '../utils/parseMenu';
import { toYYYYMMDD, buildMealMap, WEEKDAY_LABELS } from '../utils/dateUtils';
import { getMatchedAllergies } from '../utils/allergyMatch';
import MenuAllergyChips from './MenuAllergyChips';

function DailyView({
  selectedDate,
  onDateChange,
  mealRows,
  userAllergies = [],
  colorMap = {},
  onlyMyAllergies = false,
}) {
  const mealMap = buildMealMap(mealRows);
  const dateStr = toYYYYMMDD(selectedDate);

  const rows = mealMap[dateStr];
  const menuItems = rows ? parseDdishNm(rows[0].DDISH_NM) : [];

  // 이전/다음 날 이동
  const moveDay = (delta) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + delta);
    onDateChange(d);
  };

  // 날짜 표시: "2026년 10월 3일 (토)"
  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth() + 1;
  const day = selectedDate.getDate();
  const weekday = WEEKDAY_LABELS[selectedDate.getDay()];
  const displayDate = `${year}년 ${month}월 ${day}일 (${weekday})`;

  const isSun = selectedDate.getDay() === 0;
  const isSat = selectedDate.getDay() === 6;

  const hasUserAllergies = Array.isArray(userAllergies) && userAllergies.length > 0;

  return (
    <div className="daily-view">
      {/* 날짜 탐색 */}
      <div className="day-nav">
        <button className="nav-btn" onClick={() => moveDay(-1)} aria-label="이전 날">
          ‹ 이전
        </button>
        <h2 className={`day-title${isSun ? ' sunday' : isSat ? ' saturday' : ''}`}>
          {displayDate}
        </h2>
        <button className="nav-btn" onClick={() => moveDay(1)} aria-label="다음 날">
          다음 ›
        </button>
      </div>

      {/* 메뉴 목록: 2단 구조 */}
      {menuItems.length > 0 ? (
        <ul className="daily-menu">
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
                  'daily-menu-item',
                  isMatched ? 'allergy-highlighted' : '',
                  isDimmed ? 'allergy-dimmed' : '',
                  isMatched && onlyMyAllergies ? 'allergy-highlighted--strong' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {/* 1단: [번호] [⚠️] [메뉴 이름] [우측 뱃지] */}
                <div className="daily-menu-row1">
                  <div className="daily-menu-left">
                    <span className="daily-menu-num">{idx + 1}</span>
                    {isMatched && (
                      <span className="allergy-warn-icon" aria-hidden="true" title="알레르기 주의">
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
      ) : (
        <p className="no-data">급식 정보가 없습니다.</p>
      )}
    </div>
  );
}

export default DailyView;
