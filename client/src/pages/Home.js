import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div>
      <h1>Leemee</h1>

      <button onClick={() => navigate("/create-room")}>
        Создать комнату
      </button>

      <button onClick={() => navigate("/room/123")}>
        Подключиться
      </button>
    </div>
  );
}