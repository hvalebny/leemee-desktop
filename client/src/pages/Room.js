import { useState } from "react";

export default function Room() {
  const [connected, setConnected] = useState(false);

  return (
    <div style={styles.container}>
      {/* LEFT SIDE */}
      <div style={styles.main}>
        {!connected ? (
          <div style={styles.connectBox}>
            <h2>Подключение к комнате</h2>
            <input placeholder="Введите имя" style={styles.input} />
            <button
              style={styles.button}
              onClick={() => setConnected(true)}
            >
              Подключиться
            </button>
          </div>
        ) : (
          <>
            {/* CURRENT TRACK */}
            <div style={styles.trackBox}>
              <h3>Сейчас играет</h3>
              <div style={styles.track}>
                <div style={styles.cover}></div>
                <div>
                  <div>Название трека</div>
                  <div style={{ color: "#aaa" }}>Исполнитель</div>
                </div>
              </div>
            </div>

            {/* PLAYER */}
            <div style={styles.player}>
              <button>⏮</button>
              <button>▶</button>
              <button>⏭</button>

              <div style={styles.progress}>
                <div style={styles.progressBar}></div>
              </div>
            </div>

            {/* CHAT */}
            <div style={styles.chat}>
              <h3>Чат</h3>
              <div style={styles.messages}></div>

              <div style={styles.chatInput}>
                <input placeholder="Сообщение..." style={styles.input} />
                <button style={styles.button}>Отправить</button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* RIGHT SIDE */}
      <div style={styles.sidebar}>
        <h3>Участники</h3>

        <div style={styles.user}>User1</div>
        <div style={styles.user}>User2</div>
        <div style={styles.user}>User3</div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    gap: 20,
  },

  main: {
    flex: 3,
  },

  sidebar: {
    flex: 1,
    background: "#111",
    padding: 15,
    borderRadius: 10,
  },

  connectBox: {
    background: "#111",
    padding: 30,
    borderRadius: 10,
    maxWidth: 400,
  },

  input: {
    width: "100%",
    padding: 10,
    marginTop: 10,
    background: "#1a1a1a",
    border: "none",
    color: "white",
  },

  button: {
    marginTop: 10,
    padding: 10,
    background: "#1db954",
    border: "none",
    color: "white",
    cursor: "pointer",
  },

  trackBox: {
    background: "#111",
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
  },

  track: {
    display: "flex",
    gap: 15,
    alignItems: "center",
  },

  cover: {
    width: 60,
    height: 60,
    background: "#333",
    borderRadius: 8,
  },

  player: {
    background: "#111",
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
    display: "flex",
    alignItems: "center",
    gap: 10,
  },

  progress: {
    flex: 1,
    height: 5,
    background: "#333",
    borderRadius: 5,
  },

  progressBar: {
    width: "30%",
    height: "100%",
    background: "#1db954",
  },

  chat: {
    background: "#111",
    padding: 20,
    borderRadius: 10,
  },

  messages: {
    height: 150,
    background: "#1a1a1a",
    marginBottom: 10,
  },

  chatInput: {
    display: "flex",
    gap: 10,
  },

  user: {
    padding: 10,
    background: "#1a1a1a",
    marginTop: 5,
    borderRadius: 5,
  },
};