import { Resend } from "resend";
import {
    RESEND_API_KEY,
    CONTACT_TO_EMAIL,
    RESEND_FROM_EMAIL,
} from "astro:env/server";

export const prerender = false;

export async function POST({ request, redirect }) {
    const formData = await request.formData();

    if (formData.get("website")) {
        return redirect("/thanks", 303);
    }

    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (
        !name ||
        !emailLooksValid ||
        !message ||
        name.length > 100 ||
        message.length > 2000
    ) {
        return redirect("/error", 303);
    }

    if (!RESEND_API_KEY || !CONTACT_TO_EMAIL) {
        console.error("Missing RESEND_API_KEY or CONTACT_TO_EMAIL in server environment");
        return redirect("/error", 303);
    }

    const resend = new Resend(RESEND_API_KEY);

    try {
        const { data, error } = await resend.emails.send({
            from: RESEND_FROM_EMAIL || "Website Contact <onboarding@resend.dev>",
            to: [CONTACT_TO_EMAIL],
            replyTo: email,
            subject: `New portfolio inquiry from ${name}`,
            text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
            html: createEmailHtml({ name, email, message }),
        });

        if (error) {
            console.error("Resend delivery error:", error);
            return redirect("/error", 303);
        }

        console.log("Contact email sent:", data?.id);
        return redirect("/thanks", 303);
    } catch (error) {
        console.error("Could not send contact email:", error);
        return redirect("/error", 303);
    }
}

function createEmailHtml({ name, email, message }) {
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replaceAll("\n", "<br>");

    return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>New portfolio inquiry</title>
  </head>
  <body style="margin:0;padding:0;background:#eaf0f8;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#eaf0f8;">
      <tr>
        <td align="center" style="padding:40px 16px;">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;background:#07111f;border:1px solid #1e3554;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="padding:28px 32px;border-bottom:1px solid #1e3554;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td style="color:#ffffff;font-size:20px;font-weight:700;letter-spacing:-0.3px;">
                      Wency Arevalo
                    </td>
                    <td align="right" style="color:#facc15;font-size:11px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;">
                      New message
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:36px 32px 32px;">
                <p style="margin:0 0 10px;color:#93c5fd;font-size:12px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;">
                  Portfolio inquiry
                </p>
                <h1 style="margin:0 0 28px;color:#ffffff;font-size:28px;line-height:36px;font-weight:700;">
                  You have a new message
                </h1>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#0d1b2d;border:1px solid #263d5a;border-radius:12px;">
                  <tr>
                    <td style="padding:20px 22px;border-bottom:1px solid #263d5a;">
                      <p style="margin:0 0 7px;color:#8da6c4;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;">Name</p>
                      <p style="margin:0;color:#ffffff;font-size:16px;font-weight:600;">${safeName}</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:20px 22px;">
                      <p style="margin:0 0 7px;color:#8da6c4;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;">Email</p>
                      <a href="mailto:${safeEmail}" style="color:#facc15;font-size:16px;text-decoration:none;">${safeEmail}</a>
                    </td>
                  </tr>
                </table>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:20px;">
                  <tr>
                    <td style="padding:22px;background:#ffffff;border-radius:12px;">
                      <p style="margin:0 0 12px;color:#64748b;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;">Message</p>
                      <p style="margin:0;color:#1e293b;font-size:16px;line-height:26px;">${safeMessage}</p>
                    </td>
                  </tr>
                </table>

                <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top:28px;">
                  <tr>
                    <td style="border-radius:8px;background:#facc15;">
                      <a href="mailto:${safeEmail}?subject=Re:%20Your%20portfolio%20inquiry" style="display:inline-block;padding:13px 20px;color:#111827;font-size:14px;font-weight:700;text-decoration:none;">Reply to ${safeName}</a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px;border-top:1px solid #1e3554;color:#7890ad;font-size:12px;line-height:18px;">
                Sent from your portfolio contact form
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function escapeHtml(unsafe) {
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}