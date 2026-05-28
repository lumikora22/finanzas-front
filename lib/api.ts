import axios from "axios";

const api = axios.create({
  baseURL: "http://192.168.1.2:8000/api", // Tu URL de Django
});

export default api;
