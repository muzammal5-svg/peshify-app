import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";

// ── Helpers ──────────────────────────────────────────────────────────────────

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase env vars missing");
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function getTransporter() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) return null;

  // Use explicit Gmail SMTP settings — more reliable than service:"gmail"
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,          // SSL on port 465
    auth: { user, pass },
  });
}

// ── POST /api/contact ─────────────────────────────────────────────────────────

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, phone, subject, message } = body as Record<string, string>;

    // Basic validation
    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return NextResponse.json(
        { error: "Name, email and message are required." },
        { status: 400 }
      );
    }

    // 1 ── Save to Supabase ───────────────────────────────────────────────────
    const admin = getAdminClient();
    const { error: dbError } = await admin.from("contact_submissions").insert({
      name:    name.trim(),
      email:   email.trim().toLowerCase(),
      phone:   phone?.trim() || null,
      subject: subject?.trim() || null,
      message: message.trim(),
      status:  "new",
    });

    if (dbError) {
      console.error("[contact] DB insert error:", dbError.message);
      // Don't block the user — still try to send email
    }

    // 2 ── Send email notification ─────────────────────────────────────────────
    const transporter = getTransporter();
    const toEmail = process.env.SMTP_TO || process.env.SMTP_USER;

    if (transporter && toEmail) {
      const html = `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#f9f9f9;">
          <div style="background:#fff;border-radius:8px;padding:24px;border:1px solid #e5e7eb;">
            <h2 style="margin:0 0 4px;color:#111827;font-size:18px;">New Contact Form Submission</h2>
            <p style="margin:0 0 20px;color:#6b7280;font-size:13px;">DiaryLex — ${new Date().toLocaleString("en-PK", { timeZone: "Asia/Karachi" })}</p>
            <table style="width:100%;border-collapse:collapse;font-size:14px;">
              <tr><td style="padding:8px 0;color:#6b7280;width:110px;vertical-align:top;">Name</td><td style="padding:8px 0;color:#111827;font-weight:600;">${name}</td></tr>
              <tr><td style="padding:8px 0;color:#6b7280;vertical-align:top;">Email</td><td style="padding:8px 0;color:#111827;">${email}</td></tr>
              <tr><td style="padding:8px 0;color:#6b7280;vertical-align:top;">Phone</td><td style="padding:8px 0;color:#111827;">${phone || "—"}</td></tr>
              <tr><td style="padding:8px 0;color:#6b7280;vertical-align:top;">Subject</td><td style="padding:8px 0;color:#111827;">${subject || "—"}</td></tr>
              <tr style="border-top:1px solid #e5e7eb;">
                <td style="padding:12px 0 8px;color:#6b7280;vertical-align:top;">Message</td>
                <td style="padding:12px 0 8px;color:#111827;white-space:pre-wrap;">${message}</td>
              </tr>
            </table>
            <p style="margin:20px 0 0;font-size:12px;color:#9ca3af;">Reply directly to this email to respond to the sender.</p>
          </div>
        </div>
      `;

      await transporter.sendMail({
        from:    `"DiaryLex Contact" <${process.env.SMTP_USER}>`,
        to:      toEmail,
        replyTo: email,
        subject: `[DiaryLex] New message: ${subject || name}`,
        html,
      });
    } else {
      console.warn("[contact] SMTP not configured — email skipped. Submission saved to DB only.");
    }

    return NextResponse.json({ success: true });

  } catch (err: unknown) {
    console.error("[contact] Unexpected error:", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try WhatsApp or email directly." },
      { status: 500 }
    );
  }
}
