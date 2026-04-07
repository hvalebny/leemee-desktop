import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function CreateRoom() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [error, setError] = useState("");

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await api.post("/rooms", { name });
      navigate(`/room/${res.data.room._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Ошибка создания");
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await api.post("/rooms/join/by-code", {
        code: joinCode,
      });
      navigate(`/room/${res.data.room._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Ошибка входа");
    }
  };

  return (
    <div className="page-shell">
      <div className="two-column-grid">
        <form className="card form-card" onSubmit={handleCreate}>
          <h2>Создать комнату</h2>
          <input
            placeholder="Название комнаты"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button type="submit" className="primary-btn">
            Создать
          </button>
        </form>

        <form className="card form-card" onSubmit={handleJoin}>
          <h2>Подключиться по коду</h2>
          <input
            placeholder="Код комнаты"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
          />
          <button type="submit" className="secondary-btn">
            Войти
          </button>
        </form>
      </div>

      {error && <div className="error-box" style={{ marginTop: "20px" }}>{error}</div>}
    </div>
  );
}