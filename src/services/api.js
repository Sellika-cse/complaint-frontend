import axios from 'axios';

/**
 * Public API URL for production (Vercel/Netlify). Fallback: local FastAPI.
 * Set REACT_APP_API_URL=https://your-api.onrender.com in .env
 */
const BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';

/**
 * FastAPI backend — typical routes:
 * - POST /analyze — { complaint_text } — NLP + persist (Complaint-backend main)
 * - GET /complaints
 * - POST /complaints — SQLite-style CRUD (when implemented)
 */
const API = axios.create({
  baseURL: BASE_URL.replace(/\/$/, ''),
  headers: {
    'Content-Type': 'application/json',
  },
});

const TYPE_LABELS = {
  garbage: 'Garbage',
  water: 'Water Issue',
  road: 'Road Issue',
};

/** Build single complaint_text for POST /analyze (NLP: category, sentiment, location extraction). */
export function buildComplaintTextForAnalyze(data) {
  const typeLabel = TYPE_LABELS[data.category] || data.category || '';
  const parts = [];
  if (typeLabel) parts.push(`Complaint type: ${typeLabel}.`);
  if (data.location && String(data.location).trim()) {
    parts.push(`Location: ${String(data.location).trim()}.`);
  }
  parts.push(String(data.complaint_text || '').trim());
  return parts.join(' ');
}

/** Body for POST /complaints (SQLite / extended API). Extra fields ignored by minimal backends. */
export function buildComplaintCreateBody(data) {
  const originalText = String(data.complaint_text || '').trim();
  return {
    complaint_text: originalText,
    category: TYPE_LABELS[data.category] || data.category || 'Other',
    location: String(data.location || '').trim(),
    status: data.status || 'pending',
  };
}

export const getComplaints = async () => {
  const response = await API.get('/complaints');
  return response.data;
};

/**
 * Create complaint: POST /complaints when available; else POST /analyze with combined text.
 * Backend NLP can classify Garbage / Water / Road / Other, sentiment, and extract location.
 */
export const createComplaint = async (data) => {
  const body = buildComplaintCreateBody(data);
  try {
    const response = await API.post('/complaints', body);
    return response.data;
  } catch (error) {
    const status = error.response?.status;
    if (status === 404 || status === 405) {
      const complaint_text = buildComplaintTextForAnalyze(data);
      const response = await API.post('/analyze', { complaint_text });
      return response.data;
    }
    throw error;
  }
};

export const updateComplaint = async (id, payload) => {
  const response = await API.put(`/complaints/${id}`, payload);
  return response.data;
};

export const deleteComplaint = async (id) => {
  const response = await API.delete(`/complaints/${id}`);
  return response.data;
};

export default API;
