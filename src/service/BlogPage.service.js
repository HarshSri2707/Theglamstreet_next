// src/service/BlogPage.service.js
import axios from "axios";
import { VITE_BACKEND_URL } from "../../config";

const API_BASE_URL = VITE_BACKEND_URL;

// ── Helper: try both /blog and /blogs prefixes ────────────────────────────────
let BLOG_PREFIX = null; 
// ── getAllBlogs ───────────────────────────────────────────────────────────────
export const getAllBlogs = async () => {
  const urls = [
    `${API_BASE_URL}/blogs`,
    `${API_BASE_URL}/blog`,
  ];

  for (const url of urls) {
    try {
      const response = await axios.get(url);
      const data = response.data;

      // ✅ Handle both { success: true, blogs: [] } and { blogs: [] } formats
      if (data?.blogs && Array.isArray(data.blogs)) {
        return { success: true, blogs: data.blogs };
      }
      if (data?.success && Array.isArray(data?.blogs)) {
        return data;
      }
    } catch (err) {
      if (err.response?.status !== 404) {
        console.warn(`getAllBlogs: error from ${url}`, err.message);
      }
    }
  }

  return { success: false, blogs: [], message: "Failed to fetch blogs" };
};

// ── GetBlogsPage ──────────────────────────────────────────────────────────────
export const GetBlogsPage = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/blogpage`);
    if (response.data?.success) {
      return response.data;
    }
    return { success: false, data: null, message: response.data?.message || "API returned failure" };
  } catch (error) {
    console.error("Failed to fetch blog page settings:", error);
    return { success: false, data: null, message: error.message || "Network or server error", error: true };
  }
};

// ── GetBlogBySlug ─────────────────────────────────────────────────────────────
export const GetBlogBySlug = async (slug) => {
  try {
    const res = await axios.get(`${VITE_BACKEND_URL}/blogs/slug/${slug}`);
    // Backend direct blog object return karta hai, wrapper nahi
    return {
      success: true,
      blog: res.data  // res.data IS the blog object
    };
  } catch {
    
    return { success: false, blog: null ,};
  }
};