import { useState } from "react";
import api from "../services/api";

export default function UploadMusic() {
  const [form, setForm] = useState({
    title: "",
    artist: "",
    album: "",
    year: "",
  });

  const [audioFile, setAudioFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const validate = () => {
    if (!form.title.trim()) return "Введите название трека";
    if (!form.artist.trim()) return "Введите исполнителя";
    if (!audioFile) return "Выбери mp3 файл";

    const allowedAudio = [".mp3", ".wav", ".ogg", ".m4a"];
    const lowerName = audioFile.name.toLowerCase();

    if (!allowedAudio.some((ext) => lowerName.endsWith(ext))) {
      return "Можно загружать только mp3 / wav / ogg / m4a";
    }

    if (form.year && (Number(form.year) < 1900 || Number(form.year) > 2100)) {
      return "Некорректный год";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);

      const data = new FormData();
      data.append("title", form.title);
      data.append("artist", form.artist);
      data.append("album", form.album);
      data.append("year", form.year);

      if (audioFile) data.append("audio", audioFile);
      if (coverFile) data.append("cover", coverFile);

      const res = await api.post("/tracks/upload", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setMessage(res.data.message || "Трек загружен");
      setForm({
        title: "",
        artist: "",
        album: "",
        year: "",
      });
      setAudioFile(null);
      setCoverFile(null);

      const audioInput = document.getElementById("audio-upload-input");
      const coverInput = document.getElementById("cover-upload-input");

      if (audioInput) audioInput.value = "";
      if (coverInput) coverInput.value = "";
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Ошибка загрузки трека");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="page-header">
        <h1>Загрузка музыки</h1>
        <p className="muted">
          Загружай свои mp3 локально. Внешние прямые ссылки больше не используются.
        </p>
      </div>

      <div className="card form-card">
        <form onSubmit={handleSubmit} className="stack-form">
          <label>
            Название трека
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Например: Моя игра"
            />
          </label>

          <label>
            Исполнитель
            <input
              type="text"
              name="artist"
              value={form.artist}
              onChange={handleChange}
              placeholder="Например: Баста"
            />
          </label>

          <label>
            Альбом
            <input
              type="text"
              name="album"
              value={form.album}
              onChange={handleChange}
              placeholder="Необязательно"
            />
          </label>

          <label>
            Год
            <input
              type="number"
              name="year"
              value={form.year}
              onChange={handleChange}
              placeholder="Например: 2025"
            />
          </label>

          <label>
            MP3 / WAV / OGG / M4A файл
            <input
              id="audio-upload-input"
              type="file"
              accept=".mp3,.wav,.ogg,.m4a,audio/*"
              onChange={(e) => setAudioFile(e.target.files[0])}
            />
          </label>

          <label>
            Обложка (необязательно)
            <input
              id="cover-upload-input"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/*"
              onChange={(e) => setCoverFile(e.target.files[0])}
            />
          </label>

          {error && <div className="error-box">{error}</div>}
          {message && <div className="success-box">{message}</div>}

          <button className="primary-btn" type="submit" disabled={loading}>
            {loading ? "Загрузка..." : "Загрузить трек"}
          </button>
        </form>
      </div>
    </div>
  );
}