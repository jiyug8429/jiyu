/**
 * AuthContext — Firebase 인증 + Firestore 알레르기 정보 전역 관리
 *
 * Context value:
 *  - user           : Firebase User 객체 (비로그인 시 null)
 *  - authLoading    : onAuthStateChanged 초기 응답 대기 중 여부
 *  - profileLoading : Firestore 문서 로딩 중 여부
 *  - allergies      : number[] | null
 *                     null  → Firestore 문서 없음(가입 후 알레르기 미설정)
 *                     []    → "해당 없음" 선택
 *                     [1,2] → 해당 항목 번호 배열
 *  - setAllergies   : (ids: number[]) => void  — 저장 성공 후 Context 즉시 반영
 *  - signOut        : () => Promise<void>
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

const AuthContext = createContext(null);

/**
 * AuthProvider — main.jsx에서 <App />을 감싸서 사용
 */
export function AuthProvider({ children }) {
  const [user, setUser]                   = useState(null);
  const [authLoading, setAuthLoading]     = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  // null = 문서 없음, [] = 해당 없음, [1,2,...] = 선택된 번호
  const [allergies, setAllergies]         = useState(null);

  /**
   * 로그인한 uid의 Firestore 문서를 읽어 allergies 상태를 갱신합니다.
   * - 문서 있음: allergies 배열로 설정
   * - 문서 없음: null 유지 (AllergySetup 표시 트리거)
   */
  const loadProfile = useCallback(async (uid) => {
    setProfileLoading(true);
    try {
      const snap = await getDoc(doc(db, 'users', uid));
      if (snap.exists()) {
        const data = snap.data();
        setAllergies(Array.isArray(data.allergies) ? data.allergies : []);
      } else {
        setAllergies(null); // 문서 없음 → 알레르기 설정 화면으로
      }
    } catch (err) {
      console.error('Firestore 프로필 로딩 오류:', err);
      setAllergies(null);
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser) {
        // 로그인 → 프로필 읽기
        await loadProfile(firebaseUser.uid);
      } else {
        // 로그아웃 → 초기화
        setAllergies(null);
        setProfileLoading(false);
      }

      setAuthLoading(false);
    });

    return unsubscribe;
  }, [loadProfile]);

  /** 로그아웃 */
  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    setAllergies(null);
  }, []);

  const value = {
    user,
    authLoading,
    profileLoading,
    allergies,
    setAllergies,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/** useAuth 훅 — Provider 외부에서 호출 시 명확한 에러 */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (ctx === null) {
    throw new Error('useAuth는 <AuthProvider> 안에서만 사용할 수 있습니다.');
  }
  return ctx;
}
