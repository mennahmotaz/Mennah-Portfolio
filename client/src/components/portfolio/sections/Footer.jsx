import { useState } from "react";
import { Action, Photo, Socials } from "../EditorialParts";
import ContactForm from "./ContactForm";

export default function Footer({ contact, edit, id }) {
  const [form, setForm] = useState(false);
  // Break long headings after the second word so they sit on two balanced lines.
  const words = (contact.heading || "").split(/\s+/).filter(Boolean);
  const heading = contact.heading?.includes("\n") || words.length < 4
    ? contact.heading
    : words.slice(0, 2).join(" ") + "\n" + words.slice(2).join(" ");
  return (
    <footer className="ep-footer" id={id} data-spy>
      <Photo className="ep-footer-photo" asset={edit.footerImage} />
      <div className="ep-footer-main">
        <h2>{heading}</h2>
        <hr />
        {contact.email && <Action onClick={() => setForm(true)}>{edit.contactAction}</Action>}
      </div>
      {(contact.description || contact.location) && (
        <div className="ep-footer-note">
          {contact.description && <p>{contact.description}</p>}
          {contact.location && <p>{contact.location}</p>}
        </div>
      )}
      <div className="ep-footer-bottom">
        <small>{edit.copyright}</small>
        <Socials contact={contact} />
        <span className="ep-footer-tick" aria-hidden="true" />
      </div>
      {form && <ContactForm contact={contact} edit={edit} onClose={() => setForm(false)} />}
    </footer>
  );
}
