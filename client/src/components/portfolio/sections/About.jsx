import { Lead, PalmFrond, Photo } from "../EditorialParts";
import Icon from "../../Icon";
import { serviceIconName } from "../iconNames";
import referencePortrait from "./about-assets/portrait.webp";
import "./About.css";

export default function About({ id, about, edit }) {
  const asset = edit.aboutImage;
  const selected = asset?.secureUrl;
  const bundled = selected === "/editorial/studio.webp";
  const portrait = selected && {
    ...asset,
    secureUrl: bundled ? referencePortrait : selected,
    alt: bundled ? "Art director in her studio" : asset.alt,
  };

  return (
    <section className="about-editorial" id={id} data-spy>
      <div className="about-botanicals" aria-hidden="true">
        <PalmFrond className="about-palm-left" leaflets={18} />
        <PalmFrond className="about-palm-lower" leaflets={15} />
        <PalmFrond className="about-palm-right" leaflets={20} />
      </div>
      <div className="about-arch">
        <Photo editTarget="editorial:aboutImage" asset={portrait} />
      </div>
      <Lead targets={["editorial:aboutLabel","about:heading","about:description"]} label={edit.aboutLabel} heading={about.heading} intro={about.description} />
      <div data-edit="editorial:services" className="about-services">
        <p data-edit="editorial:servicesLabel" className="ep-label">{edit.servicesLabel}</p>
        <ul>
          {(edit.services || []).map((service, index) => service && (
            <li key={index}><Icon name={serviceIconName(edit, index)} /><span>{service}</span></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
