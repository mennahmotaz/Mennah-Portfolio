import { useState } from "react";
import MediaLibrary from "./MediaLibrary";
import MediaPicker from "./MediaPicker";
import { imageUrl } from "../../services/mediaUrl";

const emptyImage = {
  publicId: "",
  assetId: "",
  secureUrl: "",
  resourceType: "image",
  format: "",
  alt: "",
  bytes: null,
  width: null,
  height: null,
};

function normalizeAsset(asset) {
  return {
    publicId: asset.publicId || "",
    assetId: asset.assetId || "",
    secureUrl: asset.secureUrl || "",
    resourceType: "image",
    format: asset.format || "",
    alt: asset.alt || "",
    bytes: Number.isFinite(asset.bytes) ? asset.bytes : null,
    width: Number.isFinite(asset.width) ? asset.width : null,
    height: Number.isFinite(asset.height) ? asset.height : null,
  };
}

export default function ProjectMediaEditor({
  cover,
  gallery = [],
  onChange,
  coverHeading = "Primary Project Cover",
  coverHelp = "This image represents the project in the portfolio.",
  galleryHeading = "Project Gallery",
}) {
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [notice, setNotice] = useState("");

  const currentCover = cover || emptyImage;
  const images = Array.isArray(gallery) ? gallery : [];

  const update = (nextCover, nextGallery) => {
    onChange({
      cover: nextCover || { ...emptyImage },
      gallery: nextGallery,
    });
  };

  const handleCoverSelect = (asset) => {
    if (!asset?.secureUrl) {
      update({ ...emptyImage }, images);
      return;
    }

    const nextCover = normalizeAsset(asset);
    const selectedIndex = images.findIndex(
      (image) => image.publicId === nextCover.publicId,
    );

    const nextGallery = images.filter(
      (image) => image.publicId !== nextCover.publicId,
    );

    if (
      currentCover.publicId &&
      currentCover.publicId !== nextCover.publicId &&
      !nextGallery.some((image) => image.publicId === currentCover.publicId)
    ) {
      if (selectedIndex >= 0) {
        nextGallery.splice(
          Math.min(selectedIndex, nextGallery.length),
          0,
          normalizeAsset(currentCover),
        );
      } else if (nextGallery.length < 30) {
        nextGallery.unshift(normalizeAsset(currentCover));
      }
    }

    update(nextCover, nextGallery.slice(0, 30));
  };

  const addAssets = (assets) => {
    const existing = new Set([
      currentCover.publicId,
      ...images.map((image) => image.publicId),
    ].filter(Boolean));

    const additions = assets
      .filter((asset) => asset.publicId && !existing.has(asset.publicId))
      .map(normalizeAsset);

    const availableSlots = Math.max(0, 30 - images.length);
    const accepted = additions.slice(0, availableSlots);

    update(currentCover, [...images, ...accepted]);
    setNotice(
      additions.length > accepted.length
        ? `Added ${accepted.length} images. A project can contain up to 30 gallery images.`
        : accepted.length
          ? `${accepted.length} image${accepted.length === 1 ? "" : "s"} added.`
          : "The selected images are already in this project.",
    );
    setLibraryOpen(false);
  };

  const setAsCover = (asset) => {
    handleCoverSelect(asset);
    setNotice("Primary cover updated. The previous cover was moved into the gallery.");
  };

  const updateAlt = (index, alt) => {
    const nextGallery = images.map((image, imageIndex) =>
      imageIndex === index ? { ...image, alt } : image,
    );

    update(currentCover, nextGallery);
  };

  const removeImage = (index) => {
    update(
      currentCover,
      images.filter((_, imageIndex) => imageIndex !== index),
    );
  };

  const moveImage = (from, to) => {
    if (to < 0 || to >= images.length || from === to) return;

    const nextGallery = [...images];
    const [moved] = nextGallery.splice(from, 1);
    nextGallery.splice(to, 0, moved);

    update(currentCover, nextGallery);
  };

  const handleDrop = (event, targetIndex) => {
    event.preventDefault();

    const transferIndex = Number(event.dataTransfer.getData("text/plain"));
    const sourceIndex = Number.isInteger(transferIndex)
      ? transferIndex
      : draggedIndex;

    if (sourceIndex !== null && sourceIndex >= 0) {
      moveImage(sourceIndex, targetIndex);
    }

    setDraggedIndex(null);
  };

  const excludedPublicIds = [
    currentCover.publicId,
    ...images.map((image) => image.publicId),
  ].filter(Boolean);

  return (
    <div className="space-y-5 md:col-span-2">
      <div className="rounded-2xl border border-[#24251D]/10 bg-white p-4 md:p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-[#24251D]">
            {coverHeading}
          </h3>
          <p className="text-xs text-[#737660] mt-1">
            {coverHelp}
          </p>
        </div>

        <MediaPicker
          label="Cover Image"
          value={currentCover}
          onSelect={handleCoverSelect}
          resourceType="image"
        />

        {currentCover.secureUrl && (
          <label className="block">
            <span className="mb-1 block text-[10px] text-[#737660]">
              Cover alternative text
            </span>
            <input
              type="text"
              value={currentCover.alt || ""}
              maxLength={500}
              onChange={(event) =>
                update(
                  { ...currentCover, alt: event.target.value },
                  images,
                )
              }
              placeholder="Describe the primary project image"
              className="w-full rounded-lg border border-[#24251D]/10 bg-[#F8F6F1] px-3 py-2 text-xs outline-none focus:border-[#B58D70]"
            />
          </label>
        )}
      </div>

      <div className="rounded-2xl border border-[#24251D]/10 bg-white p-4 md:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-[#24251D]">
              {galleryHeading}
            </h3>
            <p className="text-xs text-[#737660] mt-1">
              {images.length} of 30 images · Drag to reorder or use the arrow controls.
            </p>
          </div>

          <button
            type="button"
            disabled={images.length >= 30}
            onClick={() => setLibraryOpen(true)}
            className="rounded-xl bg-[#24251D] px-4 py-2.5 text-xs text-white hover:bg-[#737660] disabled:opacity-40"
          >
            + Add Images
          </button>
        </div>

        {notice && (
          <p className="rounded-lg bg-[#737660]/10 px-3 py-2 text-xs text-[#626650]">
            {notice}
          </p>
        )}

        {images.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#24251D]/20 px-5 py-10 text-center">
            <p className="text-sm font-medium text-[#24251D]">
              No gallery images yet
            </p>
            <p className="text-xs text-[#737660] mt-2">
              Add multiple images to show more views of this project.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {images.map((image, index) => (
              <article
                key={image.publicId || index}
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", String(index));
                  setDraggedIndex(index);
                }}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => handleDrop(event, index)}
                onDragEnd={() => setDraggedIndex(null)}
                className={`overflow-hidden rounded-xl border bg-[#F8F6F1] transition ${
                  draggedIndex === index
                    ? "border-[#B58D70] opacity-50"
                    : "border-[#24251D]/10"
                }`}
              >
                <div className="relative aspect-[4/3] bg-[#E8D7C5]">
                  <img
                    src={imageUrl(image.secureUrl, 800)}
                    alt={image.alt || `Project gallery image ${index + 1}`}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <span className="absolute left-2 top-2 rounded-full bg-black/65 px-2.5 py-1 text-[10px] text-white">
                    {String(index + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
                  </span>
                  <span className="absolute right-2 top-2 rounded-full bg-black/65 px-2.5 py-1 text-[10px] text-white">
                    Drag to move
                  </span>
                </div>

                <div className="space-y-3 p-3">
                  <label className="block">
                    <span className="mb-1 block text-[10px] text-[#737660]">
                      Alternative text
                    </span>
                    <input
                      type="text"
                      value={image.alt || ""}
                      maxLength={500}
                      onChange={(event) => updateAlt(index, event.target.value)}
                      placeholder="Describe this image"
                      className="w-full rounded-lg border border-[#24251D]/10 bg-white px-3 py-2 text-xs outline-none focus:border-[#B58D70]"
                    />
                  </label>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAsCover(image)}
                      className="flex-1 rounded-lg bg-[#737660] px-3 py-2 text-[10px] text-white hover:bg-[#626650]"
                    >
                      Set as Cover
                    </button>

                    <button
                      type="button"
                      onClick={() => moveImage(index, index - 1)}
                      disabled={index === 0}
                      aria-label="Move image up"
                      className="rounded-lg border border-[#24251D]/15 px-3 py-2 text-xs disabled:opacity-30"
                    >
                      ↑
                    </button>

                    <button
                      type="button"
                      onClick={() => moveImage(index, index + 1)}
                      disabled={index === images.length - 1}
                      aria-label="Move image down"
                      className="rounded-lg border border-[#24251D]/15 px-3 py-2 text-xs disabled:opacity-30"
                    >
                      ↓
                    </button>

                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      aria-label="Remove gallery image"
                      className="rounded-lg bg-red-50 px-3 py-2 text-[10px] text-red-600"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {libraryOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-3 md:p-6">
          <div className="max-h-[92vh] w-full max-w-6xl overflow-y-auto rounded-2xl bg-[#F3F0E9] p-5 md:p-8">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-[#24251D]">
                  Add Gallery Images
                </h2>
                <p className="mt-1 text-xs text-[#737660]">
                  Select multiple images, then confirm your selection.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setLibraryOpen(false)}
                className="h-10 w-10 rounded-full bg-white text-xl text-[#24251D]"
                aria-label="Close media library"
              >
                ×
              </button>
            </div>

            <MediaLibrary
              selectionMode
              multiple
              resourceType="image"
              excludedPublicIds={excludedPublicIds}
              onConfirmSelection={addAssets}
            />
          </div>
        </div>
      )}
    </div>
  );
}
