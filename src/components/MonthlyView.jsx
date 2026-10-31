/**
 * 월간 보기 — 캘린더 그리드
 *
 * - 7열 그리드 (일 ~ 토)
 * - 급식 데이터가 있는 날: 메뉴 이름 목록 표시 (기본 최대 4줄, 나머지는 +N개)
 * - 하이라이트된 메뉴가 "+N개" 뒤에 숨지 않도록, 겹치는 메뉴는 항상 우선 표시하고
 *   겹치는 메뉴가 많으면 모두 표시 후 안 겹치는 메뉴만 접음
 * - 하이라이트된 메뉴 이름 옆에 겹치는 알레르기의 색 점 최대 3개 표시 (+N)
 *   각 점에 title 및 aria-label 부여
 * - 날짜 칸의 ⚠️ 개수 뱃지 유지
 * - 날짜 칸 클릭 시 상세 모달에서 2단 구조 및 AllergyChip 표시
 *
 * @param {{
 *   year: number,
 *   month: number,
 *   mealRows: Array,
 *   userAllergies?: number[],
 *   colorMap?: Record<number, string>,
 *   onlyMyAllergies?: boolean
 * }} props
 */

import { useState, useEffect } from 'react';
import { parseDdishNm } from '../utils/parseMenu';
import { buildMealMap, WEEKDAY_LABELS } from '../utils/dateUtils';
import { getMatchedAllergies, countMatchedMenuItems } from '../utils/allergyMatch';
import { getAllergenName } from '../utils/allergens';
import MenuAllergyChips from './MenuAllergyChips';

const MAX_ITEMS_VISIBLE = 4;

function MonthlyView({
  year,
  month,
  mealRows,
  userAllergies = [],
  colorMap = {},
  onlyMyAllergies = false,
}) {
  const mealMap = buildMealMap(mealRows);

  // 상세 모달 상태: null 또는 { dateKey, displayDate, menuItems, matchedCount }
  const [selectedDetail, setSelectedDetail] = useState(null);

  // ESC 키로 모달 닫기
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedDetail(null);
      }
    };
    if (selectedDetail) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedDetail]);

  // 해당 월의 1일 요일(0=일) 과 마지막 날짜
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();

  // 캘린더 셀 배열: null은 이전 달 빈 칸
  const cells = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  // 셀을 주 단위로 분리
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  const today = new Date();
  const isToday = (day) =>
    day !== null &&
    today.getFullYear() === year &&
    today.getMonth() + 1 === month &&
    today.getDate() === day;

  const hasUserAllergies = Array.isArray(userAllergies) && userAllergies.length > 0;

  return (
    <div className="monthly-view">
      {/* 요일 헤더 */}
      <div className="calendar-header">
        {WEEKDAY_LABELS.map((label, i) => (
          <div
            key={label}
            className={`calendar-weekday${i === 0 ? ' sunday' : i === 6 ? ' saturday' : ''}`}
          >
            {label}
          </div>
        ))}
      </div>

      {/* 주별 행 */}
      {weeks.map((week, wi) => (
        <div key={wi} className="calendar-week">
          {week.map((day, di) => {
            if (day === null) {
              return <div key={`empty-${di}`} className="calendar-cell empty" />;
            }

            const mm = String(month).padStart(2, '0');
            const dd = String(day).padStart(2, '0');
            const dateKey = `${year}${mm}${dd}`;
            const rows = mealMap[dateKey];
            const menuItems = rows ? parseDdishNm(rows[0].DDISH_NM) : [];

            // [4] 하이라이트 메뉴가 "+N개" 뒤에 숨지 않도록 분리 계산:
            // 겹치는 메뉴는 항상 먼저 보여주고 절대 접히지 않으며, 안 겹치는 메뉴만 접힘
            let visible = [];
            let overflow = 0;

            if (menuItems.length > 0) {
              if (hasUserAllergies) {
                const matchedItems = [];
                const nonMatchedItems = [];
                menuItems.forEach((item) => {
                  const isMatch = getMatchedAllergies(item.allergyNums, userAllergies).length > 0;
                  if (isMatch) {
                    matchedItems.push(item);
                  } else {
                    nonMatchedItems.push(item);
                  }
                });

                // 겹치는 메뉴가 MAX_ITEMS_VISIBLE보다 적으면 남은 슬롯만큼 안 겹치는 메뉴 노출
                const remainingSlots = Math.max(0, MAX_ITEMS_VISIBLE - matchedItems.length);
                const visibleNonMatched = nonMatchedItems.slice(0, remainingSlots);
                visible = [...matchedItems, ...visibleNonMatched];
                overflow = nonMatchedItems.length - visibleNonMatched.length;
              } else {
                visible = menuItems.slice(0, MAX_ITEMS_VISIBLE);
                overflow = menuItems.length - MAX_ITEMS_VISIBLE;
              }
            }

            const isSun = di === 0;
            const isSat = di === 6;

            const dayMatchedCount = hasUserAllergies
              ? countMatchedMenuItems(menuItems, userAllergies)
              : 0;
            const hasMatch = dayMatchedCount > 0;

            const isDimmedCell =
              onlyMyAllergies && hasUserAllergies && menuItems.length > 0 && !hasMatch;

            const weekdayLabel = WEEKDAY_LABELS[di];
            const displayDateStr = `${year}년 ${month}월 ${day}일 (${weekdayLabel})`;

            const handleCellClick = () => {
              if (menuItems.length > 0) {
                setSelectedDetail({
                  dateKey,
                  displayDate: displayDateStr,
                  menuItems,
                  matchedCount: dayMatchedCount,
                });
              }
            };

            return (
              <div
                key={dateKey}
                onClick={handleCellClick}
                role={menuItems.length > 0 ? 'button' : undefined}
                tabIndex={menuItems.length > 0 ? 0 : undefined}
                onKeyDown={(e) => {
                  if (menuItems.length > 0 && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    handleCellClick();
                  }
                }}
                className={[
                  'calendar-cell',
                  isToday(day) ? 'today' : '',
                  isSun ? 'sunday' : '',
                  isSat ? 'saturday' : '',
                  menuItems.length > 0 ? 'has-meal is-clickable' : '',
                  hasMatch ? 'cell-allergy-match' : '',
                  hasMatch && onlyMyAllergies ? 'cell-allergy-match--strong' : '',
                  isDimmedCell ? 'cell-dimmed' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                title={
                  menuItems.length > 0
                    ? hasMatch
                      ? `클릭하여 상세 보기 (⚠️ 내 알레르기 포함 메뉴 ${dayMatchedCount}개)`
                      : '클릭하여 상세 보기'
                    : undefined
                }
              >
                <div className="cell-top-bar">
                  <span className="cell-day">{day}</span>
                  {hasMatch && (
                    <span
                      className="cell-allergy-badge"
                      title={`내 알레르기 포함 메뉴 ${dayMatchedCount}개`}
                    >
                      ⚠️ {dayMatchedCount}개
                    </span>
                  )}
                </div>

                {visible.length > 0 && (
                  <ul className="cell-menu">
                    {visible.map((item, idx) => {
                      const matched = hasUserAllergies
                        ? getMatchedAllergies(item.allergyNums, userAllergies)
                        : [];
                      const isItemMatched = matched.length > 0;
                      const isItemDimmed =
                        onlyMyAllergies && hasUserAllergies && !isItemMatched;

                      const visibleDots = matched.slice(0, 3);
                      const overflowDots = matched.length - 3;

                      return (
                        <li
                          key={idx}
                          className={[
                            'cell-menu-item',
                            isItemMatched ? 'cell-menu-item--matched' : '',
                            isItemDimmed ? 'cell-menu-item--dimmed' : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                        >
                          <div className="cell-menu-item-text">
                            {isItemMatched && (
                              <span className="cell-item-warn-icon" aria-hidden="true">
                                ⚠️
                              </span>
                            )}
                            <span className="cell-item-name">{item.name}</span>
                          </div>

                          {/* [3] 겹치는 알레르기 색 점 (최대 3개, 4개 이상이면 +N, 점 크기 및 title/aria-label) */}
                          {isItemMatched && (
                            <span className="cell-allergy-dots">
                              {visibleDots.map((id) => {
                                const allergenName = getAllergenName(id);
                                return (
                                  <span
                                    key={id}
                                    className="cell-allergy-dot"
                                    style={{
                                      backgroundColor: colorMap[id] || '#0072B2',
                                    }}
                                    title={allergenName}
                                    aria-label={allergenName}
                                  />
                                );
                              })}
                              {overflowDots > 0 && (
                                <span
                                  className="cell-allergy-dots-more"
                                  title={`추가 ${overflowDots}개 항목`}
                                >
                                  +{overflowDots}
                                </span>
                              )}
                            </span>
                          )}
                        </li>
                      );
                    })}
                    {overflow > 0 && (
                      <li className="cell-menu-more">+{overflow}개</li>
                    )}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      ))}

      {/* ── 날짜 클릭 시 상세 모달 화면 ── */}
      {selectedDetail && (
        <div
          className="meal-detail-modal-overlay"
          onClick={() => setSelectedDetail(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="meal-detail-title"
        >
          <div
            className="meal-detail-modal"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 모달 헤더 */}
            <div className="meal-detail-header">
              <div className="meal-detail-header-text">
                <span className="meal-detail-badge">중식 메뉴</span>
                <h3 id="meal-detail-title" className="meal-detail-title">
                  {selectedDetail.displayDate}
                </h3>
              </div>
              <button
                className="meal-detail-close-btn"
                onClick={() => setSelectedDetail(null)}
                aria-label="상세 닫기"
              >
                ✕
              </button>
            </div>

            {/* 알레르기 안내 배너 */}
            {selectedDetail.matchedCount > 0 ? (
              <div className="meal-detail-alert-banner">
                <span className="meal-detail-alert-icon" aria-hidden="true">
                  ⚠️
                </span>
                <div className="meal-detail-alert-text">
                  <strong>내 알레르기 유의 메뉴가 있습니다</strong>
                  <span>
                    총 {selectedDetail.matchedCount}개 메뉴에 본인이 설정한 알레르기 성분이 포함되어 있습니다.
                  </span>
                </div>
              </div>
            ) : hasUserAllergies ? (
              <div className="meal-detail-safe-banner">
                <span className="meal-detail-safe-icon" aria-hidden="true">
                  ✅
                </span>
                <span>내 알레르기 항목과 겹치는 메뉴가 없습니다.</span>
              </div>
            ) : null}

            {/* 메뉴 목록: [2] 2단 구조 (1단: 번호+아이콘+메뉴이름+뱃지, 2단: 알레르기 칩들) */}
            <ul className="meal-detail-list">
              {selectedDetail.menuItems.map((item, idx) => {
                const matched = hasUserAllergies
                  ? getMatchedAllergies(item.allergyNums, userAllergies)
                  : [];
                const isMatched = matched.length > 0;
                const isDimmed = onlyMyAllergies && hasUserAllergies && !isMatched;

                return (
                  <li
                    key={idx}
                    className={[
                      'meal-detail-item',
                      isMatched ? 'allergy-highlighted' : '',
                      isDimmed ? 'allergy-dimmed' : '',
                      isMatched && onlyMyAllergies ? 'allergy-highlighted--strong' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {/* 1단: [번호] [⚠️ 아이콘] [메뉴 이름] [우측 뱃지] */}
                    <div className="meal-detail-row1">
                      <div className="meal-detail-item-left">
                        <span className="meal-detail-item-num">{idx + 1}</span>
                        {isMatched && (
                          <span className="allergy-warn-icon" aria-hidden="true">
                            ⚠️
                          </span>
                        )}
                        <span className="meal-detail-item-name">{item.name}</span>
                      </div>

                      {isMatched && (
                        <span className="allergy-matched-badge">
                          ⚠️ {matched.length}개 항목 포함
                        </span>
                      )}
                    </div>

                    {/* 2단: 알레르기 칩들 (flex-wrap 가로 나열) */}
                    <div className="meal-detail-row2">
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

            {/* 모달 푸터 */}
            <div className="meal-detail-footer">
              <button
                className="meal-detail-confirm-btn"
                onClick={() => setSelectedDetail(null)}
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MonthlyView;
