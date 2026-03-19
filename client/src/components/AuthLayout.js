import { Link } from "react-router-dom";

export default function AuthLayout({ title, children, footer }) {
  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h1 style={styles.title}>{title}</h1>

        {children}

        <div style={styles.footer}>{footer}</div>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "80vh",
  },
  card: {
    width: 400,
    background: "#121212",
    padding: 30,
    borderRadius: 12,
    boxShadow: "0 0 20px rgba(0,0,0,0.5)",
  },
  title: {
    marginBottom: 20,
  },
  footer: {
    marginTop: 20,
    color: "#aaa",
    fontSize: 14,
  },
};