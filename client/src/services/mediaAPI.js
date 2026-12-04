const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok || result.success === false) {
    throw Object.assign(new Error(result.message || "Request failed"), {status:response.status});
  }

  return result;
}

export async function mediaPost(path, body, signal) {
  return request("/admin/media/"+path,{method:"POST",body:JSON.stringify(body),signal});
}

export const mediaAPI = {
  async limits() {
    return request("/admin/media/limits");
  },

  async list({ type = "all", page = 1, limit = 24 } = {}) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (type !== "all") {
      params.set("type", type);
    }

    return request(`/admin/media?${params}`);
  },

  async delete(id) {
    return request(`/admin/media/${id}`, {
      method: "DELETE",
    });
  },
};
