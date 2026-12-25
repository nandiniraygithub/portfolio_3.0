// Same rules as ../src/lib/contact.ts and the inquiry types in ../src/data/profile.ts.
// Keep them in step so the form and the server agree.

export const inquiryLabels = {
  "full-time": "Full-time opportunity",
  freelance: "Freelance project",
  collaboration: "Collaboration",
  other: "Something else",
};

const LIMITS = { name: 100, email: 254, company: 120, message: 4000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContact(raw) {
  const str = (v) => (typeof v === "string" ? v.trim() : "");
  const data = {
    name: str(raw.name),
    email: str(raw.email),
    company: str(raw.company),
    inquiry: str(raw.inquiry),
    message: str(raw.message),
  };
  const errors = {};

  if (!data.name) errors.name = "Please tell me your name.";
  else if (data.name.length > LIMITS.name) errors.name = "That name is too long.";

  if (!data.email) errors.email = "I need an email to reply to.";
  else if (data.email.length > LIMITS.email || !EMAIL_RE.test(data.email))
    errors.email = "That doesn't look like a valid email.";

  if (data.company.length > LIMITS.company)
    errors.company = "That's a bit long. Shorten it?";

  if (!Object.hasOwn(inquiryLabels, data.inquiry))
    errors.inquiry = "Pick what this is about.";

  if (!data.message) errors.message = "Please write a message.";
  else if (data.message.length > LIMITS.message)
    errors.message = `Please keep it under ${LIMITS.message} characters.`;

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}
