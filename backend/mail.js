import nodemailer from "nodemailer";
import { inquiryLabels } from "./validate.js";

const { SMTP_USER, SMTP_PASS } = process.env;
const OWNER_NAME = "Nandini Ray";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: SMTP_USER, pass: SMTP_PASS },
  connectionTimeout: 8000,
  greetingTimeout: 8000,
  socketTimeout: 8000,
});

export const verifyMail = () => transporter.verify();

const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const oneLine = (s) => s.replace(/[\r\n]+/g, " ");

/** The email you get. Pressing Reply writes straight to the sender. */
export function sendNotification({ name, email, company, inquiry, message }) {
  const label = inquiryLabels[inquiry];
  const replyLink = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent("Re: your message")}`;

  return transporter.sendMail({
    from: { name: "Portfolio", address: SMTP_USER },
    to: process.env.CONTACT_TO_EMAIL || SMTP_USER,
    replyTo: { name: oneLine(name), address: email },
    subject: oneLine(`[Portfolio] ${label} from ${name}`),
    text: `${name} <${email}>\nCompany: ${company || "—"}\nType: ${label}\n\n${message}`,
    html: `
      <h2>New portfolio message</h2>
      <p><strong>Name:</strong> ${esc(name)}</p>
      <p><strong>Email:</strong> ${esc(email)}</p>
      <p><strong>Company:</strong> ${esc(company || "—")}</p>
      <p><strong>Type:</strong> ${esc(label)}</p>
      <hr/>
      <p style="white-space:pre-wrap">${esc(message)}</p>
      <p><a href="${esc(replyLink)}" style="display:inline-block;padding:10px 18px;background:#111;color:#fff;border-radius:6px;text-decoration:none">Reply to ${esc(name)}</a></p>`,
  });
}

// The thank-you goes to an address anyone can type in, so it never repeats what
// was submitted. The name is used only if it can't carry a link.
const PLAIN_NAME = /^[\p{L}\p{M}'’ -]{1,40}$/u;

export function sendThankYou({ name, email }) {
  const greeting = `Hi ${PLAIN_NAME.test(name) ? name : "there"},`;
  const body =
    "Thank you for your response. I've received your message and will get back to you soon.";

  return transporter.sendMail({
    from: { name: OWNER_NAME, address: SMTP_USER },
    to: { name: "", address: email },
    subject: "Thank you for your message",
    text: `${greeting}\n\n${body}\n\n— ${OWNER_NAME}`,
    html: `<p>${esc(greeting)}</p><p>${esc(body)}</p><p>— ${OWNER_NAME}</p>`,
    headers: { "Auto-Submitted": "auto-replied" },
  });
}
