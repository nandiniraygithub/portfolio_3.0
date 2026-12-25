import { inquiryTypes, type InquiryType } from "@/data/profile";

export type ContactInput = {
  name: string;
  email: string;
  company: string;
  inquiry: InquiryType;
  message: string;
};

export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

export const LIMITS = { name: 100, email: 254, company: 120, message: 4000 };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Shared by the browser form and the API route so both agree. */
export function validateContact(
  raw: Record<string, unknown>,
):
  | { ok: true; data: ContactInput }
  | { ok: false; errors: ContactErrors } {
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const data = {
    name: str(raw.name),
    email: str(raw.email),
    company: str(raw.company),
    inquiry: str(raw.inquiry) as InquiryType,
    message: str(raw.message),
  };
  const errors: ContactErrors = {};

  if (!data.name) errors.name = "Please tell me your name.";
  else if (data.name.length > LIMITS.name) errors.name = "That name is too long.";

  if (!data.email) errors.email = "I need an email to reply to.";
  else if (data.email.length > LIMITS.email || !EMAIL_RE.test(data.email))
    errors.email = "That doesn't look like a valid email.";

  if (data.company.length > LIMITS.company)
    errors.company = "That's a bit long. Shorten it?";

  if (!inquiryTypes.some((t) => t.value === data.inquiry))
    errors.inquiry = "Pick what this is about.";

  if (!data.message) errors.message = "Please write a message.";
  else if (data.message.length > LIMITS.message)
    errors.message = `Please keep it under ${LIMITS.message} characters.`;

  return Object.keys(errors).length
    ? { ok: false, errors }
    : { ok: true, data };
}
