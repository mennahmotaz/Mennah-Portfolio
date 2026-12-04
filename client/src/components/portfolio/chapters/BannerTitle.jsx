import { useLayoutEffect, useRef } from "react";

export default function BannerTitle({ children, ...props }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    let alive = true;
    function fit() {
      if (!alive || !el.clientWidth) return;
      el.style.removeProperty("font-size");
      const range = document.createRange();
      range.selectNodeContents(el);
      const width = range.getBoundingClientRect().width;
      if (width > el.clientWidth) {
        const size = parseFloat(getComputedStyle(el).fontSize);
        el.style.fontSize = size * el.clientWidth / width * .985 + "px";
      }
    }
    let previousWidth;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width === previousWidth) return;
      previousWidth = entry.contentRect.width;
      fit();
    });
    observer.observe(el);
    fit();
    document.fonts?.ready.then(fit);
    return () => { alive = false; observer.disconnect(); };
  }, [children]);
  return <h2 ref={ref} {...props}>{children}</h2>;
}
