import axios from "axios";
import { VITE_BACKEND_URL } from "../../config.js";

const API = axios.create({
  baseURL: VITE_BACKEND_URL,
});

export const getSubscribers = () => API.get("/subscribers");
export const deleteSubscriber = (email) =>
  API.post("/unsubscribe", { email });

export const subscribe = (email) => API.post("/subscribe", { email });
