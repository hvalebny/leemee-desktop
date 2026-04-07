import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import socket from "../services/socket";
import { useAuth } from "../context/AuthContext";
import { usePlayer } from "../context/PlayerContext";

export default function Room() {
  const { id } = useParams();
  const { user } = useAuth();

  const {
    audioRef,
    playTrack,
    setTrackWithoutPlaying,
    togglePlay,
    stopTrack,
    currentTrack,
    isPlaying,
    seekTo,
    setCurrentTrack,
    setQueue,
    setIsPlaying,
  } = usePlayer();

  const [room, setRoom] = useState(null);
  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState("");
  const [tracks, setTracks] = useState([]);
  const [playerNotice, setPlayerNotice] = useState("");

  const syncingRef = useRef(false);
  const skipIncomingTrackIdRef = useRef(null);
  const lastSeekEmitRef = useRef(0);

  const fetchRoom = async () => {
    try {
      const res = await api.get(`/rooms/${id}`);
      setRoom(res.data.room);
    } catch (err) {
      console.error("Ошибка загрузки комнаты:", err);
    }
  };

  const fetchTracks = async () => {
    try {
      const res = await api.get("/tracks");
      setTracks(res.data.tracks || []);
    } catch (err) {
      console.error("Ошибка загрузки треков:", err);
    }
  };

  useEffect(() => {
    fetchRoom();
    fetchTracks();
  }, [id]);

  useEffect(() => {
    if (!user || !id) return;

    socket.emit("join_room", {
      roomId: id,
      username: user.username,
    });

    socket.on("users_update", (data) => {
      setUsers(data || []);
    });

    socket.on("messages_update", (data) => {
      setMessages(data || []);
    });

    socket.on("room_state", (data) => {
      if (data?.messages) setMessages(data.messages);
      if (data?.users) setUsers(data.users);
    });

    socket.on("player_update", async (player) => {
      if (!player || !audioRef.current) return;

      const audio = audioRef.current;
      const incomingTrack = player.track || null;
      const incomingId = incomingTrack?._id || null;
      const currentId = currentTrack?._id || null;

      try {
        syncingRef.current = true;

        if (
          incomingTrack &&
          skipIncomingTrackIdRef.current &&
          skipIncomingTrackIdRef.current === incomingId
        ) {
          skipIncomingTrackIdRef.current = null;
        } else if (incomingTrack && incomingId !== currentId) {
          const loaded = player.isPlaying
            ? await playTrack(incomingTrack, tracks)
            : await setTrackWithoutPlaying(incomingTrack, tracks);

          if (!loaded) {
            console.warn("Не удалось загрузить входящий трек");
            return;
          }
        }

        let targetTime = Number(player.currentTime || 0);

        if (player.isPlaying && player.updatedAt) {
          const drift = (Date.now() - player.updatedAt) / 1000;
          targetTime += drift;
        }

        if (!Number.isNaN(targetTime) && audio.readyState >= 1) {
          const diff = Math.abs((audio.currentTime || 0) - targetTime);
          if (diff > 0.45) {
            audio.currentTime = targetTime;
          }
        }

        if (player.isPlaying) {
          try {
            await audio.play();
            setIsPlaying(true);
          } catch (err) {
            console.warn("Sync play blocked:", err);
          }
        } else {
          audio.pause();
          setIsPlaying(false);
        }
      } catch (err) {
        console.error("player_update error:", err);
      } finally {
        setTimeout(() => {
          syncingRef.current = false;
        }, 200);
      }
    });

    return () => {
      socket.off("users_update");
      socket.off("messages_update");
      socket.off("room_state");
      socket.off("player_update");
    };
  }, [id, user, currentTrack, tracks, audioRef, setCurrentTrack, setQueue, setIsPlaying, playTrack, setTrackWithoutPlaying]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!messageInput.trim()) return;

    socket.emit("send_message", {
      roomId: id,
      username: user.username,
      text: messageInput,
    });

    setMessageInput("");
  };

  // ГЛАВНЫЙ ФИКС:
  // play() вызывается ТОЛЬКО после prepare+canplay
  // и только по прямому клику
  const handleSelectTrack = async (track) => {
    setPlayerNotice("");

    if (!track?.audioUrl) {
      setPlayerNotice("У трека нет корректного файла.");
      return;
    }

    try {
      skipIncomingTrackIdRef.current = track._id;

      const ok = await playTrack(track, tracks);

      if (!ok) {
        setPlayerNotice("Не удалось воспроизвести трек.");
        return;
      }

      socket.emit("change_track", {
        roomId: id,
        track,
      });

      socket.emit("player_play", {
        roomId: id,
        currentTime: 0,
      });
    } catch (err) {
      console.error("handleSelectTrack error:", err);
      setPlayerNotice("Браузер заблокировал воспроизведение.");
    }
  };

  const syncPlayPause = async () => {
    setPlayerNotice("");

    if (!currentTrack || !audioRef.current) {
      setPlayerNotice("Сначала выбери трек.");
      return;
    }

    const nowPlaying = await togglePlay();

    socket.emit(nowPlaying ? "player_play" : "player_pause", {
      roomId: id,
      currentTime: audioRef.current.currentTime || 0,
    });
  };

  const syncStop = () => {
    if (!audioRef.current) return;

    stopTrack();

    socket.emit("player_pause", {
      roomId: id,
      currentTime: 0,
    });

    socket.emit("player_seek", {
      roomId: id,
      currentTime: 0,
    });
  };

  const syncSeek = (seconds) => {
    if (!audioRef.current) return;

    seekTo(seconds);

    if (syncingRef.current) return;

    const now = Date.now();
    if (now - lastSeekEmitRef.current < 80) return;
    lastSeekEmitRef.current = now;

    socket.emit("player_seek", {
      roomId: id,
      currentTime: seconds,
    });
  };

  const handleSeekMouseUp = () => {
    if (!audioRef.current) return;

    socket.emit("player_seek", {
      roomId: id,
      currentTime: audioRef.current.currentTime || 0,
    });
  };

  const syncNext = async () => {
    if (!tracks.length || !currentTrack) return;

    const index = tracks.findIndex((t) => t._id === currentTrack._id);
    const nextIndex = index + 1 < tracks.length ? index + 1 : 0;
    const nextTrack = tracks[nextIndex];

    await handleSelectTrack(nextTrack);
  };

  const syncPrev = async () => {
    if (!tracks.length || !currentTrack) return;

    const index = tracks.findIndex((t) => t._id === currentTrack._id);
    const prevIndex = index - 1 >= 0 ? index - 1 : tracks.length - 1;
    const prevTrack = tracks[prevIndex];

    await handleSelectTrack(prevTrack);
  };

  if (!room) return <div className="page-shell">Загрузка комнаты...</div>;

  return (
    <div className="room-page">
      <div className="room-main">
        <div className="card">
          <h1>{room.name}</h1>
          <p className="muted">
            Код комнаты: <strong>{room.code}</strong>
          </p>

          <div className="room-player-card">
            <h3>Сейчас играет</h3>

            {currentTrack ? (
              <div className="current-track-box">
                <strong>{currentTrack.title}</strong>
                <p>{currentTrack.artist}</p>
                {currentTrack.album && <p>{currentTrack.album}</p>}
                {currentTrack.year && <p className="muted">{currentTrack.year}</p>}
              </div>
            ) : (
              <p className="muted">Трек не выбран</p>
            )}

            {playerNotice && (
              <div className="error-box" style={{ marginTop: 12 }}>
                {playerNotice}
              </div>
            )}

            <div className="room-controls">
              <button onClick={syncPrev}>⏮</button>
              <button onClick={syncPlayPause}>{isPlaying ? "⏸" : "▶"}</button>
              <button onClick={syncStop}>⏹</button>
              <button onClick={syncNext}>⏭</button>
            </div>

            <div style={{ marginTop: "18px" }}>
              <input
                type="range"
                min="0"
                max={audioRef.current?.duration || 0}
                value={audioRef.current?.currentTime || 0}
                onChange={(e) => syncSeek(Number(e.target.value))}
                onMouseUp={handleSeekMouseUp}
                onTouchEnd={handleSeekMouseUp}
              />
            </div>
          </div>
        </div>

        <div className="card">
          <h2>Библиотека треков</h2>
          <div className="track-list">
            {tracks.length ? (
              tracks.map((track) => (
                <div className="track-row" key={track._id}>
                  <div>
                    <strong>{track.title}</strong>
                    <p>{track.artist}</p>
                    {track.album && <p className="muted">{track.album}</p>}
                    {track.year && <p className="muted">{track.year}</p>}
                  </div>
                  <button className="ghost-btn" onClick={() => handleSelectTrack(track)}>
                    Выбрать
                  </button>
                </div>
              ))
            ) : (
              <p className="muted">Треков пока нет</p>
            )}
          </div>
        </div>
      </div>

      <aside className="room-sidebar">
        <div className="card">
          <h2>Участники</h2>
          <div className="user-list">
            {users.length ? (
              users.map((u, i) => (
                <div className="user-pill" key={i}>
                  @{u.username}
                </div>
              ))
            ) : (
              <p className="muted">Никого нет</p>
            )}
          </div>
        </div>

        <div className="card">
          <h2>Чат</h2>
          <div className="chat-box">
            {messages.length ? (
              messages.map((msg) => (
                <div className="chat-message" key={msg.id}>
                  <strong>@{msg.username}</strong>
                  <p>{msg.text}</p>
                </div>
              ))
            ) : (
              <p className="muted">Сообщений пока нет</p>
            )}
          </div>

          <form onSubmit={sendMessage} className="chat-form">
            <input
              placeholder="Написать сообщение..."
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
            />
            <button className="primary-btn" type="submit">
              Отправить
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}