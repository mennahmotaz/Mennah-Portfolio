import { Arrow, Detail } from "../EditorialParts";

export default function ContactForm({ contact, edit, onClose }) {
  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = `Portfolio enquiry from ${data.get("name")}`;
    const body = `${data.get("message")}\n\n— ${data.get("name")} (${data.get("email")})`;
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    onClose();
  }
  return (
    <Detail title={edit.formTitle} closeLabel={edit.closeLabel} onClose={onClose}>
      <p>{edit.formIntro}</p>
      <form className="ep-form" onSubmit={submit}>
        <label>
          <span>{edit.formName}</span>
          <input name="name" required maxLength={120} autoComplete="name" />
        </label>
        <label>
          <span>{edit.formEmail}</span>
          <input name="email" type="email" required maxLength={200} autoComplete="email" />
        </label>
        <label>
          <span>{edit.formMessage}</span>
          <textarea name="message" required rows={5} maxLength={4000} />
        </label>
        <button className="ep-action" type="submit">
          <span>{edit.formSend}</span>
          <i aria-hidden="true"><Arrow /></i>
        </button>
      </form>
    </Detail>
  );
}
