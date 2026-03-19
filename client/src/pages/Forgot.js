import { Link } from "react-router-dom";

export default function Forgot() {
  return (
    <div>
      <h1>Восстановление</h1>

      <input placeholder="Email" />
      <button>Отправить</button>

      <Link to="/login">Назад</Link>
    </div>
  );
}