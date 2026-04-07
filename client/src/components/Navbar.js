import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <Link to="/" className="brand">
          SyncMusic
        </Link>
      </div>

      {user ? (
        <nav className="navbar-links">
          <Link to="/">Главная</Link>
          <Link to="/rooms">Комнаты</Link>
          <Link to="/create-room">Создать</Link>
          <Link to="/upload">Загрузка</Link>
          <Link to={`/profile/${user.username}`}>Профиль</Link>
          <Link to="/settings">Настройки</Link>
          <button className="ghost-btn" onClick={handleLogout}>
            Выйти
          </button>
        </nav>
      ) : (
        <nav className="navbar-links">
          <Link to="/login">Вход</Link>
          <Link to="/register">Регистрация</Link>
        </nav>
      )}
    </header>
  );
}