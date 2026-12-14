import {useEffect, useRef, useState} from 'react';
import {DEFAULT_ROOMS_DATE, formatDateVN} from './dateUtils.js';

export default function RoomsPage({onSelectRoom}) {
  const [selectedDate, setSelectedDate] = useState(DEFAULT_ROOMS_DATE);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const dateInputRef = useRef(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetch(`/api/rooms?date=${encodeURIComponent(selectedDate)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Không thể tải danh sách phòng họp');
        return data;
      })
      .then((data) => {
        if (active) setRooms(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Không thể tải danh sách phòng họp');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedDate]);

  return (
    <section aria-labelledby="rooms-heading">
      <h1 id="rooms-heading" className="page-title">Phòng họp</h1>

      <div className="date-filter">
        <label
          className="date-pill"
          htmlFor="rooms-date-input"
          onClick={() => dateInputRef.current?.showPicker?.()}
        >
          <span>Ngày: {formatDateVN(selectedDate)}</span>
          <input
            ref={dateInputRef}
            id="rooms-date-input"
            type="date"
            className="date-input-native"
            value={selectedDate}
            onChange={(event) => {
              if (event.target.value) setSelectedDate(event.target.value);
            }}
          />
        </label>
      </div>

      {error && (
        <p className="feedback-message feedback-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="state-text">Đang tải danh sách phòng họp...</p>
      ) : (
        <div className="card-grid">
          {rooms.map((room) => (
            <article key={room.id} className="card room-card">
              <h2 className="card-title">{room.name}</h2>
              <p className="card-meta">Sức chứa: {room.capacity} người</p>
              <div className="room-slots">
                {room.bookings && room.bookings.length > 0 ? (
                  room.bookings.map((slot) => (
                    <p key={slot.id} className="slot-text">
                      {slot.startTime}–{slot.endTime} đã đặt
                    </p>
                  ))
                ) : (
                  <p className="slot-text">Còn trống cả ngày</p>
                )}
              </div>
              <div className="card-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onSelectRoom(room.id, selectedDate)}
                >
                  Đặt phòng này
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
