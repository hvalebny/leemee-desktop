import { useState } from "react";
import api from "../services/api";

const isValidUrl = (value) => {
  if (!value) return false;
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
};

const isValidAudioUrl = (value) => {
  if (!isValidUrl(value)) return false;
  const lower = value.toLowerCase();

  return (
    lower.includes(".mp3") ||
    lower.includes(".wav") ||
    lower.includes(".ogg") ||
    lower.includes(".m4a") ||
    lower.includes("soundhelix")
  );
};

export default function Upload() {
  const [form, setForm] = useState({
    title: "",
    artist: "",
    album: "",
    year: "",
    cover: "",
    audioUrl: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setFieldErrors((prev) => ({
      ...prev,
      [e.target.name]: "",
    }));
  };

  const validate = () => {
    const errors = {};

    if (!form.title.trim()) errors.title = "Введи название трека";
    if (!form.artist.trim()) errors.artist = "Введи исполнителя";

    if (!form.audioUrl.trim()) {
      errors.audioUrl = "Вставь прямую ссылку на аудио";
    } else if (!isValidAudioUrl(form.audioUrl)) {
      errors.audioUrl = "Нужна рабочая прямая ссылка на .mp3/.wav/.ogg/.m4a";
    }

    if (form.cover && !isValidUrl(form.cover)) {
      errors.cover = "Обложка должна быть валидной ссылкой";
    }

    if (form.year) {
      const year = Number(form.year);
      if (Number.isNaN(year) || year < 1900 || year > 2100) {
        errors.year = "Год должен быть от 1900 до 2100";
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!validate()) return;

    try {
      setLoading(true);

      const res = await api.post("/tracks", {
        ...form,
        year: form.year ? Number(form.year) : null,
      });

      setMessage(`Трек "${res.data.track.title}" успешно добавлен`);
      setForm({
        title: "",
        artist: "",
        album: "",
        year: "",
        cover: "",
        audioUrl: "",
      });
      setFieldErrors({});
    } catch (err) {
      setError(err.response?.data?.message || "Ошибка загрузки трека");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="card form-card">
        <h1>Загрузка трека</h1>
        <p className="muted">
          Вставь метаданные и прямую ссылку на аудиофайл.
        </p>

        <form onSubmit={handleSubmit} className="form-grid">
          <div>
            <input
              name="title"
              placeholder="Название трека"
              value={form.title}
              onChange={handleChange}
            />
            {fieldErrors.title && <div className="error-box" style={{ marginTop: 8 }}>{fieldErrors.title}</div>}
          </div>

          <div>
            <input
              name="artist"
              placeholder="Исполнитель"
              value={form.artist}
              onChange={handleChange}
            />
            {fieldErrors.artist && <div className="error-box" style={{ marginTop: 8 }}>{fieldErrors.artist}</div>}
          </div>

          <div>
            <input
              name="album"
              placeholder="Альбом"
              value={form.album}
              onChange={handleChange}
            />
          </div>

          <div>
            <input
              name="year"
              placeholder="Год"
              value={form.year}
              onChange={handleChange}
            />
            {fieldErrors.year && <div className="error-box" style={{ marginTop: 8 }}>{fieldErrors.year}</div>}
          </div>

          <div>
            <input
              name="cover"
              placeholder="URL обложки"
              value={form.cover}
              onChange={handleChange}
            />
            {fieldErrors.cover && <div className="error-box" style={{ marginTop: 8 }}>{fieldErrors.cover}</div>}
          </div>

          <div>
            <input
              name="audioUrl"
              placeholder="URL mp3/audio"
              value={form.audioUrl}
              onChange={handleChange}
            />
            {fieldErrors.audioUrl && (
              <div className="error-box" style={{ marginTop: 8 }}>
                {fieldErrors.audioUrl}
              </div>
            )}
          </div>

          {message && <div className="success-box">{message}</div>}
          {error && <div className="error-box">{error}</div>}

          <button type="submit" className="primary-btn" disabled={loading}>
            {loading ? "Добавляем..." : "Добавить трек"}
          </button>
        </form>
      </div>
    </div>
  );
}