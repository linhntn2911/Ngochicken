import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AppEmpty } from '../../../../core/ui/AppEmpty';
import { formatVnd } from '../../../menu/domain/menu-entities';
import { playNewOrderChime } from '../../data/order-sound';
import { useAdminNotifications } from '../AdminNotificationsContext';
import './AdminNotificationsPage.css';

const NOTIFICATIONS_PAGE_SIZE = 5;

export default function AdminNotificationsPage() {
  const {
    alerts,
    unreadCount,
    soundEnabled,
    phoneAlertsEnabled,
    permission,
    customSoundName,
    soundError,
    toggleSound,
    togglePhoneAlerts,
    enablePhoneAlerts,
    markAllRead,
    markOneRead,
    uploadCustomSound,
    resetCustomSound,
  } = useAdminNotifications();

  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(alerts.length / NOTIFICATIONS_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleAlerts = alerts.slice(
    (safePage - 1) * NOTIFICATIONS_PAGE_SIZE,
    safePage * NOTIFICATIONS_PAGE_SIZE,
  );

  return (
    <div className="notify-page">
      <div className="notify-page__head">
        <div>
          <h1 className="notify-page__title">Thông báo đơn mới</h1>
          <p className="notify-page__sub">Chưa đọc: {unreadCount}</p>
        </div>
        {unreadCount > 0 ? (
          <button type="button" className="app-btn app-btn--secondary" onClick={markAllRead}>
            Đánh dấu đã xem
          </button>
        ) : null}
      </div>

      <section className="notify-sound-card" aria-label="Cài đặt thông báo và nhạc chuông">
        <div className="notify-sound-card__actions">
          <button
            type="button"
            className={`admin-notify__btn${soundEnabled ? ' admin-notify__btn--on' : ''}`}
            onClick={toggleSound}
            aria-pressed={soundEnabled}
          >
            {soundEnabled ? '🔔 Chuông: Đang bật' : '🔕 Chuông: Đang tắt'}
          </button>

          {permission === 'default' ? (
            <button
              type="button"
              className="app-btn app-btn--primary"
              onClick={() => void enablePhoneAlerts()}
            >
              📱 Cho phép gửi thông báo về điện thoại
            </button>
          ) : permission === 'granted' ? (
            <button
              type="button"
              className={`admin-notify__btn${phoneAlertsEnabled ? ' admin-notify__btn--on' : ''}`}
              onClick={togglePhoneAlerts}
              aria-pressed={phoneAlertsEnabled}
            >
              {phoneAlertsEnabled
                ? '📱 Thông báo điện thoại: Đang bật'
                : '📵 Thông báo điện thoại: Đang tắt'}
            </button>
          ) : permission === 'denied' ? (
            <span className="admin-notify__sound-error">
              📱 Thông báo đang bị chặn (hãy bật lại trong cài đặt trình duyệt)
            </span>
          ) : null}
        </div>

        <div className="notify-sound-card__title">
          Nhạc chuông báo đơn:{' '}
          <strong>{customSoundName ?? 'Mặc định ("Ngô chích cừn có đơn mới rồi nè!")'}</strong>
        </div>
        <div className="notify-sound-card__actions">
          <label className="admin-notify__upload-btn">
            Chọn file âm thanh
            <input
              type="file"
              accept="audio/*"
              className="skip-link"
              onChange={(e) => {
                void uploadCustomSound(e.target.files?.[0]);
                e.currentTarget.value = '';
              }}
            />
          </label>
          <button
            type="button"
            className="app-btn app-btn--secondary"
            onClick={() => playNewOrderChime()}
          >
            Nghe thử
          </button>
          {customSoundName ? (
            <button type="button" className="app-btn app-btn--secondary" onClick={resetCustomSound}>
              Dùng mặc định
            </button>
          ) : null}
        </div>
        {soundError ? (
          <p className="admin-notify__sound-error" role="alert">
            {soundError}
          </p>
        ) : null}
      </section>

      {alerts.length === 0 ? (
        <AppEmpty
          title="Chưa có thông báo đơn mới"
          description="Khi khách hàng gửi đơn mới từ bàn, thông báo sẽ hiển thị tại đây."
        />
      ) : (
        <>
          <ul className="notify-list">
            {visibleAlerts.map((alert) => (
              <li
                key={alert.orderId}
                className={`notify-item${!alert.read ? ' notify-item--unread' : ''}`}
              >
                <Link
                  to="/admin/orders"
                  className="notify-item__link"
                  onClick={() => markOneRead(alert.orderId)}
                >
                  <div className="notify-item__top">
                    <strong>{alert.tableName}</strong>
                    <strong className="tabular-nums">{formatVnd(alert.totalAmountVnd)}</strong>
                  </div>
                  <div className="notify-item__sub">
                    <span>
                      {alert.orderCode} · {alert.itemCount} món
                    </span>
                    {!alert.read ? <span className="notify-item__dot">Mới</span> : null}
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {totalPages > 1 ? (
            <div className="notify-pagination" role="navigation" aria-label="Phân trang thông báo">
              <button
                type="button"
                className="app-btn app-btn--secondary"
                disabled={safePage <= 1}
                onClick={() => setPage(safePage - 1)}
              >
                Trước
              </button>
              <span className="notify-pagination__info tabular-nums">
                Trang {safePage} / {totalPages}
              </span>
              <button
                type="button"
                className="app-btn app-btn--secondary"
                disabled={safePage >= totalPages}
                onClick={() => setPage(safePage + 1)}
              >
                Sau
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
