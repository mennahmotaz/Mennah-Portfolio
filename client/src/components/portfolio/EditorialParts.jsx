import { platforms, socialRows } from "./platforms";
import { useEffect, useMemo, useRef } from "react";
import { frondPaths } from "./palm";
import { external } from "./external";

const arrowPath = "M5 12h14m-5-5 5 5-5 5";
export function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={arrowPath} />
    </svg>
  );
}
export function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
      <path d="M9.5 7.5v9l7-4.5z" />
    </svg>
  );
}

const serviceIcons = [
  // pen nib
  <path key="a" d="M4.5 19.5 6 15l9.5-9.5a2.1 2.1 0 0 1 3 3L9 18zM13.5 7.5l3 3M4.5 19.5l3.5-1" />,
  // soft square
  <g key="b"><rect x="4.5" y="5" width="15" height="15" rx="5" transform="rotate(-6 12 12)" /><path d="M8 8.4c1.6-.9 3.4-1 5-.3" /></g>,
  // play in circle
  <g key="c"><circle cx="12" cy="12" r="8.2" /><path d="M10.2 8.6v6.8l5.4-3.4z" fill="currentColor" /></g>,
  // chat bubbles
  <g key="d"><path d="M4 6.5a2.5 2.5 0 0 1 2.5-2.5h6A2.5 2.5 0 0 1 15 6.5v3a2.5 2.5 0 0 1-2.5 2.5H9l-3 2.4V12A2.5 2.5 0 0 1 4 9.5z" /><path d="M15.5 9.5h2A2.5 2.5 0 0 1 20 12v3a2.5 2.5 0 0 1-1.5 2.3V20l-3-2.5H13" /></g>,
  // bulb
  <g key="e"><path d="M9 17.5h6M10 20h4M12 3.5a5.5 5.5 0 0 0-3.3 9.9c.5.4.8 1 .8 1.6V15.5h5V15c0-.6.3-1.2.8-1.6A5.5 5.5 0 0 0 12 3.5z" /></g>,
];
export function ServiceIcon({ index = 0 }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {serviceIcons[index % serviceIcons.length]}
    </svg>
  );
}

const frondCache = new Map();
export function PalmFrond({ className = "", leaflets = 30, ...rest }) {
  const [rib, leaves] = useMemo(() => {
    const key = String(leaflets);
    if (!frondCache.has(key)) {
      const [r, ...l] = frondPaths({ leaflets });
      frondCache.set(key, [r, l.join("")]);
    }
    return frondCache.get(key);
  }, [leaflets]);
  return (
    <svg className={"ep-frond " + className} viewBox="0 0 100 100" aria-hidden="true" {...rest}>
      <path d={rib} fill="none" stroke="currentColor" strokeWidth=".7" />
      <path d={leaves} fill="currentColor" />
    </svg>
  );
}

export function Photo({ asset, eager = false, className = "", editTarget }) {
  return asset?.secureUrl ? (
    <img
      className={className}
      data-edit={editTarget}
      src={asset.secureUrl}
      alt={asset.alt || ""}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
    />
  ) : null;
}
export function Action({ children, href, onClick, editTarget }) {
  if (!children) return null;
  const inner = (
    <>
      <span>{children}</span>
      <i aria-hidden="true"><Arrow /></i>
    </>
  );
  return href ? (
    <a data-edit={editTarget} className="ep-action" href={href}>
      {inner}
    </a>
  ) : (
    <button data-edit={editTarget} className="ep-action" onClick={onClick}>
      {inner}
    </button>
  );
}
export function Lead({ label, heading, intro, children, targets = [] }) {
  return (
    <div className="ep-lead">
      <p data-edit={targets[0]} className="ep-label">{label}</p>
      <h2 data-edit={targets[1]}>{heading}</h2>
      {intro && <p data-edit={targets[2]}>{intro}</p>}
      {children}
    </div>
  );
}
export function Socials({ contact, showAll = false, only }) {
  return (
    <div className="ep-social">
      {socialRows(contact).map((row,i) => {
        if (!row.visible || (only && !only.includes(row.platform))) return null;
        const icon=platforms[row.platform] || platforms.custom, href=external(row.url);
        const label=row.label || icon.label;
        const mark=row.image?.secureUrl ? <img alt="" src={row.image.secureUrl} width="18" height="18"/> :
          <svg viewBox={icon.viewBox} fill={icon.stroke?"none":"currentColor"} stroke={icon.stroke?"currentColor":undefined}
            strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon.path}/></svg>;
        return href ? <a data-edit={"contact:socialLinks:"+i} key={i} href={href} aria-label={label} title={label} target="_blank" rel="noreferrer">{mark}</a> :
          showAll && <span data-edit={"contact:socialLinks:"+i} key={i} role="img" aria-label={label} title={label}>{mark}</span>;
      })}
    </div>
  );
}
export function Detail({ title, closeLabel, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="ep-dialog"
      aria-label={title}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <article>
        <button
          className="ep-dismiss"
          onClick={onClose}
          aria-label={closeLabel}
        >
          {closeLabel} ×
        </button>
        <h2>{title}</h2>
        {children}
      </article>
    </dialog>
  );
}
