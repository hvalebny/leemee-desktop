import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  return (
    <div>
      <h1>Вход</h1>

      <input placeholder="Email" />
      <input placeholder="Пароль" type="password" />

      <button
        onClick={() => {
          login();
          navigate("/");
        }}
      >
        Войти
      </button>

      <p>
        Нет аккаунта? <Link to="/register">Регистрация</Link>
      </p>

      <Link to="/forgot">Забыли пароль?</Link>
    </div>
  );
}