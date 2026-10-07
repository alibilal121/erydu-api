import axios from 'axios';

const api = axios.create({
  baseURL: 'https://realtime.erydu.com/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('market_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  // content and messages come back in the reader's language (Arabic until they choose otherwise)
  try { config.headers['x-lang'] = localStorage.getItem('market_locale') || 'ar'; } catch { config.headers['x-lang'] = 'ar'; }
  return config;
});

const SAFE_401_PATHS = [
  '/marketplace/teacher/application',
  '/marketplace/creator/',
  '/notifications',
];

api.interceptors.response.use(
  (r) => r,
  (e) => {
    if (e.response?.status === 401) {
      const cfg = e.config || {};
      const url = cfg.url || '';
      const hadAuth = !!(cfg.headers && (cfg.headers.Authorization || cfg.headers.authorization));
      const safe = SAFE_401_PATHS.some(p => url.indexOf(p) !== -1);
      // Only clear when WE sent a token AND the route isn't benign-401
      if (hadAuth && !safe) {
        localStorage.removeItem('market_token');
        localStorage.removeItem('market_user');
      }
    }
    return Promise.reject(e);
  }
);

export default api;

// ── convenience ──
export const listBooks       = (params) => api.get('/marketplace/books', { params }).then(r => r.data);
export const listCategories  = ()       => api.get('/marketplace/categories').then(r => r.data);
export const getFeatured     = ()       => api.get('/marketplace/books/featured').then(r => r.data);
export const getTrending     = ()       => api.get('/marketplace/books/trending').then(r => r.data);
export const getBook         = (id)     => api.get(`/marketplace/books/${id}`).then(r => r.data);
export const recordView      = (id)     => api.post(`/marketplace/books/${id}/view`).then(r => r.data).catch(() => null);
export const checkoutBook    = (id, couponCode = null) => api.post(`/marketplace/books/${id}/checkout`, couponCode ? { coupon_code: couponCode } : {}).then(r => r.data);
export const listMyPurchases = ()       => api.get('/marketplace/my-purchases').then(r => r.data);

// ── Reviews ──
export const listReviews      = (bookId, params) => api.get(`/marketplace/books/${bookId}/reviews`, { params }).then(r => r.data);
export const createReview     = (bookId, data) => api.post(`/marketplace/books/${bookId}/reviews`, data).then(r => r.data);
export const deleteReview     = (reviewId) => api.delete(`/marketplace/reviews/${reviewId}`).then(r => r.data);
export const voteReview       = (reviewId) => api.post(`/marketplace/reviews/${reviewId}/helpful`, {}).then(r => r.data);

// ── Wishlist ──
export const listWishlist     = () => api.get('/marketplace/wishlist').then(r => r.data);
export const addToWishlist    = (bookId) => api.post(`/marketplace/books/${bookId}/wishlist`, {}).then(r => r.data);
export const removeWishlist   = (bookId) => api.delete(`/marketplace/books/${bookId}/wishlist`).then(r => r.data);

// ── Preview ──
export const getPreview     = (bookId, lessonId) => api.get(`/marketplace/books/${bookId}/preview`, { params: lessonId ? { lesson: lessonId } : {} }).then(r => r.data);

// ── Progress ──
export const getProgress    = (bookId) => api.get(`/marketplace/books/${bookId}/progress`).then(r => r.data);
export const saveProgress   = (bookId, lessonId, pct, position) => api.post(`/marketplace/books/${bookId}/progress`, { lesson_id: lessonId, progress_pct: pct, position }).then(r => r.data);

// Same save, but it survives the tab closing: fetch with keepalive (axios requests are cancelled on unload).
export function saveProgressOnExit(bookId, lessonId, pct, position) {
  try {
    const token = localStorage.getItem('market_token');
    if (!token) return;
    fetch(`${api.defaults.baseURL}/marketplace/books/${bookId}/progress`, {
      method: 'POST', keepalive: true,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ lesson_id: lessonId, progress_pct: pct, position }),
    }).catch(() => {});
  } catch { /* nothing more to do while closing */ }
}

// The file behind a PDF / EPUB / text chapter (needs the sign-in token, so it is fetched, not linked).
export const fetchLessonFile = (bookId, lessonId, onProgress) =>
  api.get(`/marketplace/books/${bookId}/lessons/${lessonId}/file`, {
    responseType: 'arraybuffer',
    onDownloadProgress: (e) => onProgress && e.total && onProgress(Math.round((e.loaded / e.total) * 100)),
  }).then(r => r.data);
export const listInProgress = (limit = 5) => api.get('/marketplace/in-progress', { params: { limit } }).then(r => r.data);

// ── Teacher application ──
export const applyAsTeacher     = (data) => api.post('/marketplace/teacher/apply', data).then(r => r.data);
export const getMyApplication   = () => api.get('/marketplace/teacher/application').then(r => r.data);

// ── Teachers ──
export const getTopTeachers   = (limit = 12) => api.get('/marketplace/teachers', { params: { limit } }).then(r => r.data);
export const getTeacherProfile = (username) => api.get(`/marketplace/teachers/${username}`).then(r => r.data);

// ── Media URL resolver ──
// The /media/upload route returns paths like "/media/images/<file>" but the
// static mount is actually at /api/uploads/. This helper rewrites relative
// paths to the correct absolute URL for the API origin.
const API_ORIGIN = 'https://realtime.erydu.com';
export function mediaUrl(url) {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  // /media/images/foo.png → https://realtime.erydu.com/media/images/foo.png
  // (Apache serves /media/* directly from the realtime docroot)
  if (url.startsWith('/media/')) return API_ORIGIN + url;
  if (url.startsWith('/api/')) return API_ORIGIN + url;
  return API_ORIGIN + (url.startsWith('/') ? '' : '/') + url;
}


// ── Coupons ─────────────────────────────────────────────────────────
export const validateCoupon = (code, bookId) =>
  api.post('/marketplace/coupons/validate', { code, book_id: bookId }).then(r => r.data);


// ── Bundles ─────────────────────────────────────────────────────────
export const listBundles    = (params = {}) => api.get('/marketplace/bundles', { params }).then(r => r.data);
export const getBundle      = (id) => api.get(`/marketplace/bundles/${id}`).then(r => r.data);
export const checkoutBundle = (id, couponCode = null) => api.post(`/marketplace/bundles/${id}/checkout`, couponCode ? { coupon_code: couponCode } : {}).then(r => r.data);


// ── Public settings (hero overrides) ────────────────────────────────
export const getPublicSettings = () => api.get('/marketplace/settings/public').then(r => r.data);
