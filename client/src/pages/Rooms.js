import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function Rooms() {
  const [rooms, setRooms] = useState([]);

  const fetchRooms = async () => {
    const res = await api.get("/rooms");
    setRooms(res.data.rooms);
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <h1>Комнаты</h1>
          <p className="muted">Список всех доступных комнат.</p>
        </div>

        <Link to="/create-room" className="primary-btn">
          Создать комнату
        </Link>
      </div>

      <div className="rooms-grid">
        {rooms.length ? (
          rooms.map((room) => (
            <div className="card room-card" key={room._id}>
              <h3>{room.name}</h3>
              <p>Код: <strong>{room.code}</strong></p>
              <p>Хост: @{room.host?.username}</p>

              <Link to={`/room/${room._id}`} className="secondary-btn">
                Открыть
              </Link>
            </div>
          ))
        ) : (
          <div className="card">Комнат пока нет</div>
        )}
      </div>
    </div>
  );
}