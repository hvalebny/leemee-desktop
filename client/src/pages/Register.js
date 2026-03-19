import { Link } from "react-router-dom";

export default function Register() {
  return (
    <div>
      <h1>Регистрация</h1>

      <input placeholder="Имя" />
      <input placeholder="Email" />
      <input placeholder="Пароль" type="password" />

      <button>Создать</button>

      <p>
        Уже есть аккаунт? <Link to="/login">Войти</Link>
      </p>
    </div>
  );
}