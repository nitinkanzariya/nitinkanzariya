"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { content } from "@/lib/content";
import { CONTACT_LIMITS } from "@/lib/limits";

type Status = "idle" | "loading" | "success" | "error";

export function ContactForm() {
  const f = content.contact.form;
  const [data, setData] = useState({ name: "", email: "", subject: "", message: "", company: "" });
  const [status, setStatus] = useState<Status>("idle");
  const [msg, setMsg] = useState("");

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setData((d) => ({ ...d, [e.target.name]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (res.ok) {
        setStatus("success");
        setMsg(json.message ?? "Message sent. I'll get back to you soon.");
        setData({ name: "", email: "", subject: "", message: "", company: "" });
      } else {
        setStatus("error");
        setMsg(json.error ?? "Something went wrong. Please try again.");
      }
    } catch {
      setStatus("error");
      setMsg("Network error. Please check your connection and try again.");
    }
  };

  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-5 sm:p-6" noValidate={false}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">{f.nameLabel}</span>
          <input
            name="name"
            required
            maxLength={CONTACT_LIMITS.name}
            autoComplete="name"
            value={data.name}
            onChange={onChange}
            placeholder={f.namePlaceholder}
            className="input mt-1.5"
          />
        </label>
        <label className="block">
          <span className="label">{f.emailLabel}</span>
          <input
            name="email"
            type="email"
            required
            maxLength={CONTACT_LIMITS.email}
            autoComplete="email"
            value={data.email}
            onChange={onChange}
            placeholder={f.emailPlaceholder}
            className="input mt-1.5"
          />
        </label>
      </div>
      <label className="block">
        <span className="label">{f.subjectLabel}</span>
        <input
          name="subject"
          required
          maxLength={CONTACT_LIMITS.subject}
          value={data.subject}
          onChange={onChange}
          placeholder={f.subjectPlaceholder}
          className="input mt-1.5"
        />
      </label>
      <label className="block">
        <span className="label">{f.messageLabel}</span>
        <textarea
          name="message"
          required
          rows={6}
          maxLength={CONTACT_LIMITS.message}
          value={data.message}
          onChange={onChange}
          placeholder={f.messagePlaceholder}
          className="input mt-1.5 resize-y"
        />
      </label>
      {/* honeypot: hidden from people, tempting for bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Company
          <input name="company" tabIndex={-1} autoComplete="off" value={data.company} onChange={onChange} />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={status === "loading"} className="btn btn-primary disabled:opacity-60">
          {status === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          {status === "loading" ? "Sending…" : f.buttonText}
        </button>
        <p role="status" aria-live="polite" className="text-sm">
          {status === "success" ? (
            <span className="inline-flex items-center gap-1.5 text-ok">
              <CheckCircle2 className="h-4 w-4" /> {msg}
            </span>
          ) : status === "error" ? (
            <span className="inline-flex items-center gap-1.5 text-danger">
              <AlertCircle className="h-4 w-4" /> {msg}
            </span>
          ) : null}
        </p>
      </div>
    </form>
  );
}
