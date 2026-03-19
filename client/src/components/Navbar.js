import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { logout } = useAuth();

  return (
    <div style={styles.nav}>
      <div>Leemee</div>

      <div style={styles.links}>
        <Link to="/">Главная</Link>
        <Link to="/create-room">Создать</Link>
        <Link to="/upload">Загрузить</Link>
        <Link to="/profile/test">Профиль</Link>
        <button onClick={logout} style={styles.button}>
          Выйти
        </button>
      </div>
    </div>
  );
}

const styles = {
  nav: {
    display: "flex",
    justifyContent: "space-between",
    padding: 15,
    background: "#111",
    color: "white",
  },
  links: {
    display: "flex",
    gap: 15,
    alignItems: "center",
  },
  button: {
    background: "red",
    border: "none",
    color: "white",
    padding: "5px 10px",
  },
};