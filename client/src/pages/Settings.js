export default function Settings() {
  return (
    <div style={styles.container}>
      <h1>Настройки</h1>

      <h3>Профиль</h3>
      <input placeholder="Имя" style={styles.input} />
      <input placeholder="Username" style={styles.input} />

      <h3>Пароль</h3>
      <input placeholder="Новый пароль" type="password" style={styles.input} />

      <button style={styles.button}>Сохранить</button>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: 500,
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
    marginTop: 20,
    padding: 10,
    background: "#1db954",
    border: "none",
    color: "white",
  },
};