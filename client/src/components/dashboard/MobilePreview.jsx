import Homepage from "../portfolio/Homepage";
import "./MobilePreview.css";

function StatusIcons() {
  return (
    <div className="menna-phone-status-icons" aria-hidden="true">
      <svg viewBox="0 0 18 12" fill="none">
        <path
          d="M1 4.5C5.3.8 12.7.8 17 4.5M4 7.3c2.8-2.4 7.2-2.4 10 0M7.1 10c1.1-.9 2.7-.9 3.8 0"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <svg viewBox="0 0 16 12" fill="none">
        <rect
          x=".7"
          y="1.2"
          width="12.3"
          height="9.6"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.3"
        />
        <path
          d="M14.2 4v4"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <rect
          x="2.4"
          y="2.8"
          width="8.6"
          height="6.4"
          rx=".8"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}

export default function MobilePreview({ content }) {
  return (
    <section aria-label="Menna's Iphone preview" className="menna-preview-wrap">
      <h2 className="menna-preview-title">Menna's Iphone preview</h2>

      <div className="menna-iphone menna-iphone-lavender">
        <span className="menna-iphone-button menna-iphone-button-action" />
        <span className="menna-iphone-button menna-iphone-button-volume-up" />
        <span className="menna-iphone-button menna-iphone-button-volume-down" />
        <span className="menna-iphone-button menna-iphone-button-power" />

        <div className="menna-iphone-bezel">
          <div className="menna-iphone-screen">
            <div className="menna-iphone-status" aria-hidden="true">
              <span>9:41</span>
              <StatusIcons />
            </div>
            <div className="menna-dynamic-island" aria-hidden="true">
              <span />
            </div>

            <div className="menna-iphone-scroll">
              <div className="menna-iphone-safe-area">
                <Homepage content={content} preview />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
