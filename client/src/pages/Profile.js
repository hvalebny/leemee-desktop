import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { usePlayer } from "../context/PlayerContext";

export default function Profile() {
  const { username } = useParams();
  const { user, refreshMe } = useAuth();
  const { playTrack } = usePlayer();

  const [profile, setProfile] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    username: "",
    email: "",
    avatar: "",
  });
  const [isEditing, setIsEditing] = useState(false);

  const isOwn = user?.username === username;

  const fetchProfile = async () => {
    const res = await api.get(`/users/${username}`);
    setProfile(res.data.user);

    if (isOwn) {
      setEditForm({
        name: res.data.user.name || "",
        username: res.data.user.username || "",
        email: res.data.user.email || "",
        avatar: res.data.user.avatar || "",
      });
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [username]);

  const handleSave = async () => {
    await api.put("/users/me/update", editForm);
    await refreshMe();
    await fetchProfile();
    setIsEditing(false);
  };

  if (!profile) return <div className="page-shell">Загрузка профиля...</div>;

  return (
    <div className="page-shell">
      <div className="profile-header">
        <div className="profile-avatar-large">
          {profile.avatar ? (
            <img src={profile.avatar} alt={profile.name} />
          ) : (
            <span>{profile.name?.[0] || "U"}</span>
          )}
        </div>

        <div className="profile-info">
          {isEditing ? (
            <>
              <input
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              />
              <input
                value={editForm.username}
                onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
              />
              <input
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
              />
              <input
                value={editForm.avatar}
                onChange={(e) => setEditForm({ ...editForm, avatar: e.target.value })}
                placeholder="URL аватарки"
              />
            </>
          ) : (
            <>
              <h1>{profile.name}</h1>
              <p>@{profile.username}</p>
              <p>{profile.email}</p>
            </>
          )}
        </div>

        {isOwn && (
          <div className="profile-actions">
            {isEditing ? (
              <button className="primary-btn" onClick={handleSave}>
                Сохранить
              </button>
            ) : (
              <button className="secondary-btn" onClick={() => setIsEditing(true)}>
                Редактировать
              </button>
            )}
          </div>
        )}
      </div>

      <div className="profile-grid">
        <div className="card">
          <h2>Лайкнутые треки</h2>
          <div className="track-list">
            {profile.likedTracks?.length ? (
              profile.likedTracks.map((track) => (
                <div className="track-row" key={track._id}>
                  <div>
                    <strong>{track.title}</strong>
                    <p>{track.artist}</p>
                  </div>
                  <button className="ghost-btn" onClick={() => playTrack(track, profile.likedTracks)}>
                    Играть
                  </button>
                </div>
              ))
            ) : (
              <p className="muted">Пока пусто</p>
            )}
          </div>
        </div>

        <div className="card">
          <h2>Загруженные треки</h2>
          <div className="track-list">
            {profile.uploadedTracks?.length ? (
              profile.uploadedTracks.map((track) => (
                <div className="track-row" key={track._id}>
                  <div>
                    <strong>{track.title}</strong>
                    <p>{track.artist}</p>
                  </div>
                  <button className="ghost-btn" onClick={() => playTrack(track, profile.uploadedTracks)}>
                    Играть
                  </button>
                </div>
              ))
            ) : (
              <p className="muted">Пока пусто</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}