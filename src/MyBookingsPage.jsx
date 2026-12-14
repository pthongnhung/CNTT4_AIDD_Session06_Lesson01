import {useCallback, useEffect, useState} from 'react';
import {CURRENT_USER, formatDateVN} from './dateUtils.js';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({type: '', text: ''});
  const [pendingCancel, setPendingCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/bookings?owner=${encodeURIComponent(CURRENT_USER)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Không thể tải danh sách lịch đặt phòng');
      setBookings(data);
    } catch (err) {
      setFeedback({type: 'error', text: err.message || 'Không thể tải danh sách lịch đặt phòng'});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    if (!pendingCancel) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !cancelling) {
        setPendingCancel(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pendingCancel, cancelling]);

  const closeConfirm = () => {
    if (!cancelling) setPendingCancel(null);
  };

  const confirmCancel = async () => {
    if (!pendingCancel) return;
    setCancelling(true);
    setFeedback({type: '', text: ''});
    try {
      const response = await fetch(`/api/bookings/${pendingCancel.id}/cancel`, {
        method: 'PATCH',
      });
      const result = await response.json();
      if (!response.ok) {
        setFeedback({type: 'error', text: result.error || 'Không thể hủy lịch'});
      } else {
        setPendingCancel(null);
        setFeedback({type: 'success', text: 'Đã hủy lịch thành công'});
        await loadBookings();
      }
    } catch {
      setFeedback({type: 'error', text: 'Không thể kết nối máy chủ'});
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section aria-labelledby="my-bookings-heading">
      <h1 id="my-bookings-heading" className="page-title">Lịch của tôi</h1>

      {feedback.text && (
        <p className={`feedback-message feedback-${feedback.type} page-feedback`} role="status">
          {feedback.text}
        </p>
      )}

      {loading ? (
        <p className="state-text">Đang tải danh sách lịch của bạn...</p>
      ) : bookings.length === 0 ? (
        <p className="state-text">Bạn chưa có lịch đặt phòng nào.</p>
      ) : (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isActive = booking.status === 'active';
            return (
              <article key={booking.id} className="card booking-card">
                <h2 className="card-title">{booking.title}</h2>
                <p className="card-meta">{booking.roomName}</p>
                <p className="card-meta">
                  {formatDateVN(booking.date)} · {booking.startTime}–{booking.endTime}
                </p>
                <div className="status-row">
                  <span className={`status-badge ${isActive ? 'status-active' : 'status-cancelled'}`}>
                    {isActive ? 'Đã đặt' : 'Đã hủy'}
                  </span>
                </div>
                {isActive && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => setPendingCancel(booking)}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {pendingCancel && (
        <div className="modal-backdrop" role="presentation" onClick={closeConfirm}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="cancel-dialog-title" className="modal-title">Xác nhận hủy lịch</h2>
            <p className="modal-body">
              Bạn có chắc chắn muốn hủy lịch <strong>{pendingCancel.title}</strong> tại{' '}
              {pendingCancel.roomName} ({formatDateVN(pendingCancel.date)} · {pendingCancel.startTime}–
              {pendingCancel.endTime}) không?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={closeConfirm}
                disabled={cancelling}
              >
                Quay lại
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={confirmCancel}
                disabled={cancelling}
              >
                {cancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
