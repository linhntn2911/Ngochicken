import { Link, useLocation } from 'react-router-dom';
import { unlockOrderAudio } from '../data/order-sound';
import { useAdminNotifications } from './AdminNotificationsContext';
import './AdminOrderNotifications.css';

export function AdminOrderNotifications() {
  const { pathname } = useLocation();
  const { unreadCount } = useAdminNotifications();

  const isNotificationsActive = pathname.startsWith('/admin/notifications');

  return (
    <div className="admin-notify">
      <div className="admin-notify__controls">
        <Link
          to="/admin/notifications"
          className={`admin-notify__bell${isNotificationsActive ? ' admin-notify__btn--on' : ''}`}
          aria-label={`Thông báo đơn mới (${unreadCount} chưa đọc)`}
          onClick={() => unlockOrderAudio()}
        >
          <span>🔔 Thông báo</span>
          {unreadCount > 0 ? (
            <span className="admin-notify__badge tabular-nums">{unreadCount}</span>
          ) : null}
        </Link>
      </div>
    </div>
  );
}
