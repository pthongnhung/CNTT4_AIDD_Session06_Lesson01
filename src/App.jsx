import {useEffect, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import RoomsPage from './RoomsPage.jsx';
import MyBookingsPage from './MyBookingsPage.jsx';

const NAV_ITEMS = [
  {id: 'book', hash: '#/book', label: 'Đặt phòng'},
  {id: 'rooms', hash: '#/rooms', label: 'Phòng họp'},
  {id: 'my-bookings', hash: '#/my-bookings', label: 'Lịch của tôi'},
];

function getPageFromHash() {
  const hash = window.location.hash;
  if (hash === '#/rooms') return 'rooms';
  if (hash === '#/my-bookings') return 'my-bookings';
  return 'book';
}

export default function App() {
  const [page, setPage] = useState(getPageFromHash);
  const [bookingPreset, setBookingPreset] = useState({roomId: null, date: null, key: 0});

  useEffect(() => {
    const onHashChange = () => setPage(getPageFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (nextPage) => {
    const target = NAV_ITEMS.find((item) => item.id === nextPage) || NAV_ITEMS[0];
    if (window.location.hash !== target.hash) {
      window.location.hash = target.hash;
    }
    setPage(target.id);
  };

  const handleSelectRoom = (roomId, date) => {
    setBookingPreset((prev) => ({roomId, date, key: prev.key + 1}));
    navigate('book');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand">Đặt phòng họp</span>
          <nav className="nav" aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => {
              const isActive = page === item.id;
              return (
                <a
                  key={item.id}
                  href={item.hash}
                  className={`nav-item${isActive ? ' active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    navigate(item.id);
                  }}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="page-container">
        {page === 'book' && (
          <BookingForm
            presetRoomId={bookingPreset.roomId}
            presetDate={bookingPreset.date}
            presetKey={bookingPreset.key}
          />
        )}
        {page === 'rooms' && <RoomsPage onSelectRoom={handleSelectRoom} />}
        {page === 'my-bookings' && <MyBookingsPage />}
      </main>
    </div>
  );
}
