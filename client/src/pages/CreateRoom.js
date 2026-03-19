export default function CreateRoom() {
  return (
    <div style={{ maxWidth: 400 }}>
      <h1>Создать комнату</h1>
      <input placeholder="Название" style={styles.input} />
      <button style={styles.button}>Создать</button>
    </div>
  );
}

const styles = {
  input: {
    width: "100%",
    padding: 10,
    marginTop: 10,
    background: "#1a1a1a",
    border: "none",
    color: "white",
  },
  button: {
    marginTop: 20,
    padding: 10,
    background: "#1db954",
    border: "none",
    color: "white",
  },
};