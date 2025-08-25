import { create } from "zustand";
import axios from "axios";

const API_URL = "http://localhost:3000/auth";

export const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem("user")) || null, 
  loading: false,
  error: null,

  // Register
  register: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await axios.post(`${API_URL}/register`, { email, password });
      alert(res.data.message || "Registration successful!");
      set({ loading: false });
    } catch (err) {
      console.log("Register error:", err.response?.data);
      set({ error: err.response?.data?.message || "Register failed", loading: false });
    }
  },

  // Login
  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await axios.post(`${API_URL}/login`, { email, password });
      const user = { email };
      localStorage.setItem("user", JSON.stringify(user));
      set({ user, loading: false });
    } catch (err) {
      console.log("Login error:", err.response?.data);
      set({ error: err.response?.data?.message || "Login failed", loading: false });
    }
  },

  // Logout
  logout: () => {
    localStorage.removeItem("user"); // remove user from storage
    set({ user: null });
  },
}));


