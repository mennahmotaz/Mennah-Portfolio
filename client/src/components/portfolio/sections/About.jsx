import { Lead, PalmFrond, Photo, ServiceIcon } from "../EditorialParts";
import referencePortrait from "./about-assets/portrait.webp";
import "./About.css";

export default function About({ id, about, edit }) {
  const asset = edit.aboutImage;
  const selected = asset?.secureUrl;
  const local = selected && /^\/editorial\/[a-z0-9_-]+\.webp$/i.test(selected);
  const portrait = selected && {
    ...asset,
    secureUrl: local && selected !== "/editorial/studio.webp" ? selected : referencePortrait,
    alt: local && selected !== "/editorial/studio.webp" ? asset.alt : "Art director in her studio",
  };

  return (
    <section className="about-editorial" id={id} data-spy>
      <div className="about-botanicals" aria-hidden="true">
        <PalmFrond className="about-palm-left" leaflets={18} />
        <PalmFrond className="about-palm-lower" leaflets={15} />
        <PalmFrond className="about-palm-right" leaflets={20} />
      </div>
      <div className="about-arch">
        <Photo asset={portrait} />
      </div>
      <Lead label={edit.aboutLabel} heading={about.heading} intro={about.description} />
      <div className="about-services">
        <p className="ep-label">{edit.servicesLabel}</p>
        <ul>
          {(edit.services || []).filter(Boolean).map((service, index) => (
            <li key={index}><ServiceIcon index={index} /><span>{service}</span></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
