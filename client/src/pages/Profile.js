import { useParams } from "react-router-dom";

export default function Profile() {
  const { username } = useParams();

  return (
    <div>
      <div style={styles.header}>
        <div style={styles.avatar}></div>
        <div>
          <h2>{username}</h2>
          <p>@{username}</p>
        </div>
      </div>

      <h3>Лайкнутые треки</h3>
      <div style={styles.grid}>
        <div style={styles.track}>Track 1</div>
        <div style={styles.track}>Track 2</div>
      </div>
    </div>
  );
}

const styles = {
  header: {
    display: "flex",
    gap: 20,
    marginBottom: 30,
  },
  avatar: {
    width: 80,
    height: 80,
    background: "#333",
    borderRadius: "50%",
  },
  grid: {
    display: "flex",
    gap: 15,
  },
  track: {
    padding: 15,
    background: "#1a1a1a",
  },
};