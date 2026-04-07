import axios from "axios";

const API_URL =
  window.location.hostname === "localhost"
    ? "http://localhost:5000/api"
    : `http://${window.location.hostname}:5000/api`;

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

export default api;