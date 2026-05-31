import axios from "axios";

const api = axios.create({
  baseURL:
    process.env.REACT_APP_API_URL ||
    "https://happy-journey-gwmp.onrender.com",
});

export default api;
