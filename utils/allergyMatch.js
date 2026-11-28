/**
 * allergyMatch.js — 알레르기 번호 비교 및 매칭 순수 함수 모듈
 *
 * 화면 컴포넌트와 종속성이 없으며,
 * 로그인한 사용자의 알레르기 정보뿐 아니라 향후 7단계의 "직접 고른 알레르기 배열"도
 * 동일하게 전달하여 사용할 수 있도록 일반적인 번호 배열 비교 로직으로 작성되었습니다.
 */

/**
 * 주어진 메뉴의 알레르기 번호 목록과 사용자의 알레르기 번호 목록의 교집합을 반환합니다.
 *
 * @param {Array<number|string>} [menuAllergyCodes=[]] - 메뉴에 포함된 알레르기 번호 목록
 * @param {Array<number|string>} [userAllergies=[]]      - 비교 대상 알레르기 번호 목록 (사용자 설정 or 필터)
 * @returns {number[]} 겹치는 알레르기 번호의 오름차순 고유 배열
 *
 * @example
 * getMatchedAllergies([1, 2, '5'], [2, 5, 6]) // => [2, 5]
 * getMatchedAllergies([], [1, 2])             // => []
 * getMatchedAllergies([1, 2], [])             // => []
 */
export function getMatchedAllergies(menuAllergyCodes, userAllergies) {
  if (!Array.isArray(menuAllergyCodes) || !Array.isArray(userAllergies)) {
    return [];
  }

  if (menuAllergyCodes.length === 0 || userAllergies.length === 0) {
    return [];
  }

  // userAllergies를 유효한 숫자 Set으로 변환
  const targetSet = new Set();
  for (const item of userAllergies) {
    const num = typeof item === 'number' ? item : parseInt(String(item).trim(), 10);
    if (!Number.isNaN(num)) {
      targetSet.add(num);
    }
  }

  if (targetSet.size === 0) {
    return [];
  }

  // menuAllergyCodes 중 targetSet에 포함된 번호 수집
  const matchedSet = new Set();
  for (const item of menuAllergyCodes) {
    const num = typeof item === 'number' ? item : parseInt(String(item).trim(), 10);
    if (!Number.isNaN(num) && targetSet.has(num)) {
      matchedSet.add(num);
    }
  }

  return Array.from(matchedSet).sort((a, b) => a - b);
}

/**
 * 메뉴 아이템 목록에서 사용자의 알레르기와 겹치는 메뉴들의 개수를 집계합니다.
 *
 * @param {Array<{ name: string, allergyNums: number[] }>} [menuItems=[]]
 * @param {Array<number|string>} [userAllergies=[]]
 * @returns {number} 겹치는 메뉴 개수
 */
export function countMatchedMenuItems(menuItems, userAllergies) {
  if (!Array.isArray(menuItems) || !Array.isArray(userAllergies) || userAllergies.length === 0) {
    return 0;
  }

  let count = 0;
  for (const item of menuItems) {
    if (item && Array.isArray(item.allergyNums) && item.allergyNums.length > 0) {
      if (getMatchedAllergies(item.allergyNums, userAllergies).length > 0) {
        count += 1;
      }
    }
  }
  return count;
}

