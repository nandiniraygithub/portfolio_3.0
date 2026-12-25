"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { inquiryTypes, profile, type InquiryType } from "@/data/profile";
import { LIMITS, validateContact, type ContactErrors } from "@/lib/contact";

type Status = "idle" | "sending" | "success" | "error";

export default function ContactForm({ defaultInquiry = "full-time" }: { defaultInquiry?: InquiryType }) {
  const formRef = useRef<HTMLFormElement>(null);
  const startedAt = useRef(0);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<ContactErrors>({});
  const [serverMsg, setServerMsg] = useState("");
  const [len, setLen] = useState(0);

  // Time-trap: when the form first appeared.
  useEffect(() => {
    startedAt.current = Date.now();
    // Pre-select the inquiry type from links like /contact?type=freelance.
    const t = new URLSearchParams(window.location.search).get("type");
    const select = formRef.current?.elements.namedItem("inquiry") as HTMLSelectElement | null;
    if (select && inquiryTypes.some((i) => i.value === t)) select.value = t!;
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const fd = new FormData(e.currentTarget);
    const raw = Object.fromEntries(fd.entries());

    const result = validateContact(raw);
    if (!result.ok) {
      setErrors(result.errors);
      setStatus("idle");
      const first = Object.keys(result.errors)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    setStatus("sending");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...result.data, website: raw.website ?? "", startedAt: startedAt.current }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.ok) {
        setStatus("success");
        formRef.current?.reset();
        setLen(0);
        return;
      }
      if (res.status === 422 && body.errors) {
        setErrors(body.errors);
        setStatus("idle");
        return;
      }
      setServerMsg(body.message || "Something went wrong. Please try again.");
      setStatus("error");
    } catch {
      setServerMsg("Couldn't reach the server. Check your connection and try again.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="form-done" role="status">
        <span className="form-done__icon" aria-hidden="true">✓</span>
        <h3>Message sent.</h3>
        <p>Thank you! I&rsquo;ll get back to you soon. A confirmation should reach your inbox shortly.</p>
        <button className="btn btn--sm" onClick={() => setStatus("idle")}>Send another</button>
      </div>
    );
  }

  const fieldProps = (k: keyof ContactErrors) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `err-${k}` : undefined,
  });
  const err = (k: keyof ContactErrors) =>
    errors[k] ? <p className="field__err" id={`err-${k}`}>{errors[k]}</p> : null;

  return (
    <form ref={formRef} className="form" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="cf-name">Name</label>
        <input id="cf-name" name="name" type="text" autoComplete="name" maxLength={LIMITS.name} required {...fieldProps("name")} />
        {err("name")}
      </div>

      <div className="field">
        <label htmlFor="cf-email">Email</label>
        <input id="cf-email" name="email" type="email" autoComplete="email" maxLength={LIMITS.email} required {...fieldProps("email")} />
        {err("email")}
      </div>

      <div className="field">
        <label htmlFor="cf-company">Company <span>(optional)</span></label>
        <input id="cf-company" name="company" type="text" autoComplete="organization" maxLength={LIMITS.company} {...fieldProps("company")} />
        {err("company")}
      </div>

      <div className="field">
        <label htmlFor="cf-inquiry">What&rsquo;s this about?</label>
        <select id="cf-inquiry" name="inquiry" defaultValue={defaultInquiry} {...fieldProps("inquiry")}>
          {inquiryTypes.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
        {err("inquiry")}
      </div>

      <div className="field field--full">
        <label htmlFor="cf-message">Project or opportunity details</label>
        <textarea
          id="cf-message" name="message" rows={6} maxLength={LIMITS.message} required
          onChange={(e) => setLen(e.target.value.length)}
          {...fieldProps("message")}
        />
        <p className="field__hint">{len}/{LIMITS.message}</p>
        {err("message")}
      </div>

      {/* Honeypot: invisible to people, tempting to bots. */}
      <div className="hp" aria-hidden="true">
        <label>Leave this empty<input name="website" type="text" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <div className="form__foot">
        <button className="btn btn--accent" type="submit" disabled={status === "sending"} aria-busy={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send message →"}
        </button>
        <div aria-live="polite" className="form__status">
          {status === "error" && (
            <p className="field__err">
              {serverMsg} Or email <a href={`mailto:${profile.email}`}>{profile.email}</a>.
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
