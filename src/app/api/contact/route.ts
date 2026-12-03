import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { clientIp, createRateLimiter } from "@/lib/rate-limit";
import { escapeHtml } from "@/lib/escape-html";
import { CONTACT_LIMITS } from "@/lib/limits";
import { site } from "@/lib/content";

export const runtime = "nodejs";

const limiter = createRateLimiter({ windowMs: 60 * 1000, max: 3 });
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Field = keyof typeof CONTACT_LIMITS;

function field(body: Record<string, unknown>, key: Field): string | null {
  const v = body[key];
  if (typeof v !== "string") return null;
  const t = v.trim();
  if (!t || t.length > CONTACT_LIMITS[key]) return null;
  return t;
}

const wrap = (title: string, inner: string) => `
  <div style="font-family:Inter,Segoe UI,sans-serif;max-width:600px;margin:0 auto;background:#0c0c0d;color:#e8e6e3;border-radius:12px;overflow:hidden;border:1px solid #222">
    <div style="padding:20px 28px;border-bottom:1px solid #222;font-family:monospace">
      <span style="display:inline-block;background:#c6f24e;color:#0c0c0d;font-weight:700;border-radius:6px;padding:2px 8px;margin-right:8px">nk</span>${title}
    </div>
    <div style="padding:28px">${inner}</div>
  </div>`;

export async function POST(request: NextRequest) {
  try {
    const limit = limiter(clientIp(request.headers));
    if (!limit.ok) {
      return NextResponse.json(
        { error: "Too many requests. Please try again in a minute." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
      );
    }

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    // Honeypot: real visitors never fill this hidden field. Pretend success for bots.
    if (typeof body.company === "string" && body.company.trim() !== "") {
      return NextResponse.json({ success: true, message: "Message sent." }, { status: 200 });
    }

    const name = field(body, "name");
    const email = field(body, "email");
    const subject = field(body, "subject");
    const message = field(body, "message");
    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: "Please fill in every field (within the length limits)." }, { status: 400 });
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
      console.warn("[contact] SMTP not configured; message not emailed.");
      return NextResponse.json(
        { success: true, message: "Message received! (Email delivery isn't configured on this deployment.)" },
        { status: 200 },
      );
    }

    const port = Number(process.env.SMTP_PORT || 587);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
    });

    const safe = {
      name: escapeHtml(name),
      email: escapeHtml(email),
      subject: escapeHtml(subject),
      message: escapeHtml(message),
    };
    // Header values must not contain line breaks.
    const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ");

    const row = (label: string, value: string) =>
      `<p style="color:#8b8b90;font-size:12px;margin:0 0 4px;font-family:monospace">${label}</p><p style="font-size:15px;margin:0 0 18px;white-space:pre-wrap">${value}</p>`;

    await transporter.sendMail({
      from: `"Portfolio Contact" <${process.env.SMTP_USER}>`,
      to: process.env.CONTACT_EMAIL || site.email,
      replyTo: email,
      subject: `[Portfolio] ${oneLine(subject)}`,
      text: `From: ${name} <${email}>\nSubject: ${subject}\n\n${message}`,
      html: wrap(
        "new message",
        row("name", safe.name) +
          row("email", `<a href="mailto:${safe.email}" style="color:#c6f24e">${safe.email}</a>`) +
          row("subject", safe.subject) +
          row("message", safe.message),
      ),
    });

    // Best-effort acknowledgement. It deliberately contains no visitor-supplied text,
    // so the form can't be used to send arbitrary content to someone else's inbox.
    // A failure here must not report the (already delivered) message as failed,
    // otherwise the visitor retries and the message arrives twice.
    try {
      await transporter.sendMail({
        from: `"Nitin Kanzariya" <${process.env.SMTP_USER}>`,
        to: email,
        subject: "Thanks for reaching out",
        text: `Hi,\n\nThanks for getting in touch through my portfolio. I've received your message and will reply within 24–48 hours.\n\nIf you didn't send this, you can ignore this email.\n\nNitin Kanzariya\n${site.url}`,
        html: wrap(
          "thanks for reaching out",
          `<p style="font-size:15px;line-height:1.6;margin:0">Hi,<br><br>Thanks for getting in touch through my portfolio. I've received your message and will reply within 24–48 hours.<br><br>Meanwhile, take a look at <a href="${site.url}/projects" style="color:#c6f24e">my case studies</a> or <a href="${site.github}" style="color:#c6f24e">GitHub</a>.<br><br>Nitin Kanzariya<br><span style="color:#8b8b90">${site.role}</span><br><br><span style="color:#8b8b90;font-size:12px">If you didn't send this, you can ignore this email.</span></p>`,
        ),
      });
    } catch (error) {
      console.warn("[contact] acknowledgement email failed", error);
    }

    return NextResponse.json({ success: true, message: "Message sent. I'll reply within 24–48 hours." });
  } catch (error) {
    console.error("[contact] error", error);
    return NextResponse.json({ error: "Failed to send message. Please try again later." }, { status: 500 });
  }
}
