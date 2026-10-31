/**
 * allergenColors.js — 색약 친화적 알레르기 색상 팔레트 및 매핑
 *
 * Wong / Okabe-Ito 기반의 색약 구분 가능한 10색 팔레트를 사용합니다.
 * 사용자의 알레르기 번호 목록을 오름차순 정렬하여 순서대로 색을 배정합니다.
 */

/** 색약 친화적 10색 팔레트 (연한 빨강 하이라이트 배경과 대비되는 구성) */
export const ALLERGEN_PALETTE = [
  '#0072B2',
  '#E69F00',
  '#009E73',
  '#8E44AD',
  '#56B4E9',
  '#111827',
  '#8D6E63',
  '#7F8C8D',
  '#00ACC1',
  '#6D4C41',
];

/**
 * 16진수 색상 코드를 rgba 문자열로 변환합니다.
 * @param {string} hex - e.g. '#E69F00'
 * @param {number} [alpha=0.15]
 * @returns {string}
 */
export function hexToRgba(hex, alpha = 0.15) {
  if (!hex || typeof hex !== 'string') return 'rgba(0, 0, 0, 0.05)';
  let cleaned = hex.replace('#', '');
  if (cleaned.length === 3) {
    cleaned = cleaned.split('').map((c) => c + c).join('');
  }
  const r = parseInt(cleaned.substring(0, 2), 16);
  const g = parseInt(cleaned.substring(2, 4), 16);
  const b = parseInt(cleaned.substring(4, 6), 16);

  if (isNaN(r) || isNaN(g) || isNaN(b)) {
    return 'rgba(0, 0, 0, 0.05)';
  }

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * 사용자의 알레르기 번호 배열을 오름차순으로 정렬하여
 * 순서대로 팔레트 색을 배정한 { [번호]: 색 } 객체를 반환합니다.
 * (10개를 넘으면 처음부터 반복 순환, 같은 알레르기 목록이면 항상 동일한 색 배정)
 *
 * @param {Array<number|string>} [userAllergies=[]]
 * @returns {Record<number, string>}
 */
export function getAllergenColorMap(userAllergies) {
  if (!Array.isArray(userAllergies) || userAllergies.length === 0) {
    return {};
  }

  // 중복 제거 및 유효 숫자 필터링 후 오름차순 정렬
  const validIds = Array.from(
    new Set(
      userAllergies
        .map((x) => (typeof x === 'number' ? x : parseInt(String(x).trim(), 10)))
        .filter((n) => !isNaN(n) && n >= 1 && n <= 19)
    )
  ).sort((a, b) => a - b);

  const colorMap = {};
  validIds.forEach((id, index) => {
    colorMap[id] = ALLERGEN_PALETTE[index % ALLERGEN_PALETTE.length];
  });

  return colorMap;
}

