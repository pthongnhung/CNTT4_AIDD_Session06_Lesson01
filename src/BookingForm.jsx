import {useEffect, useRef, useState} from 'react';
import {CURRENT_USER, DEFAULT_BOOKING_DATE, formatDateVN} from './dateUtils.js';

const createInitialForm = (roomId, date) => ({
  roomId: roomId ? String(roomId) : '1',
  owner: CURRENT_USER,
  title: '',
  date: date || DEFAULT_BOOKING_DATE,
  startTime: '09:00',
  endTime: '10:00',
});

export default function BookingForm({presetRoomId, presetDate, presetKey}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(() => createInitialForm(presetRoomId, presetDate));
  const [feedback, setFeedback] = useState({type: '', text: ''});
  const [submitting, setSubmitting] = useState(false);
  const dateInputRef = useRef(null);

  useEffect(() => {
    let active = true;
    fetch('/api/rooms')
      .then((response) => {
        if (!response.ok) throw new Error('Không thể tải danh sách phòng họp');
        return response.json();
      })
      .then((data) => {
        if (active) setRooms(data);
      })
      .catch(() => {
        if (active) setFeedback({type: 'error', text: 'Không thể tải danh sách phòng họp'});
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (presetKey > 0) {
      setForm((prev) => ({
        ...prev,
        roomId: presetRoomId ? String(presetRoomId) : prev.roomId,
        date: presetDate || prev.date,
      }));
      setFeedback({type: '', text: ''});
    }
  }, [presetRoomId, presetDate, presetKey]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm((prev) => ({...prev, [name]: event.target.value})),
  });

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setFeedback({type: '', text: ''});
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({...form, owner: CURRENT_USER}),
      });
      const result = await response.json();
      if (response.ok) {
        setFeedback({type: 'success', text: 'Đã đặt phòng'});
        setForm((prev) => ({...prev, title: ''}));
      } else {
        setFeedback({type: 'error', text: result.error || 'Không thể đặt phòng'});
      }
    } catch {
      setFeedback({type: 'error', text: 'Không thể kết nối máy chủ'});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="booking-heading">
      <h1 id="booking-heading" className="page-title">Đặt phòng</h1>
      <div className="card form-card">
        <form onSubmit={submit} noValidate className="booking-form">
          <div className="form-field">
            <label className="form-label" htmlFor="booking-room">Phòng</label>
            <select id="booking-room" className="form-control" {...field('roomId')}>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="booking-title">Nội dung</label>
            <input
              id="booking-title"
              type="text"
              className="form-control"
              placeholder="Ví dụ: Họp kế hoạch tuần"
              {...field('title')}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="booking-date">Ngày</label>
            <div className="date-input-box" onClick={() => dateInputRef.current?.showPicker?.()}>
              <span className="date-input-value">{formatDateVN(form.date)}</span>
              <input
                ref={dateInputRef}
                id="booking-date"
                type="date"
                className="date-input-native"
                value={form.date}
                onChange={(event) => {
                  if (event.target.value) setForm((prev) => ({...prev, date: event.target.value}));
                }}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label className="form-label" htmlFor="booking-start">Từ</label>
              <input id="booking-start" type="time" className="form-control" {...field('startTime')} />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="booking-end">Đến</label>
              <input id="booking-end" type="time" className="form-control" {...field('endTime')} />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Đang đặt...' : 'Đặt phòng'}
            </button>
          </div>

          {feedback.text && (
            <p className={`feedback-message feedback-${feedback.type}`} role="status">
              {feedback.text}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
