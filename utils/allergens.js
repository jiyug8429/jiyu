/**
 * allergens.js — 학교급식 알레르기 19항목 상수
 *
 * NEIS 급식 데이터의 알레르기 번호와 동일한 순서입니다.
 * 급식 파싱·하이라이트 등 어디서든 이 배열을 공통으로 사용합니다.
 */

/**
 * @typedef {{ id: number, name: string, shortName: string }} Allergen
 */

/** @type {Allergen[]} */
export const ALLERGENS = [
  { id:  1, name: '난류', shortName: '난류' },
  { id:  2, name: '우유', shortName: '우유' },
  { id:  3, name: '메밀', shortName: '메밀' },
  { id:  4, name: '땅콩', shortName: '땅콩' },
  { id:  5, name: '대두', shortName: '대두' },
  { id:  6, name: '밀', shortName: '밀' },
  { id:  7, name: '고등어', shortName: '고등어' },
  { id:  8, name: '게', shortName: '게' },
  { id:  9, name: '새우', shortName: '새우' },
  { id: 10, name: '돼지고기', shortName: '돼지고기' },
  { id: 11, name: '복숭아', shortName: '복숭아' },
  { id: 12, name: '토마토', shortName: '토마토' },
  { id: 13, name: '아황산류', shortName: '아황산류' },
  { id: 14, name: '호두', shortName: '호두' },
  { id: 15, name: '닭고기', shortName: '닭고기' },
  { id: 16, name: '쇠고기', shortName: '쇠고기' },
  { id: 17, name: '오징어', shortName: '오징어' },
  { id: 18, name: '조개류(굴,전복,홍합 포함)', shortName: '조개류' },
  { id: 19, name: '잣', shortName: '잣' },
];

/**
 * 알레르기 번호(id)로 재료 이름(shortName)을 반환합니다.
 * @param {number|string} id
 * @returns {string}
 */
export function getAllergenName(id) {
  const num = typeof id === 'number' ? id : parseInt(String(id).trim(), 10);
  const found = ALLERGENS.find((a) => a.id === num);
  return found ? found.shortName : String(id ?? '');
}
