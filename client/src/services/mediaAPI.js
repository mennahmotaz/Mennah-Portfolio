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
    throw new Error(result.message || "Request failed");
  }

  return result;
}

function uploadToCloudinary(file, config, onProgress) {
  return new Promise((resolve, reject) => {
    const form = new FormData();

    form.append("file", file);
    form.append("api_key", config.apiKey);
    form.append("timestamp", String(config.timestamp));
    form.append("public_id", config.publicId);
    form.append("overwrite", "false");
    form.append("signature", config.signature);

    const xhr = new XMLHttpRequest();

    xhr.open(
      "POST",
      `https://api.cloudinary.com/v1_1/${config.cloudName}/${config.resourceType}/upload`,
    );

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress?.(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      let result;

      try {
        result = JSON.parse(xhr.responseText);
      } catch {
        reject(new Error("Invalid Cloudinary response"));
        return;
      }

      if (xhr.status < 200 || xhr.status >= 300) {
        reject(new Error(result.error?.message || "Cloudinary upload failed"));
        return;
      }

      resolve(result);
    };

    xhr.onerror = () => reject(new Error("Network upload failed"));
    xhr.onabort = () => reject(new Error("Upload cancelled"));
    xhr.ontimeout = () => reject(new Error("Upload timed out"));

    xhr.timeout = 120000;
    xhr.send(form);
  });
}

export const mediaAPI = {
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

  async upload(file, onProgress) {
    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");

    if (!isImage && !isVideo) {
      throw new Error("Only image and video files are supported");
    }

    const resourceType = isImage ? "image" : "video";

    const maxSize = isImage ? 10 * 1024 * 1024 : 80 * 1024 * 1024;

    if (file.size <= 0 || file.size > maxSize) {
      throw new Error(`File exceeds the ${isImage ? "10 MB" : "80 MB"} limit`);
    }

    const config = await request("/admin/media/signature", {
      method: "POST",
      body: JSON.stringify({ resourceType }),
    });

    const uploaded = await uploadToCloudinary(file, config, onProgress);

    if (!uploaded.signature || !uploaded.public_id || !uploaded.version) {
      throw new Error("Cloudinary returned incomplete upload data");
    }

    const completed = await request("/admin/media/complete", {
      method: "POST",
      body: JSON.stringify({
        publicId: uploaded.public_id,
        version: uploaded.version,
        signature: uploaded.signature,
        resourceType,
      }),
    });

    return completed.asset;
  },

  async delete(id) {
    return request(`/admin/media/${id}`, {
      method: "DELETE",
    });
  },
};
