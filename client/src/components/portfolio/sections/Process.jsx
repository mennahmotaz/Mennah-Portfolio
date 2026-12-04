import { useState } from "react";
import { Action, Detail, Lead, Photo } from "../EditorialParts";
import Skills from "./Skills";

import storyboard from "./process-assets/storyboard.webp";
import collage from "./process-assets/collage.webp";
import satin from "./process-assets/satin.webp";
import "./Process.css";

const referenceImages = new Map([
  ["/editorial/storyboard.webp", storyboard],
  ["/editorial/collage.webp", collage],
  ["/editorial/satin.webp", satin],
]);

export default function Process({ content, edit, visible, id }) {
  const [open, setOpen] = useState(false);
  const images = ["processOne","processTwo","processThree"].map(key=>({...edit[key],key}))
    .filter(asset => asset?.secureUrl)
    .map(asset => ({ ...asset, secureUrl: referenceImages.get(asset.secureUrl) || asset.secureUrl }));
  return (
    <section className="process-editorial" id={id}>
      {visible("process") && (
        <>
          <Lead targets={["editorial:processLabel","editorial:processHeading"]} label={edit.processLabel} heading={edit.processHeading}>
            {!!content.process.length && (
              <Action editTarget="process" onClick={() => setOpen(true)}>{edit.processAction}</Action>
            )}
          </Lead>
          {images.length > 0 && (
            <div className="process-frames" style={{ "--frame-count": images.length }}>
              {images.map((asset, index) => <Photo editTarget={"editorial:"+asset.key} key={index} asset={asset} />)}
            </div>
          )}
        </>
      )}
      {(visible("skills") || visible("experience")) && (
        <Skills content={content} edit={edit} visible={visible} />
      )}
      {open && visible("process") && (
        <Detail title={edit.processHeading} closeLabel={edit.closeLabel} onClose={() => setOpen(false)}>
          <ol className="ep-steps">
            {content.process.map((p, i) => (
              <li key={p._id ?? i}>
                <b>{String(i + 1).padStart(2, "0")}</b>
                <div>
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </Detail>
      )}
    </section>
  );
}
