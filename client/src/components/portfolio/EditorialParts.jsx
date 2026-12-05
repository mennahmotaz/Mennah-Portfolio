import Icon from "../Icon";
import { imageUrl } from "../../services/mediaUrl";
import { platforms, socialRows } from "./platforms";
import { useEffect, useMemo, useRef } from "react";
import { frondPaths } from "./palm";
import { external } from "./external";

export function Arrow() {
  return <Icon name="arrow-right" />;
}
export function PlayIcon() {
  return <Icon name="player-play" />;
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
      src={imageUrl(asset.secureUrl)}
      alt={asset.alt || ""}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
    />
  ) : null;
}
export function Action({ children, href, onClick, editTarget, icon, className = "", ...rest }) {
  if (!children) return null;
  const inner = (
    <>
      <span>{children}</span>
      <i aria-hidden="true">{icon ? <Icon name={icon} /> : <Arrow />}</i>
    </>
  );
  const classes = ("ep-action " + className).trim();
  return href ? (
    <a data-edit={editTarget} className={classes} href={href} {...rest}>
      {inner}
    </a>
  ) : (
    <button data-edit={editTarget} className={classes} onClick={onClick} {...rest}>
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
          <Icon name={row.icon || icon.icon}/>;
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
