const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body
        ? {
            "Content-Type": "application/json",
          }
        : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const issue = data.errors?.[0];
    const message = issue ? [issue.path?.slice(1).join("."), issue.message].filter(Boolean).join(" — ") : data.message;
    const error = new Error(message || "Something went wrong");

    error.status = response.status;
    error.data = data;

    throw error;
  }

  return data;
}

export const authAPI = {
  login: (credentials) =>
    apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),

  me: () => apiRequest("/auth/me"),

  logout: () =>
    apiRequest("/auth/logout", {
      method: "POST",
    }),
};

export const portfolioAPI = {
  getDraft: () => apiRequest("/admin/portfolio/draft"),

  saveEditorLabels: (version, labels) => apiRequest("/admin/portfolio/editor-labels", {method:"PUT", body:JSON.stringify({version,labels})}),

  saveDraft: (expectedVersion, content) =>
    apiRequest("/admin/portfolio/draft", {
      method: "PUT",
      body: JSON.stringify({
        expectedVersion,
        content,
      }),
    }),

  publish: (expectedDraftVersion) =>
    apiRequest("/admin/portfolio/publish", {
      method: "POST",
      body: JSON.stringify({
        expectedDraftVersion,
      }),
    }),

  restoreRevision: (id, expectedVersion) => apiRequest(`/admin/portfolio/revisions/${id}/restore`, {
    method: "POST",
    body: JSON.stringify({ expectedVersion }),
  }),

  getRevisions: (type = "") =>
    apiRequest(`/admin/portfolio/revisions${type ? `?type=${type}` : ""}`),

  getPublished: () => apiRequest("/portfolio"),
};
