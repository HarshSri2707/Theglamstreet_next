import axios from "axios";
import { VITE_BACKEND_URL } from "../../config.js"; // ya jo bhi aapka config file hai

const API = axios.create({
  baseURL: `${VITE_BACKEND_URL}`,
});

export const getAboutPage = async () => {
  try {
    const response = await API.get("/about");   // ← yeh sahi endpoint hai
    return response;
  } catch (error) {
    console.error("❌ getAboutPage failed:", error?.response?.data || error.message);
    throw error; // ya custom error handling kar sakte ho
  }
};