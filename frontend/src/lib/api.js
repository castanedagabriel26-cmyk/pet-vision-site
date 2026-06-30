import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({ baseURL: API });

export const fetchProducts = async (params = {}) => {
  const { data } = await api.get("/products", { params });
  return data;
};

export const fetchProduct = async (id) => {
  const { data } = await api.get(`/products/${id}`);
  return data;
};

export const createOrder = async (payload) => {
  const { data } = await api.post("/orders", payload);
  return data;
};

export const fetchOrder = async (id) => {
  const { data } = await api.get(`/orders/${id}`);
  return data;
};

export const getRecommendations = async (profile) => {
  const { data } = await api.post("/recommend", profile);
  return data;
};

// Streaming chat via fetch + SSE-style parsing
export const streamChat = async (sessionId, message, onDelta, onDone, onError) => {
  try {
    const resp = await fetch(`${API}/chat/stream`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: sessionId, message }),
    });
    if (!resp.ok || !resp.body) throw new Error("Chat request failed");
    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n\n");
      buffer = lines.pop() || "";
      for (const line of lines) {
        const data = line.replace(/^data:\s*/, "").trim();
        if (!data) continue;
        try {
          const evt = JSON.parse(data);
          if (evt.delta) onDelta(evt.delta);
          else if (evt.done) onDone && onDone();
          else if (evt.error) onError && onError(evt.error);
        } catch {}
      }
    }
    onDone && onDone();
  } catch (e) {
    onError && onError(e.message);
  }
};
