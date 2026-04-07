import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="page-shell">
      <div className="hero-card">
        <div>
          <p className="eyebrow">SyncMusic</p>
          <h1>Синхронное прослушивание музыки без боли и костылей</h1>
          <p className="hero-text">
            Создавай комнаты, приглашай людей, управляй очередью и слушай музыку синхронно.
          </p>

          <div className="hero-actions">
            <Link to="/rooms" className="primary-btn">
              Перейти к комнатам
            </Link>
            <Link to="/upload" className="secondary-btn">
              Загрузить трек
            </Link>
          </div>
        </div>

        <div className="hero-user-card">
          <div className="hero-avatar">{user?.name?.[0] || "L"}</div>
          <h3>{user?.name || "Пользователь"}</h3>
          <p>@{user?.username || "unknown"}</p>
        </div>
      </div>
    </div>
  );
}