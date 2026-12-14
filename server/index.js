import {createServer} from 'node:http';
import {db} from './db.js';

const CURRENT_USER = 'Nam';
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJsonBody = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return JSON.parse(raw || '{}');
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    const date = url.searchParams.get('date');
    const rooms = db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id ASC').all();
    if (!date) {
      return send(response, 200, rooms);
    }
    if (!ISO_DATE_RE.test(date)) {
      return send(response, 400, {error: 'Ngày không hợp lệ'});
    }
    const activeBookings = db
      .prepare(
        `SELECT id, room_id AS roomId, start_time AS startTime, end_time AS endTime
         FROM bookings
         WHERE date = ? AND status = 'active'
         ORDER BY start_time ASC, end_time ASC, id ASC`,
      )
      .all(date);

    const byRoom = new Map();
    for (const booking of activeBookings) {
      if (!byRoom.has(booking.roomId)) byRoom.set(booking.roomId, []);
      byRoom.get(booking.roomId).push({
        id: booking.id,
        startTime: booking.startTime,
        endTime: booking.endTime,
      });
    }

    const result = rooms.map((room) => ({
      ...room,
      bookings: byRoom.get(room.id) ?? [],
    }));
    return send(response, 200, result);
  }

  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const bookings = db
      .prepare(
        `SELECT
           b.id,
           b.room_id AS roomId,
           r.name AS roomName,
           b.owner,
           b.title,
           b.date,
           b.start_time AS startTime,
           b.end_time AS endTime,
           b.status
         FROM bookings b
         JOIN rooms r ON r.id = b.room_id
         WHERE b.owner = ?
         ORDER BY b.date ASC, b.start_time ASC, b.id ASC`,
      )
      .all(CURRENT_USER);
    return send(response, 200, bookings);
  }

  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let payload;
    try {
      payload = await readJsonBody(request);
    } catch {
      return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ'});
    }

    const roomId = Number(payload.roomId);
    const owner = CURRENT_USER;
    const title = String(payload.title ?? '').trim();
    const date = String(payload.date ?? '').trim();
    const startTime = String(payload.startTime ?? '').trim();
    const endTime = String(payload.endTime ?? '').trim();

    if (
      !Number.isInteger(roomId) ||
      roomId <= 0 ||
      !title ||
      !ISO_DATE_RE.test(date) ||
      !TIME_RE.test(startTime) ||
      !TIME_RE.test(endTime) ||
      endTime <= startTime
    ) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }

    const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId);
    if (!room) {
      return send(response, 404, {error: 'Phòng họp không tồn tại'});
    }

    const clash = db
      .prepare(
        `SELECT id FROM bookings
         WHERE room_id = ? AND date = ? AND status = 'active' AND start_time < ? AND end_time > ?`,
      )
      .get(roomId, date, endTime, startTime);
    if (clash) {
      return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    }

    const info = db
      .prepare(
        `INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status)
         VALUES (?, ?, ?, ?, ?, ?, 'active')`,
      )
      .run(roomId, owner, title, date, startTime, endTime);

    return send(response, 201, {ok: true, id: Number(info.lastInsertRowid)});
  }

  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if (request.method === 'PATCH' && cancelMatch) {
    const bookingId = Number(cancelMatch[1]);
    const booking = db
      .prepare('SELECT id, owner, status FROM bookings WHERE id = ?')
      .get(bookingId);

    if (!booking || booking.owner !== CURRENT_USER) {
      return send(response, 404, {error: 'Không tìm thấy lịch đặt phòng'});
    }
    if (booking.status === 'cancelled') {
      return send(response, 400, {error: 'Lịch này đã được hủy trước đó'});
    }

    db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(bookingId);
    return send(response, 200, {ok: true, id: bookingId, status: 'cancelled'});
  }

  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
