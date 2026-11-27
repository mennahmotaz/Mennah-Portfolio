import { useCallback, useEffect, useRef, useState } from "react";
import { mediaAPI } from "../../services/mediaAPI";

function formatBytes(bytes = 0) {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function MediaLibrary({
  selectionMode = false,
  multiple = false,
  resourceType = "all",
  excludedPublicIds = [],
  onSelectAsset,
  onConfirmSelection,
}) {
  const inputRef = useRef(null);

  const [media, setMedia] = useState([]);
  const [filter, setFilter] = useState(resourceType);
  const [uploads, setUploads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [selectedAssets, setSelectedAssets] = useState([]);

  const loadMedia = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await mediaAPI.list({
        type: filter,
        page: 1,
        limit: 100,
      });

      setMedia([...(result.media || []), ...(result.studioMedia || []).map(item => ({ ...item, _id: item.publicId, bundled: true }))]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadMedia();
  }, [loadMedia]);

  const handleUpload = async (event) => {
    const files = Array.from(event.target.files || []);

    event.target.value = "";

    for (const file of files) {
      const id = `${Date.now()}-${file.name}`;

      setUploads((current) => [
        {
          id,
          name: file.name,
          progress: 0,
          status: "uploading",
          error: "",
        },
        ...current,
      ]);

      try {
        await mediaAPI.upload(file, (progress) => {
          setUploads((current) =>
            current.map((item) =>
              item.id === id ? { ...item, progress } : item,
            ),
          );
        });

        setUploads((current) =>
          current.map((item) =>
            item.id === id
              ? { ...item, progress: 100, status: "success" }
              : item,
          ),
        );

        await loadMedia();
      } catch (err) {
        setUploads((current) =>
          current.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status: "error",
                  error: err.message,
                }
              : item,
          ),
        );
      }
    }
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(`Delete ${item.publicId} permanently?`);

    if (!confirmed) return;

    setDeleting(item._id);
    setError("");

    try {
      await mediaAPI.delete(item._id);

      setMedia((current) =>
        current.filter((mediaItem) => mediaItem._id !== item._id),
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(null);
    }
  };

  const copyUrl = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      setError("Could not copy URL. Check browser permissions.");
    }
  };

  const toggleSelectedAsset = (item) => {
    setSelectedAssets((current) =>
      current.some((asset) => asset._id === item._id)
        ? current.filter((asset) => asset._id !== item._id)
        : [...current, item],
    );
  };

  return (
    <div className="space-y-7">
      {/* HEADER */}

      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#B58D70]">
            Asset Management
          </p>

          <h2 className="text-2xl font-semibold mt-2">Media Library</h2>

          <p className="text-sm text-[#737660] mt-2">
            Upload and manage your portfolio images and videos.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {selectionMode && multiple && (
            <button
              type="button"
              disabled={selectedAssets.length === 0}
              onClick={() => onConfirmSelection?.(selectedAssets)}
              className="rounded-xl border border-[#24251D]/15 px-4 py-3 text-sm text-[#24251D] hover:bg-[#E8D7C5]/50 disabled:opacity-40"
            >
              Add Selected ({selectedAssets.length})
            </button>
          )}

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="bg-[#24251D] text-white rounded-xl px-5 py-3 text-sm hover:bg-[#737660]"
          >
            + Upload Media
          </button>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={
            resourceType === "image"
              ? "image/*"
              : resourceType === "video"
                ? "video/*"
                : "image/*,video/*"
          }
          multiple
          onChange={handleUpload}
          className="hidden"
        />
      </div>

      {/* UPLOAD LIMITS */}

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-white border border-[#24251D]/10 p-4">
          <p className="text-xs text-[#737660]">Maximum Image Size</p>
          <p className="text-xl font-semibold mt-2">10 MB</p>
        </div>

        <div className="rounded-xl bg-white border border-[#24251D]/10 p-4">
          <p className="text-xs text-[#737660]">Maximum Video Size</p>
          <p className="text-xl font-semibold mt-2">80 MB</p>
        </div>
      </div>

      {/* UPLOAD PROGRESS */}

      {uploads.length > 0 && (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-sm">Upload Activity</h3>

            <button
              onClick={() => setUploads([])}
              className="text-xs text-[#737660]"
            >
              Clear
            </button>
          </div>

          {uploads.map((upload) => (
            <div
              key={upload.id}
              className="bg-white border border-[#24251D]/10 rounded-xl p-4"
            >
              <div className="flex justify-between gap-3 text-sm">
                <span className="truncate">{upload.name}</span>

                <span className="text-[#737660] shrink-0">
                  {upload.status === "success"
                    ? "Completed"
                    : upload.status === "error"
                      ? "Failed"
                      : `${upload.progress}%`}
                </span>
              </div>

              <div className="h-1.5 rounded-full bg-[#E8D7C5] mt-3 overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    upload.status === "error" ? "bg-red-500" : "bg-[#737660]"
                  }`}
                  style={{ width: `${upload.progress}%` }}
                />
              </div>

              {upload.error && (
                <p className="text-xs text-red-600 mt-2">{upload.error}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ERROR */}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
          {error}
        </div>
      )}

      {/* FILTERS */}

      <div className="flex items-center gap-2 flex-wrap">
        {["all", "image", "video"].map((type) => (
          <button
            key={type}
            disabled={resourceType !== "all" && type !== resourceType}
            onClick={() => setFilter(type)}
            className={`px-5 py-2 rounded-full text-xs capitalize transition ${
              filter === type
                ? "bg-[#24251D] text-white"
                : "bg-white border border-[#24251D]/10 text-[#737660]"
            } disabled:opacity-40`}
          >
            {type === "all" ? "All Media" : `${type}s`}
          </button>
        ))}
      </div>

      {/* LIBRARY */}

      {loading ? (
        <div className="py-20 text-center text-sm text-[#737660]">
          Loading media...
        </div>
      ) : media.length === 0 ? (
        <div className="bg-white border border-dashed border-[#24251D]/20 rounded-2xl p-12 text-center">
          <p className="text-lg font-medium">Your library is empty</p>
          <p className="text-sm text-[#737660] mt-2">
            Upload your first image or video to get started.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {media.map((item) => (
            <article
              key={item._id}
              className="bg-white rounded-2xl overflow-hidden border border-[#24251D]/10 group"
            >
              <div className="aspect-square bg-[#E8D7C5] overflow-hidden relative">
                {item.resourceType === "image" ? (
                  <img
                    src={item.secureUrl}
                    alt={item.publicId}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <video
                    src={item.secureUrl}
                    muted
                    controls
                    preload="metadata"
                    className="w-full h-full object-cover"
                  />
                )}

                <span className="absolute top-2 left-2 text-[9px] uppercase bg-black/60 text-white px-2 py-1 rounded-full">
                  {item.resourceType}
                </span>
              </div>

              <div className="p-3">
                <p className="text-xs font-medium truncate">
                  {item.publicId.split("/").pop()}
                </p>

                <p className="text-[10px] text-[#737660] mt-1">
                  {formatBytes(item.bytes)} · {item.format}
                </p>

                {selectionMode ? (
                  multiple ? (
                    <button
                      type="button"
                      disabled={excludedPublicIds.includes(item.publicId)}
                      onClick={() => toggleSelectedAsset(item)}
                      className={`w-full mt-3 rounded-lg py-2 text-xs disabled:opacity-40 ${
                        excludedPublicIds.includes(item.publicId)
                          ? "bg-[#24251D]/5 text-[#737660]"
                          : selectedAssets.some((asset) => asset._id === item._id)
                            ? "bg-[#24251D] text-white"
                            : "bg-[#737660] text-white"
                      }`}
                    >
                      {excludedPublicIds.includes(item.publicId)
                        ? "Already Added"
                        : selectedAssets.some((asset) => asset._id === item._id)
                          ? "✓ Selected"
                          : "Select Image"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectAsset?.(item)}
                      className="w-full mt-3 rounded-lg bg-[#737660] text-white py-2 text-xs"
                    >
                      Select This Media
                    </button>
                  )
                ) : (
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => copyUrl(new URL(item.secureUrl, window.location.origin).href)}
                      className="flex-1 rounded-lg border border-[#24251D]/15 py-2 text-[10px]"
                    >
                      Copy URL
                    </button>

                    <button
                      onClick={() => handleDelete(item)}
                      disabled={item.bundled || deleting === item._id}
                      className="rounded-lg bg-red-50 text-red-600 px-3 py-2 text-[10px] disabled:opacity-50"
                    >
                      {item.bundled ? "Studio asset" : deleting === item._id ? "..." : "Delete"}
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="text-xs text-[#737660]">
        Uploads are stored in Cloudinary. Studio assets are included with the site.
      </p>
    </div>
  );
}
