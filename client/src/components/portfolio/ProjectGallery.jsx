import { useRef, useState } from "react";
import { imageUrl } from "../../services/mediaUrl";

export default function ProjectGallery({
  images = [],
  title = "Project",
  compact = false,
}) {
  const seen = new Set();

  const slides = images.filter((image) => {
    if (!image?.secureUrl) return false;

    const key = image.publicId || image.secureUrl;
    if (seen.has(key)) return false;

    seen.add(key);
    return image.resourceType !== "video";
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = Math.min(activeIndex, Math.max(slides.length - 1, 0));
  const activeImage = slides[safeIndex];
  const startX = useRef(null);

  if (!activeImage) return null;

  const move = (direction) => {
    setActiveIndex(
      (safeIndex + direction + slides.length) % slides.length,
    );
  };

  return (
    <div
      className="space-y-2 outline-none"
      tabIndex={0}
      onKeyDown={(e) => {
        if (slides.length < 2) return;
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}
    >
      <div
        className={`group relative overflow-hidden rounded-xl bg-black/5 touch-pan-y ${
          compact ? "h-40" : "aspect-[4/3]"
        }`}
        onPointerDown={(e) => { startX.current = e.clientX; }}
        onPointerUp={(e) => {
          if (startX.current === null || slides.length < 2) return;
          const dx = e.clientX - startX.current;
          startX.current = null;
          if (Math.abs(dx) > 45) move(dx < 0 ? 1 : -1);
        }}
      >
        <img
          key={activeImage.publicId || activeImage.secureUrl}
          src={imageUrl(activeImage.secureUrl)}
          alt={activeImage.alt || title}
          loading="lazy"
          className="ep-slide h-full w-full object-cover select-none"
          draggable={false}
        />

        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => move(-1)}
              aria-label={`Previous image for ${title}`}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/55 px-3 py-2 text-sm text-white opacity-100 transition hover:bg-black/75 md:opacity-0 md:group-hover:opacity-100"
            >
              ‹
            </button>

            <button
              type="button"
              onClick={() => move(1)}
              aria-label={`Next image for ${title}`}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/55 px-3 py-2 text-sm text-white opacity-100 transition hover:bg-black/75 md:opacity-0 md:group-hover:opacity-100"
            >
              ›
            </button>

            <span className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2.5 py-1 text-[10px] text-white">
              {safeIndex + 1} / {slides.length}
            </span>
          </>
        )}
      </div>

      {slides.length > 1 && (
        <div className="flex items-center justify-center gap-1.5">
          {slides.map((image, index) => (
            <button
              key={image.publicId || image.secureUrl}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show image ${index + 1} of ${slides.length}`}
              aria-current={index === safeIndex ? "true" : undefined}
              className={`h-1.5 rounded-full transition-all ${
                index === safeIndex
                  ? "w-5 bg-[var(--olive)]"
                  : "w-1.5 bg-[var(--ink)]/25"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
