// service/contact.service.js
import axios from "axios";
import { VITE_BACKEND_URL } from "../../config.js";

const API = axios.create({
  baseURL: VITE_BACKEND_URL,
});

export const getContacts = () => API.get("/contacts");
export const submitContact = (data) => API.post("/contacts", data);