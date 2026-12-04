import "@fontsource/cormorant-garamond/400.css";
import "./Loader.css";

// The single loading screen for the public site and the dashboard.
export default function Loader({ mark = "M" }) {
  return (
    <div className="app-loader" role="status" aria-label="Loading">
      <span className="app-loader-mark" aria-hidden="true">{mark}</span>
      <span className="app-loader-line" aria-hidden="true" />
    </div>
  );
}
