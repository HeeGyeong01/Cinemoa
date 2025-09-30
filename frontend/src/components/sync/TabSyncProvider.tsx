'use client';

import { useEffect } from 'react';
import { useNotificationStore } from '@/stores/notificationStore';

/**
 * 여러 브라우저 탭 간의 알림 상태를 동기화하는 컴포넌트
 * 
 * 문제: 한 탭에서 알림을 받아도 다른 탭에서는 UI가 업데이트되지 않는 문제
 * 해결: localStorage의 'storage' 이벤트를 감지하여 다른 탭의 상태 변경을 동기화
 */
export default function TabSyncProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // 스토리지 변경을 감지하는 이벤트 리스너 함수
    const syncTabs = (event: StorageEvent) => {
      // 'notification-storage' 키의 값이 다른 탭에 의해 변경되었을 때
      if (event.key === 'notification-storage') {
        // console.log('다른 탭의 알림 상태 변경 감지! 상태를 동기화합니다.');
        
        // localStorage로부터 최신 상태를 다시 불러와 현재 탭의 스토어에 적용(rehydrate)
        useNotificationStore.persist.rehydrate();
      }
    };

    // 'storage' 이벤트 리스너 등록
    // 이 이벤트는 현재 탭이 아닌 다른 탭에서 localStorage를 변경했을 때만 발생
    window.addEventListener('storage', syncTabs);

    // 컴포넌트가 언마운트될 때 리스너 정리
    return () => {
      window.removeEventListener('storage', syncTabs);
    };
  }, []);

  return <>{children}</>;
}
