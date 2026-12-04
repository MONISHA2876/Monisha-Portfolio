import { NextResponse } from "next/server";

// Sends the message to your inbox through Resend (https://resend.com) using plain fetch, no extra dependency.
// Required env vars (.env.local and your hosting dashboard):
//   RESEND_API_KEY      your Resend API key
//   CONTACT_TO_EMAIL    the inbox that should receive messages
//   CONTACT_FROM_EMAIL  optional, e.g. "Portfolio <contact@yourdomain.com>" (needs a verified domain;
//                       defaults to Resend's test sender, which only delivers to your own Resend account email)
// If the keys are missing this route answers 501 and the form shows that the message was NOT sent.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL ?? "Portfolio <onboarding@resend.dev>";

  if (!key || !to) {
    return NextResponse.json(
      { error: "The contact form isn't connected to an email service yet, so your message was not sent." },
      { status: 501 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const { name, email, message } = (body ?? {}) as Record<string, unknown>;
  if (typeof name !== "string" || typeof email !== "string" || typeof message !== "string") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const n = name.trim().replace(/[\r\n]+/g, " ");
  const e = email.trim();
  const m = message.trim();
  if (n.length < 2 || n.length > 100 || !EMAIL_RE.test(e) || e.length > 200 || m.length < 10 || m.length > 3000) {
    return NextResponse.json({ error: "Please check the form fields and try again." }, { status: 422 });
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: e,
      subject: `Portfolio message from ${n}`,
      text: `Name: ${n}\nEmail: ${e}\n\n${m}`,
    }),
  });

  if (!res.ok) {
    return NextResponse.json({ error: "The email service rejected the message. Please try again later." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}