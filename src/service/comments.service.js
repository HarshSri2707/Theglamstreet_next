// src/service/comment.service.js
import axios from "axios";
import { VITE_BACKEND_URL } from "../../config";

const BASE = `${VITE_BACKEND_URL}/comments`;

/* PUBLIC */
export const submitComment      = (blogId, data) => axios.post(`${BASE}/blog/${blogId}`, data);
export const fetchApprovedComments = (blogId)    => axios.get(`${BASE}/blog/${blogId}/approved`);
