import { Photo, Socials } from "../EditorialParts";

export default function Footer({ contact, edit, id, spy = true }) {
  // Break long headings after the second word so they sit on two balanced lines.
  const words = (contact.heading || "").split(/\s+/).filter(Boolean);
  const heading = contact.heading?.includes("\n") || words.length < 4
    ? contact.heading
    : words.slice(0, 2).join(" ") + "\n" + words.slice(2).join(" ");
  return (
    <footer className="ep-footer" id={id} data-spy={spy || undefined}>
      <Photo editTarget="editorial:footerImage" className="ep-footer-photo" asset={edit.footerImage} />
      <div className="ep-footer-main">
        <h2>{heading}</h2>
        <hr />
        <address className="grid gap-2 not-italic">
          {contact.phone && <a data-edit="contact:phone" href={"tel:"+contact.phone.replace(/[^0-9+]/g,"")}>{contact.phone}</a>}
          {contact.email && <a data-edit="contact:email" href={"mailto:"+contact.email}>{contact.email}</a>}
        </address>
      </div>
      {(contact.description || contact.location) && (
        <div className="ep-footer-note">
          {contact.description && <p data-edit="contact:description">{contact.description}</p>}
          {contact.location && <p data-edit="contact:location">{contact.location}</p>}
        </div>
      )}
      <div className="ep-footer-bottom">
        <small data-edit="editorial:copyright">{edit.copyright}</small>
        <Socials contact={contact} />
        <span className="ep-footer-tick" aria-hidden="true" />
      </div>
    </footer>
  );
}
