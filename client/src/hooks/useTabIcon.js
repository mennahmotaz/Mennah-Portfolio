import { useEffect } from "react";

export default function useTabIcon(asset) {
  const url = asset?.secureUrl;
  useEffect(() => {
    const link = document.querySelector('link[rel="icon"]');
    if (!link) return;
    const fallback = "/mennah-mark.svg";
    link.removeAttribute("type");
    link.href = url || fallback;
    return () => { link.href = fallback; };
  }, [url]);
}
