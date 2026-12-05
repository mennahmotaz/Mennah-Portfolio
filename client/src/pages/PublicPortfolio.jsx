import Loader from "../components/Loader";
import useTabIcon from "../hooks/useTabIcon";
import { useEffect, useLayoutEffect, useState } from "react";
import { portfolioAPI } from "../services/api";
import Homepage from "../components/portfolio/Homepage";
import DetailPage from "../components/portfolio/DetailPage";
import { applyScroll, parseDetailPath, useLinkInterceptor, useRoute } from "../router";

export default function PublicPortfolio() {
  const [content, setContent] = useState(null);
  useTabIcon(content?.editorial?.tabIcon);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const route = useRoute();
  useLinkInterceptor();

  // After every navigation: top of a detail page, or back to where the visitor was.
  useLayoutEffect(() => {
    if (content) applyScroll();
  }, [route.stamp, content]);

  useEffect(() => {
    portfolioAPI
      .getPublished()
      .then((result) => {
        setContent(result.content);
        document.title = `${result.content.profile.name} | Portfolio`;
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <Loader />;
  }

  if (!content) {
    return (
      <main className="min-h-screen bg-[#E8D7C5] flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <p className="text-xs tracking-[0.3em] text-[#B58D70]">PORTFOLIO</p>
          <h1 className="text-3xl font-semibold text-[#24251D] mt-5">
            Coming Soon
          </h1>
          <p className="text-sm text-[#737660] mt-4">
            {error || "This portfolio is being prepared."}
          </p>
          <a href="/admin" className="inline-block mt-7 text-sm underline">
            Admin Login
          </a>
        </div>
      </main>
    );
  }

  const detail = parseDetailPath(route.path);
  if (detail) {
    return <DetailPage key={route.path} content={content} kind={detail.kind} id={detail.id} />;
  }
  return <Homepage content={content} />;
}
