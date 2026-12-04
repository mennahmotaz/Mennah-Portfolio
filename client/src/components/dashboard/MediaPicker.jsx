import { useState } from "react";
import MediaLibrary from "./MediaLibrary";
import { imageUrl, videoUrl } from "../../services/mediaUrl";

export default function MediaPicker({
  label,
  value,
  onSelect,
  resourceType = "image",
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium">{label}</span>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-xs text-[#737660] underline"
        >
          {value?.secureUrl ? "Change Media" : "Choose Media"}
        </button>
      </div>

      {value?.secureUrl ? (
        <div className="relative rounded-xl overflow-hidden bg-[#E8D7C5] border border-[#24251D]/10">
          {resourceType === "video" ? (
            <video
              src={videoUrl(value.secureUrl)}
              controls
              className="w-full max-h-48 object-contain"
            />
          ) : (
            <img
              src={imageUrl(value.secureUrl, 800)}
              alt={value.alt || label}
              className="w-full h-40 object-cover"
            />
          )}

          <div className="flex justify-between items-center p-3">
            <span className="text-[10px] text-[#737660] truncate">
              {value.publicId}
            </span>

            <button
              type="button"
              onClick={() => onSelect(null)}
              className="text-xs text-red-600 shrink-0"
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="w-full border border-dashed border-[#24251D]/20 rounded-xl p-7 text-center hover:bg-[#E8D7C5]/30"
        >
          <span className="text-2xl block mb-2">
            {resourceType === "video" ? "▶" : "＋"}
          </span>

          <span className="text-xs text-[#737660]">
            Choose {resourceType} from Media Library
          </span>
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-3 md:p-6">
          <div className="bg-[#F3F0E9] w-full max-w-6xl max-h-[92vh] overflow-y-auto rounded-2xl p-5 md:p-8">
            <div className="flex justify-between items-center mb-7">
              <div>
                <h2 className="text-xl font-semibold">Select {resourceType}</h2>

                <p className="text-xs text-[#737660] mt-1">
                  Choose an existing asset from your library.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-10 h-10 rounded-full bg-white text-xl"
              >
                ×
              </button>
            </div>

            <MediaLibrary
              selectionMode
              resourceType={resourceType}
              onSelectAsset={(asset) => {
                onSelect({
                  publicId: asset.publicId,
                  assetId: asset.assetId,
                  secureUrl: asset.secureUrl,
                  resourceType: asset.resourceType,
                  format: asset.format,
                  bytes: asset.bytes,
                  width: asset.width,
                  height: asset.height,
                  alt: asset.alt || "",
                });

                setOpen(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
