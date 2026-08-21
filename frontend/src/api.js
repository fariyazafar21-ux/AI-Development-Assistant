const API_BASE_URL = "http://127.0.0.1:8000";

/**
 * Wrapper around fetch() that:
 *  - prefixes the shared API base URL
 *  - attaches Authorization: Bearer <token> automatically from localStorage
 *  - on a 401 (missing/expired/invalid token), clears stored auth and
 *    redirects to /login instead of letting every page handle it separately
 *
 * Usage matches fetch(): apiFetch("/analyses") or apiFetch("/upload", { method: "POST", body: formData })
 * Don't set Content-Type manually for FormData uploads — the browser sets the
 * multipart boundary itself; only set it for JSON bodies.
 */
export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem("token");

  const headers = { ...(options.headers || {}) };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    window.location.href = "/login";
    // Stop the calling code from trying to read a body that's about to be abandoned
    throw new Error("Session expired. Redirecting to login...");
  }

  return response;
}

export { API_BASE_URL };