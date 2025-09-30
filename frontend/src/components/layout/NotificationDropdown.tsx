'use client';
import React, { useState, useRef, useEffect } from 'react';
import NotificationIcon from '@/components/icon/notificationIcon';
import PaymentSuccessIcon from '@/components/icon/paymentSuccessIcon';
import FundingSuccessIcon from '@/components/icon/fundingSuccessIcon';
import RefundIcon from '@/components/icon/refundIcon';
import VoteNotificationIcon from '@/components/icon/voteNotificationIcon';
import { markNotificationAsRead, markAllNotificationsAsRead } from '@/api/notification';
import { useNotificationStore } from '@/stores/notificationStore';
import { NotificationEventDto } from '@/types/notification';

// 기존 Notification 인터페이스는 제거하고 NotificationEventDto 사용

interface NotificationDropdownProps {
  isMobile?: boolean;
}

export default function NotificationDropdown({ isMobile = false }: NotificationDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showAllNotifications, setShowAllNotifications] = useState(false);

  // Store에서 알림 상태 가져오기
  const { notifications, isConnected, hasUnread } = useNotificationStore();

  const dropdownRef = useRef<HTMLDivElement>(null);
  const [isHovering, setIsHovering] = useState(false);

  // 드롭다운 위치만을 위한 화면 너비 감지 로직
  const [isNarrowScreen, setIsNarrowScreen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsNarrowScreen(window.innerWidth < 440);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // hover 상태 관리
  useEffect(() => {
    if (isNarrowScreen) return; // 모바일에서는 hover 로직 무시
    if (isHovering) {
      setIsOpen(true);
    } else {
      // hover가 끝나면 약간의 지연 후 닫기 (드롭다운으로 마우스 이동할 시간 확보)
      const timer = setTimeout(() => {
        setIsOpen(false);
        // 드롭다운이 닫힐 때 알림 표시 상태 리셋
        setShowAllNotifications(false);
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isHovering, isNarrowScreen]);

  const handleNotificationClick = (notification: NotificationEventDto) => {
    // 서버에 읽음 처리 (store 업데이트도 함께 처리됨)
    markNotificationAsRead(notification.eventId);
  };

  const handleMarkAllAsRead = () => {
    // 서버에 모든 알림 읽음 처리 요청 (store 업데이트도 함께 처리됨)
    markAllNotificationsAsRead();
  };

  const handleShowAllNotifications = () => {
    setShowAllNotifications(!showAllNotifications);
  };

  // 표시할 알림 개수 제한
  const NOTIFICATION_LIMIT = 8;
  const displayedNotifications = showAllNotifications ? notifications : notifications.slice(0, NOTIFICATION_LIMIT);
  const hasMoreNotifications = notifications.length > NOTIFICATION_LIMIT;

  const getNotificationIcon = (eventType: string) => {
    const iconSize = 30;

    switch (eventType) {
      case 'PAYMENT_SUCCESS':
        return '💳';
      // return <PaymentSuccessIcon width={iconSize} height={iconSize} />;
      case 'FUNDING_SUCCESS':
        return '🎉';
      // return <FundingSuccessIcon width={iconSize} height={iconSize} />;
      case 'FUNDING_FAILED_REFUNDED':
        // return '💰';
        // return '🪙';
        // return '💴';
        return '💸';
      // return <RefundIcon width={iconSize} height={iconSize} />;
      case 'FUNDING_REFUND':
        // return '💰';
        return '💸';
      // return <RefundIcon width={iconSize} height={iconSize} />;
      case 'VOTE_TO_FUNDING':
        return '📊';
      // return <VoteNotificationIcon width={iconSize} height={iconSize} />;
      default:
        return '🔔';
      // return <NotificationIcon width={iconSize} height={iconSize} stroke="#94A3B8" />;
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return '방금 전';
    if (diffInMinutes < 60) return `${diffInMinutes}분 전`;

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}시간 전`;

    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}일 전`;
  };

  const isNotificationRead = (notification: NotificationEventDto): boolean => {
    return notification.isRead ?? false;
  };

  return (
    <div className="relative !ml-1" ref={dropdownRef}>
      {/* 알림 아이콘 버튼 */}
      <button
        onMouseEnter={() => !isNarrowScreen && setIsHovering(true)}
        onMouseLeave={() => !isNarrowScreen && setIsHovering(false)}
        onClick={() => {
          if (isNarrowScreen) setIsOpen(!isOpen);
        }}
        className={`relative flex items-center justify-center rounded-full hover:bg-BG-1 transition-colors duration-200 ${isMobile ? 'w-6 h-6 p-1' : 'w-8 h-8 p-1.5'}`}
      >
        <NotificationIcon
          width={isMobile ? 26 : 30}
          height={isMobile ? 26 : 30}
          stroke="#94A3B8"
          fill={isNarrowScreen && isOpen ? "#F8FAFC" : "none"} // 조건부 fill
          className="hover:stroke-primary transition-colors duration-200"
        />
        {/* <NotificationIcon width={isMobile ? 26 : 30} height={isMobile ? 26 : 30} stroke="#94A3B8" className="hover:stroke-primary transition-colors duration-200" /> */}
        {/* 안 읽은 알림 배지 */}
        {hasUnread && (
          <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-[#e83045] rounded-full border-2 border-[#e83045] flex items-center justify-center">
            <div className="w-1 h-1 bg-[#e83045] rounded-full"></div>
          </div>
        )}
      </button>

      {/* 드롭다운 메뉴 */}
      {isOpen && (
        <div
          className={`absolute mt-2 bg-BG-0 border border-BG-1 rounded-lg shadow-lg z-50
            ${isNarrowScreen
              ? 'top-10 left-1/2 -translate-x-1/2 w-[70vw] max-w-[360px]'
              : 'top-12 right-0 w-80'}`}
          style={isNarrowScreen ? { position: 'fixed' } : {}}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
        >
          {/* 헤더 */}
          <div className="px-4 py-3 border-b border-BG-1">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-primary">알림</h3>
              <button onClick={handleMarkAllAsRead} className="text-xs text-tertiary hover:text-primary transition-colors">
                모두 읽음
              </button>
            </div>
          </div>

          {/* 알림 목록 */}
          <div
            className={`overflow-y-auto transition-all duration-300
              ${showAllNotifications
                ? 'max-h-[70vh]'
                : 'max-h-80'}`}
          >
            {notifications.length > 0 ? (
              displayedNotifications.map((notification: NotificationEventDto, index: number) => {
                const isRead = isNotificationRead(notification);
                return (
                  <div
                    key={`${notification.eventId}-${index}`}
                    onClick={() => handleNotificationClick(notification)}
                    className={`px-4 py-3 border-b border-BG-1 cursor-pointer hover:bg-BG-1 transition-colors ${!isRead ? 'bg-BG-1/50' : ''}`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="flex items-center justify-center w-6 h-6 mt-0.5">{getNotificationIcon(notification.eventType)}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <p className={`text-sm font-medium ${!isRead ? 'text-primary' : 'text-secondary'}`}>{notification.message}</p>
                          {!isRead && <div className="w-2 h-2 bg-primary rounded-full"></div>}
                        </div>
                        <p className="text-xs text-tertiary mt-1">{formatTimestamp(notification.timestamp)}</p>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="px-4 py-8 text-center">
                <div className="flex justify-center mb-2">
                  <NotificationIcon width={32} height={32} stroke="#94A3B8" />
                </div>
                <p className="text-sm text-tertiary">{isConnected ? '새로운 알림이 없습니다' : '알림 연결 중...'}</p>
                {!isConnected && <p className="text-xs text-red-500 mt-2">연결이 끊어졌습니다. 새로고침 후 다시 시도해주세요.</p>}
              </div>
            )}
          </div>

          {/* 푸터 */}
          {hasMoreNotifications && (
            <div className="px-4 py-3 border-t border-BG-1">
              <button onClick={handleShowAllNotifications} className="w-full text-sm text-primary hover:text-primary/80 transition-colors">
                {showAllNotifications ? `최근 알림 보기 (8개)` : `모든 알림 보기 (${notifications.length}개)`}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
