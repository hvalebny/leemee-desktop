import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const res = await api.post("/auth/forgot", { email });
      setMessage(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Ошибка");
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Восстановление пароля</h1>
        <p className="auth-subtitle">Пока это базовая логика, но endpoint уже реальный.</p>

        <input
          type="email"
          placeholder="Твой email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {message && <div className="success-box">{message}</div>}
        {error && <div className="error-box">{error}</div>}

        <button type="submit" className="primary-btn">
          Отправить
        </button>

        <div className="auth-links">
          <Link to="/login">Назад ко входу</Link>
        </div>
      </form>
    </div>
  );
}