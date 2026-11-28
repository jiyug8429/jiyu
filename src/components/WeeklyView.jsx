/**
 * 주간 보기 — 선택된 날짜가 포함된 주의 7일을 표시
 *
 * - 이전 주 / 다음 주 이동 버튼
 * - 각 날짜의 메뉴 목록 및 알레르기 칩(AllergyChip) 2단 표시
 * - 로그인 사용자의 알레르기와 겹치는 메뉴 하이라이트
 * - 알레르기 칩: 겹치는 항목(배정 색상) 우선, 미겹침(회색) 후순
 * - "내 알레르기만 보기" 토글 대응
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
import {
  toYYYYMMDD,
  getWeekStart,
  buildMealMap,
  WEEKDAY_LABELS,
} from '../utils/dateUtils';
import { getMatchedAllergies, countMatchedMenuItems } from '../utils/allergyMatch';
import MenuAllergyChips from './MenuAllergyChips';

function WeeklyView({
  selectedDate,
  onDateChange,
  mealRows,
  userAllergies = [],
  colorMap = {},
  onlyMyAllergies = false,
}) {
  const mealMap = buildMealMap(mealRows);

  // 이번 주 일요일 기준으로 7일 생성
  const weekStart = getWeekStart(selectedDate);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });

  const today = new Date();
  const todayStr = toYYYYMMDD(today);

  // 이전/다음 주 이동
  const moveDays = (delta) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + delta);
    onDateChange(d);
  };

  // 주 범위 표시 (예: 2026-09-27 ~ 2026-10-03)
  const rangeLabel = `${toYYYYMMDD(days[0]).slice(0, 4)}-${toYYYYMMDD(days[0]).slice(4, 6)}-${toYYYYMMDD(days[0]).slice(6, 8)} ~ ${toYYYYMMDD(days[6]).slice(0, 4)}-${toYYYYMMDD(days[6]).slice(4, 6)}-${toYYYYMMDD(days[6]).slice(6, 8)}`;

  const hasUserAllergies = Array.isArray(userAllergies) && userAllergies.length > 0;

  return (
    <div className="weekly-view">
      {/* 주 탐색 */}
      <div className="week-nav">
        <button className="nav-btn" onClick={() => moveDays(-7)} aria-label="이전 주">
          ‹ 이전
        </button>
        <span className="week-range">{rangeLabel}</span>
        <button className="nav-btn" onClick={() => moveDays(7)} aria-label="다음 주">
          다음 ›
        </button>
      </div>

      {/* 7일 컬럼 */}
      <div className="week-columns">
        {days.map((day, i) => {
          const dateStr = toYYYYMMDD(day);
          const rows = mealMap[dateStr];
          const menuItems = rows ? parseDdishNm(rows[0].DDISH_NM) : [];
          const isToday = dateStr === todayStr;
          const isSun = i === 0;
          const isSat = i === 6;

          const dayMatchCount = hasUserAllergies
            ? countMatchedMenuItems(menuItems, userAllergies)
            : 0;
          const hasDayMatch = dayMatchCount > 0;

          return (
            <div
              key={dateStr}
              className={[
                'week-col',
                isToday ? 'today' : '',
                isSun ? 'sunday' : '',
                isSat ? 'saturday' : '',
                hasDayMatch ? 'has-allergy-match' : '',
                onlyMyAllergies && hasUserAllergies && !hasDayMatch && menuItems.length > 0
                  ? 'week-col-dimmed'
                  : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {/* 날짜 헤더 */}
              <div className="week-col-header">
                <span className="week-weekday">{WEEKDAY_LABELS[i]}</span>
                <span className="week-day">{day.getDate()}</span>
                {hasDayMatch && (
                  <span
                    className="week-day-alert-badge"
                    title={`내 알레르기 포함 메뉴 ${dayMatchCount}개`}
                  >
                    ⚠️ {dayMatchCount}개 포함
                  </span>
                )}
              </div>

              {/* 메뉴 목록: 2단 구조 */}
              {menuItems.length > 0 ? (
                <ul className="week-menu">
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
                          'week-menu-item',
                          isMatched ? 'allergy-highlighted' : '',
                          isDimmed ? 'allergy-dimmed' : '',
                          isMatched && onlyMyAllergies ? 'allergy-highlighted--strong' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                      >
                        {/* 1단: 아이콘 + 메뉴 이름 */}
                        <div className="week-menu-row1">
                          {isMatched && (
                            <span className="allergy-warn-icon" aria-hidden="true">
                              ⚠️
                            </span>
                          )}
                          <span className="week-menu-name">{item.name}</span>
                        </div>

                        {/* 2단: 알레르기 칩들 */}
                        <div className="week-menu-row2">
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
                <p className="no-meal">
                  <span className="no-meal-pc">-</span>
                  <span className="no-meal-mobile">급식 없음</span>
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default WeeklyView;
